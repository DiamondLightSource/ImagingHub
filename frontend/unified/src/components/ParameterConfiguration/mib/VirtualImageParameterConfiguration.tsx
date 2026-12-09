import React, { FC } from "react";
import { 
  Card,
  Stack, 
  TextField,
  Typography,
  Slider,
 } from "@mui/material";
import { useEffect, useState } from "react";
import { TemplateComponentProps } from "../../../types";

export const VirtualImageConfiguration = ({
  setParameters,
}: TemplateComponentProps) => {
  const [sample, setSample] = useState<string>("");
  const [maskPath, setMaskPath] = useState<string>("");
  const [upperThreshold, setUpperThreshold] = useState<number>(0.15);
  const [lowerThreshold, setLowerThreshold] = useState<number>(0.05);

  const [mibIndex, setmibIndex] = useState(0);
  const mibMethods = ["Auto", "None", "Fly-back", "By known shape"];
  const mibPyMethods = [
    "--auto-reshape",
    "--no-reshaping",
    "--use-fly-back",
    "--known-shape",
  ];

  const handleUppperThres = (event: Event, newValue: number) => {
    setUpperThreshold(newValue);
  };

  const handleLowerThres = (event: Event, newValue: number) => {
    setLowerThreshold(newValue);
  };

  const updateMarks = [
    { value: 0, label: 0 },
    { value: 0.5, label: 0.5 },
    { value: 1, label: 1 },
  ];

  function valueText(value: number) {
    return `${value}`;
  }

  useEffect(() => {
    setParameters({
      sample_name: sample,
      maskPath: maskPath,
      upperThreshold: upperThreshold,
      lowerThreshold: lowerThreshold
    });
  }, [sample, maskPath, upperThreshold, lowerThreshold]);

  return (
    <>
      <Card
        variant="outlined"
        sx={{
          mb: 2,
          p: 2,
          border: "1px solid #89987880",
          borderRadius: "4px",
        }}
      >
        <Stack direction="column" spacing={1}>
          <TextField
            label={"Name of the sample"}
            value={sample}
            onChange={(e) => setSample(e.target.value)}
          />
          <TextField
            label={"Mask path - hot pixel removal (note: the mask has to be within the same visit)"}
            value={maskPath}
            onChange={(e) => setMaskPath(e.target.value)}
          />
          <Typography>
            Set upper threshold to used to fit a mask to the bright field disc
          </Typography>
          <Slider
              aria-label="Set Upper Threshold"
              defaultValue={0.15}
              getAriaValueText={valueText}
              valueLabelDisplay="auto"
              shiftStep={0.01}
              step={0.01}
              marks={updateMarks}
              min={0}
              max={1}
              onChange={handleUppperThres}
            />
          <p></p>
          <p></p>
          <Typography>
            Set lower threshold to used to fit a mask to the bright field disc
          </Typography>
          <Slider
              aria-label="Set Lower Threshold"
              defaultValue={0.05}
              getAriaValueText={valueText}
              valueLabelDisplay="auto"
              shiftStep={0.01}
              step={0.01}
              marks={updateMarks}
              min={0}
              max={1}
              onChange={handleLowerThres}
            />
          <p></p>
            
        </Stack>

      </Card>
    </>
  );
};
