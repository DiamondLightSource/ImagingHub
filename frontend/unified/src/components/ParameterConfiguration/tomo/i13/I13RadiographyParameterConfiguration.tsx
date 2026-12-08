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
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES } from "./I13180360ParameterConfiguration";
import { DEFAULT_SINO_360_TO_180_PARAMETER_VALUES } from "./I13180360PaganinParameterConfiguration";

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
> = ({ pipelineParameterConfig, setPipelineParameterConfig }) => {
  const display360Configurator = (
    config360: I13Radiography360PipelineParameterConfig
  ) => {
    switch (config360.config.stitchingMode) {
      case "Auto":
        return (
          <Centering360ParameterConfiguration
            parameters={config360.config.centering}
            setParameters={(params) => {
              setPipelineParameterConfig({
                pipelineType: RadiographyPipelineType[360],
                pipelineConfig: {
                  ...config360,
                  config: {
                    stitchingMode: StitchingMode.Auto,
                    centering: params,
                  },
                },
              });
            }}
          />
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
                    ...config360,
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
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography>Loader / detector Y</Typography>
              <LoaderParameterConfiguration
                parameters={config360.config.loader}
                setParameters={(params) => {
                  setPipelineParameterConfig({
                    pipelineType: RadiographyPipelineType[360],
                    pipelineConfig: {
                      ...config360,
                      config: {
                        ...config360.config,
                        stitchingMode: StitchingMode.Sweep,
                        loader: params,
                        stitching: config360.config.stitching,
                      },
                    },
                  });
                }}
              />
            </Stack>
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
                      stitchingMode: StitchingMode.Sweep,
                      config: {
                        ...config360.config,
                        stitching: {
                          ...config360.config.stitching,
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
                    ...config360,
                    pipelineType: RadiographyPipelineType[360],
                    pipelineConfig: {
                      magnification: config360.magnification,
                      stitchingMode: StitchingMode.Sweep,
                      config: {
                        ...config360.config,
                        stitching: {
                          ...config360.config.stitching,
                          overlap: params,
                        },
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
        <Stack
          direction="row"
          spacing={2}
          display="flex"
          alignItems="center"
          marginBottom={1}
        >
          <Stack direction="row" spacing={2} display="flex" alignItems="center">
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
                          pipelineParameterConfig.pipelineConfig.magnification,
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
                          pipelineParameterConfig.pipelineConfig.magnification,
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
                          pipelineParameterConfig.pipelineConfig.magnification,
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
      )}
      {pipelineParameterConfig.pipelineType === RadiographyPipelineType[360] &&
        display360Configurator(pipelineParameterConfig.pipelineConfig)}
    </>
  );
};
