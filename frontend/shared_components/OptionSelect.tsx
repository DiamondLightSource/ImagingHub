import React, { FC } from "react";

import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";

import { Info } from "lucide-react";

import type { SelectChangeEvent } from "@mui/material/Select";
import type { Option } from "./types";

type Props = {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
};

const OptionSelect: FC<Props> = ({ label, value, options, onChange }) => {
  const selected = options.find((o) => o.value === value);

  return (
    <FormControl>
      <InputLabel shrink>{label}</InputLabel>

      <Stack direction="row" alignItems="center">
        <Select
          native
          notched
          label={label}
          size="small"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          sx={{ minWidth: "170px" }}
        >
          <option value="" disabled>
            Select an option
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>

        {selected?.desc && (
          <Tooltip title={selected?.desc ?? ""}>
            <IconButton size="small">
              <Info />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </FormControl>
  );
};

export default OptionSelect;
