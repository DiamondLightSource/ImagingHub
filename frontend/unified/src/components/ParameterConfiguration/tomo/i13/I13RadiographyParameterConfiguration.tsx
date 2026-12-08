import { Magnification } from "./types";
import {
  Centering360Parameters,
  Sino360To180Parameters,
  SweepParameters,
} from "../methodComponents";
import {
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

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

type I13Radiography360PipelineParameterConfig = {
  magnification: (typeof Magnification)[number];
  config:
    // Auto centering
    | {
        centering: Centering360Parameters;
      }
    // Fixed centering
    | {
        stitching: Sino360To180Parameters;
      }
    // Sweep centering
    | {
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
                // TODO: handle 360 case
                setPipelineParameterConfig({
                  pipelineType: RadiographyPipelineType[360],
                  pipelineConfig: {
                    magnification:
                      pipelineParameterConfig.pipelineConfig.magnification,
                    config: {},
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
        RadiographyPipelineType[360] && <p>360 configurator not implemented</p>}
    </>
  );
};
