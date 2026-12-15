import { TextField, InputAdornment } from "@mui/material";

type DirFieldProps = {
  label: string;
  path: string;
  value: string;
  onChange: (value: string) => void;
};

const DirField = ({ label, path, value, onChange }: DirFieldProps) => (
  <TextField
    size="small"
    label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    slotProps={{
      input: {
        startAdornment: (
          <InputAdornment position="start" sx={{ mr: 0 }}>
            {path}
          </InputAdornment>
        ),
      },
    }}
  />
);

export default DirField;
