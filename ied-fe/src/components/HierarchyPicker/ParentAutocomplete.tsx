import { Autocomplete, TextField } from "@mui/material";
import { pathOf, type Tree, type TreeNode } from "./tree";

type Props = {
  tree: Tree;
  options: TreeNode[];
  value: string | null;
  onChange: (id: string | null) => void;
  label: string;
  error?: string;
};

export default function ParentAutocomplete({
  tree,
  options,
  value,
  onChange,
  label,
  error,
}: Props) {
  return (
    <Autocomplete
      options={options}
      getOptionLabel={(node) => pathOf(tree, node)}
      getOptionKey={(node) => node.id}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      value={(value && tree.byId.get(value)) || null}
      onChange={(_e, node) => onChange(node?.id ?? null)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          margin="dense"
          error={!!error}
          helperText={error}
        />
      )}
    />
  );
}
