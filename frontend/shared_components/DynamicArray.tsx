import { CirclePlus, Info, Trash } from "lucide-react";

import FormLabel from "@mui/material/FormLabel";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import type { ReactNode } from "react";

import { iconSize } from "./data/ui";

type IdentifiableItem = {
  id: number;
};

type DynamicArrayProps<Item extends IdentifiableItem> = {
  title: string;
  desc?: string;
  items?: Item[];
  onChange: (items: Item[]) => void;
  createItem: (id: number) => Item;
  renderItem: (item: Item, onUpdate: (updatedItem: Item) => void) => ReactNode;
};

const DynamicArray = <Item extends IdentifiableItem>({
  title,
  desc,
  items = [],
  onChange,
  createItem,
  renderItem,
}: DynamicArrayProps<Item>) => {
  const handleAdd = () => {
    const highestId = Math.max(0, ...items.map((item) => item.id));
    const newItem = createItem(highestId + 1);

    onChange([...items, newItem]);
  };

  const handleRemove = (id: number) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const handleUpdate = (updatedItem: Item) => {
    onChange(
      items.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  return (
    <Stack direction="column" sx={{ mt: "0px !important" }}>
      <Stack direction="row" alignItems="center" sx={{ mb: desc ? 0 : 1 }}>
        <FormLabel>{title}</FormLabel>

        {desc && (
          <Tooltip title={desc}>
            <IconButton aria-label="Information">
              <Info size={iconSize} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      <Stack direction="column" spacing={1.2}>
        {items.map((item, index) => {
          const isLastItem = index === items.length - 1;

          return (
            <Stack
              key={item.id}
              direction="row"
              spacing={2}
              alignItems="flex-start"
            >
              {renderItem(item, handleUpdate)}

              {items.length > 1 && (
                <Tooltip title="Delete">
                  <IconButton
                    aria-label="Delete"
                    onClick={() => handleRemove(item.id)}
                  >
                    <Trash size={iconSize - 1} />
                  </IconButton>
                </Tooltip>
              )}

              {isLastItem && (
                <Tooltip title="Add">
                  <IconButton aria-label="Add" onClick={handleAdd}>
                    <CirclePlus size={iconSize} />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          );
        })}

        {items.length === 0 && (
          <Tooltip title="Add">
            <IconButton aria-label="Add" onClick={handleAdd}>
              <CirclePlus size={iconSize} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </Stack>
  );
};

export default DynamicArray;
