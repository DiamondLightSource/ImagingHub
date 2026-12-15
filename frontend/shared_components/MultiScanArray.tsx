import DynamicArray from "./DynamicArray";
import MultiScan from "./MultiScan";
import type { MultiScanArrayT } from "./types";

export const blankRange = (id = 1) => ({
  id,
  start: "",
  end: "",
  excluded: "",
});

type MultiScanArrayProps = {
  value: MultiScanArrayT;
  onChange: (value: MultiScanArrayT) => void;
};

const MultiScanArray = ({ value, onChange }: MultiScanArrayProps) => (
  <DynamicArray<MultiScanArrayT>
    title="Scan Range"
    items={value}
    onChange={onChange}
    createItem={blankRange}
    renderItem={(item, onUpdate) => (
      <MultiScan
        value={item}
        onChange={(newValue) => onUpdate({ ...item, ...newValue })}
      />
    )}
  />
);

export default MultiScanArray;
