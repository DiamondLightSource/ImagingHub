import { useEffect } from "react";
import {
  Card,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { CenteringMode, Magnification } from "./types";
import {
  Centering180ParameterConfiguration,
  Centering180Parameters,
  Centering360ParameterConfiguration,
  Centering360Parameters,
  CenteringMethodType,
  LoaderParameterConfiguration,
  MinimalLoaderPreviewParameters,
  ParameterSweepConfiguration,
  Sino360To180ParameterConfiguration,
  Sino360To180Parameters,
  SweepParameters,
} from "../methodComponents";
import {
  DEFAULT_CENTERING_180_AUTO_PARAMETER_VALUES,
  DEFAULT_CENTERING_180_FIXED_PARAMETER_VALUES,
  DEFAULT_CENTERING_180_SWEEP_PARAMETER_VALUES,
  DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
  DEFAULT_CENTERING_360_FIXED_PARAMETER_VALUES,
  DEFAULT_CENTERING_360_SWEEP_PARAMETER_VALUES,
  I13180360PipelineConfigurationComponentProps,
} from "./I13180360ParameterConfiguration";
import { generateDistortionCorrectionCoefficientsFilepath } from "./utils";

type I13180AbsorptionPipelineParameterConfig =
  | {
      centeringMode: typeof CenteringMode.Auto;
      parameters: Centering180Parameters;
    }
  | {
      centeringMode: typeof CenteringMode.Sweep;
      parameters: {
        loader: MinimalLoaderPreviewParameters;
        center: SweepParameters;
      };
    }
  | {
      centeringMode: typeof CenteringMode.Fixed;
      parameters: { center: number };
    };

type I13360AbsorptionPipelineParameterConfig =
  | {
      centeringMode: typeof CenteringMode.Auto;
      parameters: Centering360Parameters;
    }
  | {
      centeringMode: typeof CenteringMode.Sweep;
      parameters: {
        loader: MinimalLoaderPreviewParameters;
        stitching: Sino360To180Parameters;
        center: SweepParameters;
      };
    }
  | {
      centeringMode: typeof CenteringMode.Fixed;
      parameters: { stitching: Sino360To180Parameters; center: number };
    };

export type I13180360AbsorptionPipelineParameterConfig =
  | {
      magnification: (typeof Magnification)[number];
      degreesType: (typeof CenteringMethodType)[180];
      degreesConfig: I13180AbsorptionPipelineParameterConfig;
    }
  | {
      magnification: (typeof Magnification)[number];
      degreesType: (typeof CenteringMethodType)[360];
      degreesConfig: I13360AbsorptionPipelineParameterConfig;
    };

export const I13180360AbsorptionPipelineConfigurationComponent: React.FC<
  I13180360PipelineConfigurationComponentProps & {
    config: I13180360AbsorptionPipelineParameterConfig;
    setConfig: (_: I13180360AbsorptionPipelineParameterConfig) => void;
  }
> = ({ config, setConfig, visitDirpath, setParameters }) => {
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
            config.magnification
          ),
          order: 3,
          mode: "constant",
        },
      },
    ];

    if (config.degreesConfig.centeringMode === CenteringMode.Sweep) {
      pipeline[0]["parameters"]["preview"] = {
        detector_y: config.degreesConfig.parameters.loader,
      };
    }

    if (config.degreesType === CenteringMethodType[180]) {
      if (config.degreesConfig.centeringMode === CenteringMode.Auto) {
        pipeline.push({
          method: "find_center_vo",
          module_path: "httomolibgpu.recon.rotation",
          parameters: {
            ind: null,
            average_radius: 0,
            cor_initialisation_value: null,
            smin: config.degreesConfig.parameters.smin,
            smax: config.degreesConfig.parameters.smax,
            srad: 6,
            step: 0.5,
            ratio: 0.5,
            drop: 20,
          },

          id: "centering",
          side_outputs: {
            cor: "centre_of_rotation",
          },
        });
      }
    } else {
      const sino360To180Method = {
        method: "sino_360_to_180",
        module_path: "httomolibgpu.misc.morph",
        parameters: {
          overlap: "${{centering.side_outputs.overlap}}",
          side: "${{centering.side_outputs.side}}",
        },
      };

      if (config.degreesConfig.centeringMode === CenteringMode.Auto) {
        pipeline.push(
          {
            method: "find_center_360",
            module_path: "httomolibgpu.recon.rotation",
            parameters: {
              ind: "mid",
              win_width: config.degreesConfig.parameters.winWidth,
              side: config.degreesConfig.parameters.side,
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
        config.degreesConfig.centeringMode === CenteringMode.Fixed ||
        config.degreesConfig.centeringMode === CenteringMode.Sweep
      ) {
        pipeline.push({
          ...sino360To180Method,
          parameters: {
            overlap: config.degreesConfig.parameters.stitching.overlap,
            side: config.degreesConfig.parameters.stitching.side,
          },
        });
      }
    }

    pipeline.push(
      {
        method: "remove_stripe_based_sorting",
        module_path: "httomolibgpu.prep.stripe",
        parameters: {
          size: 11,
          dim: 1,
        },
      },
      {
        method: "minus_log",
        module_path: "httomolibgpu.prep.normalize",
        parameters: {},
      }
    );

    const generateReconMethod = (center: number | string | SweepParameters) => {
      return {
        method: "FBP3d_tomobar",
        module_path: "httomolibgpu.recon.algorithm",
        parameters: {
          center: center,
          detector_pad: false,
          filter_freq_cutoff: 0.35,
          recon_size: null,
          recon_mask_radius: 0.95,
        },
        save_result: false,
      };
    };

    if (config.degreesConfig.centeringMode === CenteringMode.Auto) {
      pipeline.push(
        generateReconMethod("${{centering.side_outputs.centre_of_rotation}}")
      );
    } else if (config.degreesConfig.centeringMode === CenteringMode.Sweep) {
      pipeline.push(
        generateReconMethod({
          start: config.degreesConfig.parameters.center.start,
          stop: config.degreesConfig.parameters.center.stop,
          step: config.degreesConfig.parameters.center.step,
        })
      );
    } else {
      pipeline.push(
        generateReconMethod(config.degreesConfig.parameters.center)
      );
    }

    if (config.degreesConfig.centeringMode !== CenteringMode.Sweep) {
      pipeline.push(
        {
          method: "calculate_stats",
          module_path: "httomo.methods",
          parameters: {},
          id: "statistics",
          side_outputs: {
            glob_stats: "glob_stats",
          },
        },
        {
          method: "rescale_to_int",
          module_path: "httomolib.misc.rescale",
          parameters: {
            perc_range_min: 1,
            perc_range_max: 99,
            bits: 16,
            glob_stats: "${{statistics.side_outputs.glob_stats}}",
          },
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
    }

    return pipeline;
  };

  useEffect(() => {
    setParameters(generatePipeline());
  }, [config]);

  const display180Configurator = (
    degreesConfig: I13180AbsorptionPipelineParameterConfig
  ) => {
    switch (degreesConfig.centeringMode) {
      case "Auto":
        return (
          <Centering180ParameterConfiguration
            parameters={degreesConfig.parameters}
            setParameters={(params) => {
              setConfig({
                magnification: config.magnification,
                degreesType: CenteringMethodType[180],
                degreesConfig: {
                  centeringMode: CenteringMode.Auto,
                  parameters: params,
                },
              });
            }}
          />
        );
      case "Sweep":
        return (
          <>
            <LoaderParameterConfiguration
              parameters={degreesConfig.parameters.loader}
              setParameters={(params) => {
                setConfig({
                  magnification: config.magnification,
                  degreesType: CenteringMethodType[180],
                  degreesConfig: {
                    centeringMode: CenteringMode.Sweep,
                    parameters: {
                      ...degreesConfig.parameters,
                      loader: params,
                    },
                  },
                });
              }}
            />
            <Card sx={{ paddingTop: 1 }}>
              <ParameterSweepConfiguration
                parameters={degreesConfig.parameters.center}
                setParameters={(params) =>
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[180],
                    degreesConfig: {
                      centeringMode: CenteringMode.Sweep,
                      parameters: {
                        ...degreesConfig.parameters,
                        center: params,
                      },
                    },
                  })
                }
              />
            </Card>
          </>
        );
      case "Fixed":
        return (
          <TextField
            variant="outlined"
            size="small"
            value={degreesConfig.parameters.center}
            label="centre of rotation"
            type="number"
            onChange={(e) =>
              setConfig({
                magnification: config.magnification,
                degreesType: CenteringMethodType[180],
                degreesConfig: {
                  centeringMode: CenteringMode.Fixed,
                  parameters: {
                    center: Number(e.target.value),
                  },
                },
              })
            }
          />
        );
    }
  };

  const display360Configurator = (
    degreesConfig: I13360AbsorptionPipelineParameterConfig
  ) => {
    switch (degreesConfig.centeringMode) {
      case "Auto":
        return (
          <Centering360ParameterConfiguration
            parameters={degreesConfig.parameters}
            setParameters={(params) => {
              setConfig({
                magnification: config.magnification,
                degreesType: CenteringMethodType[360],
                degreesConfig: {
                  centeringMode: CenteringMode.Auto,
                  parameters: params,
                },
              });
            }}
          />
        );
      case "Sweep":
        return (
          <>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography>Loader / detector Y</Typography>
              <LoaderParameterConfiguration
                parameters={degreesConfig.parameters.loader}
                setParameters={(params) => {
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[360],
                    degreesConfig: {
                      centeringMode: CenteringMode.Sweep,
                      parameters: {
                        ...degreesConfig.parameters,
                        loader: params,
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
              <Typography>Stitching</Typography>
              <Sino360To180ParameterConfiguration
                parameters={degreesConfig.parameters.stitching}
                setParameters={(params) =>
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[360],
                    degreesConfig: {
                      centeringMode: CenteringMode.Sweep,
                      parameters: {
                        ...degreesConfig.parameters,
                        stitching: params,
                      },
                    },
                  })
                }
              />
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              paddingTop={1}
              alignItems="center"
            >
              <Typography>Recon</Typography>
              <ParameterSweepConfiguration
                parameters={degreesConfig.parameters.center}
                setParameters={(params) =>
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[360],
                    degreesConfig: {
                      centeringMode: CenteringMode.Sweep,
                      parameters: {
                        ...degreesConfig.parameters,
                        center: params,
                      },
                    },
                  })
                }
              />
            </Stack>
          </>
        );
      case "Fixed":
        return (
          <>
            <Stack
              direction="row"
              spacing={1}
              paddingTop={1}
              alignItems="center"
            >
              <Typography>Stitching</Typography>
              <Sino360To180ParameterConfiguration
                parameters={degreesConfig.parameters.stitching}
                setParameters={(params) =>
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[360],
                    degreesConfig: {
                      centeringMode: CenteringMode.Fixed,
                      parameters: {
                        ...degreesConfig.parameters,
                        stitching: params,
                      },
                    },
                  })
                }
              />
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              paddingTop={1}
              alignItems="center"
            >
              <Typography>Recon</Typography>
              <TextField
                variant="outlined"
                size="small"
                value={degreesConfig.parameters.center}
                label="centre of rotation"
                type="number"
                sx={{ marginTop: 1 }}
                onChange={(e) =>
                  setConfig({
                    magnification: config.magnification,
                    degreesType: CenteringMethodType[360],
                    degreesConfig: {
                      centeringMode: CenteringMode.Fixed,
                      parameters: {
                        ...degreesConfig.parameters,
                        center: Number(e.target.value),
                      },
                    },
                  })
                }
              />
            </Stack>
          </>
        );
    }
  };

  const displayPipelineParameterConfigurator = () => {
    switch (config.degreesType) {
      case CenteringMethodType[180]:
        return display180Configurator(config.degreesConfig);
      case CenteringMethodType[360]:
        return display360Configurator(config.degreesConfig);
    }
  };

  return (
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
        <Stack direction="row" spacing={2} display="flex" alignItems="center">
          <Typography>Centering mode</Typography>
          <ToggleButtonGroup
            exclusive
            value={config.degreesConfig.centeringMode}
            aria-label="i13-centering-mode-toggle"
            onChange={(
              _: React.MouseEvent<HTMLElement>,
              newValue: string | null
            ) => {
              if (newValue) {
                if (newValue === "Auto") {
                  setConfig({
                    magnification: config.magnification,
                    degreesType: config.degreesType,
                    degreesConfig: {
                      centeringMode: CenteringMode.Auto,
                      parameters:
                        config.degreesType === CenteringMethodType[180]
                          ? DEFAULT_CENTERING_180_AUTO_PARAMETER_VALUES
                          : DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
                    },
                  });
                } else if (newValue === "Sweep") {
                  setConfig({
                    magnification: config.magnification,
                    degreesType: config.degreesType,
                    degreesConfig: {
                      centeringMode: CenteringMode.Sweep,
                      parameters:
                        config.degreesType === CenteringMethodType[180]
                          ? DEFAULT_CENTERING_180_SWEEP_PARAMETER_VALUES
                          : DEFAULT_CENTERING_360_SWEEP_PARAMETER_VALUES,
                    },
                  });
                } else {
                  setConfig({
                    magnification: config.magnification,
                    degreesType: config.degreesType,
                    degreesConfig: {
                      centeringMode: CenteringMode.Fixed,
                      parameters:
                        config.degreesType === CenteringMethodType[180]
                          ? DEFAULT_CENTERING_180_FIXED_PARAMETER_VALUES
                          : DEFAULT_CENTERING_360_FIXED_PARAMETER_VALUES,
                    },
                  });
                }
              }
            }}
          >
            {Object.keys(CenteringMode).map((val) => (
              <ToggleButton key={val} value={val}>
                {val}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </Stack>
      {displayPipelineParameterConfigurator()}
    </Card>
  );
};
