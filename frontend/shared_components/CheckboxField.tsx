import Checkbox from "@mui/material/Checkbox";
import Stack from "@mui/material/Stack";

import FieldLabel from "./FieldLabel";

type CheckboxFieldProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  desc?: string;
};

const CheckboxField = ({
  label,
  value,
  onChange,
  desc,
}: CheckboxFieldProps) => (
  <Stack direction="row" alignItems="center">
    <Checkbox
      checked={value}
      onChange={(e) => onChange(e.target.checked)}
      sx={{ p: 0.5 }}
    />
    <FieldLabel label={label} desc={desc} />
  </Stack>
);

export default CheckboxField;
