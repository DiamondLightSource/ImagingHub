import DynamicArray from "./DynamicArray";
import ElementSelect from "./ElementSelect";

import type { ElementPairArray } from "./types";

export const emptyEdge = (id = 1) => ({ id, element: "", transition: "" });

type MultiEdgeArrayProps = {
  value: ElementPairArray;
  onChange: (value: ElementPairArray) => void;
};

const MultiEdgeArray = ({ value, onChange }: MultiEdgeArrayProps) => (
  <DynamicArray<ElementPairArray>
    title="Edge Element"
    desc="Line group to be aligned"
    items={value}
    onChange={onChange}
    createItem={emptyEdge}
    renderItem={(item, onUpdate) => (
      <ElementSelect
        value={item}
        onChange={(newValue) => onUpdate({ ...item, ...newValue })}
      />
    )}
  />
);

export default MultiEdgeArray;
