import { useEffect, useState } from "react";
import {
  Card,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  CenteringMethodType,
  OutputFolderConfiguration,
} from "../methodComponents";
import { TemplateComponentProps } from "../../../../types";
import { CenteringMode, Magnification, PipelineType, ScanType } from "./types";
import {
  DEFAULT_CENTERING_180_AUTO_PARAMETER_VALUES,
  DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
  I13180360PipelineParameterConfig,
  I13180360PipelineConfigurationComponent,
} from "./I13180360ParameterConfiguration";
import {
  I13RadiographyPipelineConfigurationComponent,
  I13RadiographyPipelineParameterConfig,
  RadiographyPipelineType,
} from "./I13RadiographyParameterConfiguration";

type I13PipelineParameterConfig =
  | {
      scanType: (typeof ScanType)[180];
      scanConfig: I13180360PipelineParameterConfig;
    }
  | {
      scanType: (typeof ScanType)[360];
      scanConfig: I13180360PipelineParameterConfig;
    }
  | {
      scanType: (typeof ScanType)["Radiography"];
      scanConfig: I13RadiographyPipelineParameterConfig;
    };

export const I13ParameterConfiguration: React.FC<TemplateComponentProps> = ({
  visitDirpath,
  setParameters,
}) => {
  const [outputFolder, setOutputFolder] = useState<string>("");
  const [config, setConfig] = useState<I13PipelineParameterConfig>({
    scanType: ScanType[180],
    scanConfig: {
      pipelineType: PipelineType.Absorption,
      pipelineConfig: {
        magnification: 1.25,
        degreesType: CenteringMethodType[180],
        degreesConfig: {
          centeringMode: CenteringMode.Auto,
          parameters: DEFAULT_CENTERING_180_AUTO_PARAMETER_VALUES,
        },
      },
    },
  });

  const displayScanTypeConfigurationComponent = () => {
    if (
      config.scanType === ScanType[180] ||
      config.scanType === ScanType[360]
    ) {
      return (
        <I13180360PipelineConfigurationComponent
          visitDirpath={visitDirpath}
          pipelineParameterConfig={config.scanConfig}
          setPipelineParameterConfig={(pipelineConfig) => {
            setConfig({
              ...config,
              scanConfig: pipelineConfig,
            });
          }}
          setParameters={(pipelineParams) => {
            setParameters({
              config: pipelineParams,
              output: visitDirpath + outputFolder,
            });
          }}
        />
      );
    } else if (config.scanType === ScanType.Radiography) {
      return (
        <I13RadiographyPipelineConfigurationComponent
          visitDirpath={visitDirpath}
          pipelineParameterConfig={config.scanConfig}
          setPipelineParameterConfig={(pipelineConfig) => {
            setConfig({
              ...config,
              scanConfig: pipelineConfig,
            });
          }}
          setParameters={(pipelineParams) => {
            setParameters({
              config: pipelineParams,
              output: visitDirpath + outputFolder,
            });
          }}
        />
      );
    } else {
      return <p>Not implemented</p>;
    }
  };

  useEffect(() => {
    setParameters((prev) => ({ ...prev, output: visitDirpath + outputFolder }));
  }, [outputFolder, config]);

  return (
    <Stack direction="column" spacing={2} marginBottom={2}>
      <Stack direction="row" spacing={2} display="flex" alignItems="center">
        <Typography>Scan type</Typography>
        <ToggleButtonGroup
          exclusive
          value={config.scanType}
          aria-label="i13-scan-type-toggle"
          onChange={(
            _: React.MouseEvent<HTMLElement>,
            newValue: string | null
          ) => {
            if (newValue) {
              if (newValue === "180") {
                setConfig({
                  scanType: ScanType[180],
                  scanConfig: {
                    pipelineType: PipelineType.Absorption,
                    pipelineConfig: {
                      magnification:
                        config.scanConfig.pipelineConfig.magnification,
                      degreesType: CenteringMethodType[180],
                      degreesConfig: {
                        centeringMode: CenteringMode.Auto,
                        parameters: DEFAULT_CENTERING_180_AUTO_PARAMETER_VALUES,
                      },
                    },
                  },
                });
              } else if (newValue === "360") {
                setConfig({
                  scanType: ScanType[360],
                  scanConfig: {
                    pipelineType: PipelineType.Absorption,
                    pipelineConfig: {
                      magnification:
                        config.scanConfig.pipelineConfig.magnification,
                      degreesType: CenteringMethodType[360],
                      degreesConfig: {
                        centeringMode: CenteringMode.Auto,
                        parameters: DEFAULT_CENTERING_360_AUTO_PARAMETER_VALUES,
                      },
                    },
                  },
                });
              } else if (newValue === "Radiography") {
                // TODO
                setConfig({
                  scanType: ScanType.Radiography,
                  scanConfig: {
                    pipelineType: RadiographyPipelineType[180],
                    pipelineConfig: {
                      magnification:
                        config.scanConfig.pipelineConfig.magnification,
                    },
                  },
                });
              } else {
                // TODO
                setConfig({ scanType: ScanType.TXM });
              }
            }
          }}
        >
          {Object.keys(ScanType).map((val) => (
            <ToggleButton key={val} value={val}>
              {val}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      <Stack direction="row" spacing={2} display="flex" alignItems="center">
        <Typography>Magnification</Typography>
        <ToggleButtonGroup
          exclusive
          value={config.scanConfig.pipelineConfig.magnification}
          aria-label="i13-magnification-toggle"
          onChange={(
            _: React.MouseEvent<HTMLElement>,
            newValue: number | null
          ) => {
            if (newValue) {
              if (newValue === 1.25) {
                setConfig({
                  ...config,
                  scanConfig: {
                    ...config.scanConfig,
                    pipelineConfig: {
                      ...config.scanConfig.pipelineConfig,
                      magnification: 1.25,
                    },
                  },
                });
              } else if (newValue === 2) {
                setConfig({
                  ...config,
                  scanConfig: {
                    ...config.scanConfig,
                    pipelineConfig: {
                      ...config.scanConfig.pipelineConfig,
                      magnification: 2,
                    },
                  },
                });
              } else if (newValue === 4) {
                setConfig({
                  ...config,
                  scanConfig: {
                    ...config.scanConfig,
                    pipelineConfig: {
                      ...config.scanConfig.pipelineConfig,
                      magnification: 4,
                    },
                  },
                });
              } else {
                setConfig({
                  ...config,
                  scanConfig: {
                    ...config.scanConfig,
                    pipelineConfig: {
                      ...config.scanConfig.pipelineConfig,
                      magnification: 10,
                    },
                  },
                });
              }
            }
          }}
        >
          {Magnification.map((mag) => (
            <ToggleButton key={mag} value={mag}>{`x${mag}`}</ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      {displayScanTypeConfigurationComponent()}
      <Card
        variant="outlined"
        sx={{
          mb: 2,
          p: 2,
          border: "1px solid #89987880",
          borderRadius: "4px",
        }}
      >
        <Typography gutterBottom variant="h6" color="primary">
          <strong>Output</strong>
        </Typography>
        <OutputFolderConfiguration
          visitDirpath={visitDirpath}
          outputFolder={outputFolder}
          setOutputFolder={setOutputFolder}
        />
      </Card>
    </Stack>
  );
};
