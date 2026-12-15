import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";

import { Info } from "lucide-react";

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  info?: string;
  inProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

const NumberField = ({
  label,
  value,
  onChange,
  info,
  inProps,
}: NumberFieldProps) => (
  <Stack direction="row" alignItems="center">
    <TextField
      size="small"
      type="number"
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{ htmlInput: inProps }}
      sx={{ minWidth: "160px" }}
    />
    {info && (
      <Tooltip title={info}>
        <IconButton>
          <Info />
        </IconButton>
      </Tooltip>
    )}
  </Stack>
);

export default NumberField;
