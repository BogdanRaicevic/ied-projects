import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { type ReactNode, useMemo, useState } from "react";
import {
  buildTree,
  parentOptions,
  type Tree,
  type TreeNode,
} from "../HierarchyPicker/tree";

type Item = { _id: string; parent: string | null };

type Props<T extends Item> = {
  items: T[];
  isLoading: boolean;
  isError: boolean;
  label: (item: T) => string;
  /** Rows that can be neither edited nor deleted, such as the fallback. */
  isLocked: (item: T) => boolean;
  texts: { add: string; empty: string; error: string };
  renderEdit: (props: {
    item?: T;
    parent?: T;
    tree: Tree;
    options: TreeNode[];
    onClose: () => void;
  }) => ReactNode;
  renderDelete: (props: {
    item: T;
    hasChildren: boolean;
    onClose: () => void;
  }) => ReactNode;
};

const columns: MRT_ColumnDef<TreeNode>[] = [
  { accessorKey: "label", header: "Naziv" },
];

export default function HierarchyLookupTable<T extends Item>({
  items,
  isLoading,
  isError,
  label,
  isLocked,
  texts,
  renderEdit,
  renderDelete,
}: Props<T>) {
  const byId = useMemo(() => new Map(items.map((i) => [i._id, i])), [items]);
  const tree = useMemo(
    () =>
      buildTree(
        items.map((i) => ({ id: i._id, label: label(i), parentId: i.parent })),
      ),
    [items, label],
  );
  // edit without item = new one, under parentId when given
  const [globalFilter, setGlobalFilter] = useState("");
  const [dialog, setDialog] = useState<
    | { kind: "edit"; item?: T; parentId?: string }
    | { kind: "delete"; item: T; hasChildren: boolean }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data: tree.roots,
    getSubRows: (node) => node.children,
    getRowId: (node) => node.id,
    enableExpanding: true,
    // A search for a child keeps its parent and opens it.
    filterFromLeafRows: true,
    onGlobalFilterChange: setGlobalFilter,
    state: { isLoading, globalFilter, ...(globalFilter && { expanded: true }) },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: texts.empty },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        {texts.add}
      </Button>
    ),
    renderRowActions: ({ row }) => {
      const item = byId.get(row.original.id);
      if (!item || isLocked(item)) return null;
      return (
        <Box sx={{ display: "flex" }}>
          <Tooltip title={`Dodaj pod „${label(item)}“`}>
            <IconButton
              onClick={() => setDialog({ kind: "edit", parentId: item._id })}
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Izmeni">
            <IconButton onClick={() => setDialog({ kind: "edit", item })}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({
                  kind: "delete",
                  item,
                  hasChildren: row.original.children.length > 0,
                })
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      );
    },
  });

  return (
    <>
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {texts.error}
        </Alert>
      )}
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" &&
        renderEdit({
          item: dialog.item,
          parent: dialog.parentId ? byId.get(dialog.parentId) : undefined,
          tree,
          options: parentOptions(tree, dialog.item?._id),
          onClose: () => setDialog(null),
        })}
      {dialog?.kind === "delete" &&
        renderDelete({
          item: dialog.item,
          hasChildren: dialog.hasChildren,
          onClose: () => setDialog(null),
        })}
    </>
  );
}
