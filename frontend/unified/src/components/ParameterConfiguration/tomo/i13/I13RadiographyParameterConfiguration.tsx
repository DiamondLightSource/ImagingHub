import { useEffect } from "react";
import { Magnification } from "./types";
import {
  Centering360ParameterConfiguration,
  Centering360Parameters,
  LoaderParameterConfiguration,
  MinimalLoaderPreviewParameters,
  ParameterSweepConfiguration,
  Sino360To180ParameterConfiguration,
  Sino360To180Parameters,
  Sino360To180SideParameterConfiguration,
  SweepParameters,
} from "../methodComponents";
import {
  Card,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES } from "./I13180360ParameterConfiguration";
import { DEFAULT_SINO_360_TO_180_PARAMETER_VALUES } from "./I13180360PaganinParameterConfiguration";
import { generateDistortionCorrectionCoefficientsFilepath } from "./utils";

const RadiographyPipelineType = {
  180: "180",
  360: "360",
} as const;
type RadiographyPipelineType =
  (typeof RadiographyPipelineType)[keyof typeof RadiographyPipelineType];
export { RadiographyPipelineType };

type I13Radiography180PipelineParameterConfig = {
  magnification: (typeof Magnification)[number];
};

const StitchingMode = {
  Auto: "Auto",
  Sweep: "Sweep",
  Fixed: "Fixed",
} as const;
type StitchingMode = (typeof StitchingMode)[keyof typeof StitchingMode];
export { StitchingMode };

type I13Radiography360PipelineParameterConfig = {
  magnification: (typeof Magnification)[number];
  config:
    | {
        stitchingMode: typeof StitchingMode.Auto;
        centering: Centering360Parameters;
      }
    | {
        stitchingMode: typeof StitchingMode.Fixed;
        stitching: Sino360To180Parameters;
      }
    | {
        stitchingMode: typeof StitchingMode.Sweep;
        loader: MinimalLoaderPreviewParameters;
        stitching: Omit<Sino360To180Parameters, "overlap"> & {
          overlap: SweepParameters;
        };
      };
};

export type I13RadiographyPipelineParameterConfig =
  | {
      pipelineType: (typeof RadiographyPipelineType)[180];
      pipelineConfig: I13Radiography180PipelineParameterConfig;
    }
  | {
      pipelineType: (typeof RadiographyPipelineType)[360];
      pipelineConfig: I13Radiography360PipelineParameterConfig;
    };

export type I13RadiographyPipelineConfigurationComponentProps = {
  visitDirpath: string;
  setParameters: (_: object) => void;
  pipelineParameterConfig: I13RadiographyPipelineParameterConfig;
  setPipelineParameterConfig: (
    _: I13RadiographyPipelineParameterConfig
  ) => void;
};

export const I13RadiographyPipelineConfigurationComponent: React.FC<
  I13RadiographyPipelineConfigurationComponentProps
> = ({
  pipelineParameterConfig,
  setPipelineParameterConfig,
  visitDirpath,
  setParameters,
}) => {
  const generatePipeline = () => {
    const pipeline = [
      {
        method: "standard_tomo",
        module_path: "httomo.data.hdf.loaders",
        parameters: {
          data_path: "auto",
          image_key_path: "auto",
          rotation_angles: "auto",
          preview: null,
          darks: null,
          flats: null,
          continuous_scan_subset: null,
        },
      },
      {
        method: "remove_outlier",
        module_path: "httomolibgpu.misc.corr",
        parameters: {
          kernel_size: 3,
          dif: 1000,
        },
      },
      {
        method: "dark_flat_field_correction",
        module_path: "httomolibgpu.prep.normalize",
        parameters: {
          flats_multiplier: 1,
          darks_multiplier: 1,
          upper_bound: null,
          lower_bound: null,
        },
      },
      {
        method: "distortion_correction_proj_discorpy",
        module_path: "httomolibgpu.prep.alignment",
        parameters: {
          metadata_path: generateDistortionCorrectionCoefficientsFilepath(
            visitDirpath,
            pipelineParameterConfig.pipelineConfig.magnification
          ),
          order: 3,
          mode: "constant",
        },
      },
    ];

    if (
      pipelineParameterConfig.pipelineType === RadiographyPipelineType[360] &&
      pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
        StitchingMode.Sweep
    ) {
      pipeline[0]["parameters"]["preview"] = {
        detector_y: pipelineParameterConfig.pipelineConfig.config.loader,
      };
    }

    const stripeRemovalMethod = {
      method: "remove_stripe_based_sorting",
      module_path: "httomolibgpu.prep.stripe",
      parameters: {
        size: 11,
        dim: 1,
      },
    };

    if (pipelineParameterConfig.pipelineType === RadiographyPipelineType[180]) {
      pipeline.push(stripeRemovalMethod);
    }

    if (pipelineParameterConfig.pipelineType === RadiographyPipelineType[360]) {
      const sino360To180Method = {
        method: "sino_360_to_180",
        module_path: "httomolibgpu.misc.morph",
        parameters: {
          overlap: "${{centering.side_outputs.overlap}}",
          side: "${{centering.side_outputs.side}}",
        },
      };

      if (
        pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
        StitchingMode.Auto
      ) {
        pipeline.push(
          {
            method: "find_center_360",
            module_path: "httomolibgpu.recon.rotation",
            parameters: {
              ind: "mid",
              win_width:
                pipelineParameterConfig.pipelineConfig.config.centering
                  .winWidth,
              side: pipelineParameterConfig.pipelineConfig.config.centering
                .side,
              denoise: true,
              norm: false,
              use_overlap: false,
            },
            id: "centering",
            side_outputs: {
              cor: "centre_of_rotation",
              overlap: "overlap",
              side: "side",
              overlap_position: "overlap_position",
            },
          },
          sino360To180Method
        );
      } else if (
        pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
          StitchingMode.Fixed ||
        pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
          StitchingMode.Sweep
      ) {
        pipeline.push({
          ...sino360To180Method,
          parameters: {
            overlap:
              pipelineParameterConfig.pipelineConfig.config.stitching.overlap,
            side: pipelineParameterConfig.pipelineConfig.config.stitching.side,
          },
        });
      }

      if (
        pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
          StitchingMode.Auto ||
        pipelineParameterConfig.pipelineConfig.config.stitchingMode ===
          StitchingMode.Fixed
      ) {
        pipeline.push(stripeRemovalMethod);
      }
    }

    pipeline.push(
      {
        method: "minus_log",
        module_path: "httomolibgpu.prep.normalize",
        parameters: {},
      },
      {
        method: "save_to_images",
        module_path: "httomolib.misc.images",
        parameters: {
          subfolder_name: "images",
          axis: "auto",
          file_format: "tif",
          asynchronous: true,
        },
      }
    );

    return pipeline;
  };

  useEffect(() => {
    setParameters(generatePipeline());
  }, [pipelineParameterConfig]);

  const display360Configurator = (
    config360: I13Radiography360PipelineParameterConfig
  ) => {
    switch (config360.config.stitchingMode) {
      case "Auto":
        return (
          <Stack direction="row" spacing={1} paddingTop={1} alignItems="center">
            <Typography>Centering</Typography>
            <Centering360ParameterConfiguration
              parameters={config360.config.centering}
              setParameters={(params) => {
                setPipelineParameterConfig({
                  pipelineType: RadiographyPipelineType[360],
                  pipelineConfig: {
                    magnification: config360.magnification,
                    config: {
                      stitchingMode: StitchingMode.Auto,
                      centering: params,
                    },
                  },
                });
              }}
            />
          </Stack>
        );
      case "Fixed":
        return (
          <Stack direction="row" spacing={1} paddingTop={1} alignItems="center">
            <Typography>Stitching</Typography>
            <Sino360To180ParameterConfiguration
              parameters={config360.config.stitching}
              setParameters={(params) =>
                setPipelineParameterConfig({
                  pipelineType: RadiographyPipelineType[360],
                  pipelineConfig: {
                    magnification: config360.magnification,
                    config: {
                      stitchingMode: StitchingMode.Fixed,
                      stitching: params,
                    },
                  },
                })
              }
            />
          </Stack>
        );
      case "Sweep":
        return (
          <>
            <Card
              variant="outlined"
              sx={{
                mt: 2,
                p: 2,
                border: "1px solid #89987880",
                borderRadius: "4px",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography>Loader / detector Y</Typography>
                <LoaderParameterConfiguration
                  parameters={config360.config.loader}
                  setParameters={(params) => {
                    setPipelineParameterConfig({
                      pipelineType: RadiographyPipelineType[360],
                      pipelineConfig: {
                        magnification: config360.magnification,
                        config: {
                          stitchingMode: StitchingMode.Sweep,
                          loader: params,
                          stitching: config360.config.stitching,
                        },
                      },
                    });
                  }}
                />
              </Stack>
            </Card>
            <Card
              variant="outlined"
              sx={{
                mt: 2,
                p: 2,
                border: "1px solid #89987880",
                borderRadius: "4px",
              }}
            >
              <Typography>Stitching</Typography>
              <Stack
                direction="row"
                spacing={1}
                paddingTop={1}
                alignItems="center"
              >
                <Typography>side</Typography>
                <Sino360To180SideParameterConfiguration
                  side={config360.config.stitching.side}
                  setSide={(side) => {
                    setPipelineParameterConfig({
                      pipelineType: RadiographyPipelineType[360],
                      pipelineConfig: {
                        magnification: config360.magnification,
                        config: {
                          stitchingMode: StitchingMode.Sweep,
                          loader: config360.config.loader,
                          stitching: {
                            overlap: config360.config.stitching.overlap,
                            side: side,
                          },
                        },
                      },
                    });
                  }}
                />
              </Stack>
              <Stack
                direction="row"
                spacing={1}
                paddingTop={1}
                alignItems="center"
              >
                <Typography>overlap</Typography>
                <ParameterSweepConfiguration
                  parameters={config360.config.stitching.overlap}
                  setParameters={(params) =>
                    setPipelineParameterConfig({
                      pipelineType: RadiographyPipelineType[360],
                      pipelineConfig: {
                        magnification: config360.magnification,
                        config: {
                          stitchingMode: StitchingMode.Sweep,
                          loader: config360.config.loader,
                          stitching: {
                            side: config360.config.stitching.side,
                            overlap: params,
                          },
                        },
                      },
                    })
                  }
                />
              </Stack>
            </Card>
          </>
        );
    }
  };

  return (
    <>
      <Stack direction="row" spacing={2} display="flex" alignItems="center">
        <Typography>Degrees type</Typography>
        <ToggleButtonGroup
          exclusive
          value={pipelineParameterConfig.pipelineType}
          aria-label="i13-radiography-degrees-type-toggle"
          onChange={(
            _: React.MouseEvent<HTMLElement>,
            newValue: string | null
          ) => {
            if (newValue) {
              if (newValue === "180") {
                setPipelineParameterConfig({
                  pipelineType: RadiographyPipelineType[180],
                  pipelineConfig: {
                    magnification:
                      pipelineParameterConfig.pipelineConfig.magnification,
                  },
                });
              } else {
                setPipelineParameterConfig({
                  pipelineType: RadiographyPipelineType[360],
                  pipelineConfig: {
                    magnification:
                      pipelineParameterConfig.pipelineConfig.magnification,
                    config: {
                      stitchingMode: StitchingMode.Auto,
                      centering: DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
                    },
                  },
                });
              }
            }
          }}
        >
          {Object.keys(RadiographyPipelineType).map((val) => (
            <ToggleButton key={val} value={val}>
              {val}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      {pipelineParameterConfig.pipelineType ===
        RadiographyPipelineType[360] && (
        <Card
          variant="outlined"
          sx={{
            mb: 2,
            p: 2,
            border: "1px solid #89987880",
            borderRadius: "4px",
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            display="flex"
            alignItems="center"
            marginBottom={1}
          >
            <Stack
              direction="row"
              spacing={2}
              display="flex"
              alignItems="center"
            >
              <Typography>Stitching mode</Typography>
              <ToggleButtonGroup
                exclusive
                value={
                  pipelineParameterConfig.pipelineConfig.config.stitchingMode
                }
                aria-label="i13-radiography-360-stitching-mode-toggle"
                onChange={(
                  _: React.MouseEvent<HTMLElement>,
                  newValue: string | null
                ) => {
                  if (newValue) {
                    if (newValue === "Auto") {
                      setPipelineParameterConfig({
                        ...pipelineParameterConfig,
                        pipelineConfig: {
                          magnification:
                            pipelineParameterConfig.pipelineConfig
                              .magnification,
                          config: {
                            stitchingMode: StitchingMode.Auto,
                            centering:
                              DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
                          },
                        },
                      });
                    } else if (newValue === "Sweep") {
                      setPipelineParameterConfig({
                        ...pipelineParameterConfig,
                        pipelineConfig: {
                          magnification:
                            pipelineParameterConfig.pipelineConfig
                              .magnification,
                          config: {
                            stitchingMode: StitchingMode.Sweep,
                            loader: { start: 589, stop: 599 },
                            stitching: {
                              side: DEFAULT_SINO_360_TO_180_PARAMETER_VALUES.side,
                              overlap: { start: 1000, stop: 1050, step: 5 },
                            },
                          },
                        },
                      });
                    } else {
                      setPipelineParameterConfig({
                        ...pipelineParameterConfig,
                        pipelineConfig: {
                          magnification:
                            pipelineParameterConfig.pipelineConfig
                              .magnification,
                          config: {
                            stitchingMode: StitchingMode.Fixed,
                            stitching: DEFAULT_SINO_360_TO_180_PARAMETER_VALUES,
                          },
                        },
                      });
                    }
                  }
                }}
              >
                {Object.keys(StitchingMode).map((val) => (
                  <ToggleButton key={val} value={val}>
                    {val}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>
          </Stack>
          {display360Configurator(pipelineParameterConfig.pipelineConfig)}
        </Card>
      )}
    </>
  );
};
