import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { DELATNOST_FALLBACK, type DelatnostFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useMemo, useState } from "react";
import { useGetDelatnosti } from "../../hooks/delatnost/useDelatnostQueries";
import DelatnostDeleteDialog from "../Dialogs/DelatnostDeleteDialog";
import DelatnostDialog from "../Dialogs/DelatnostDialog";
import { buildTree, type TreeNode } from "../HierarchyPicker/tree";

const columns: MRT_ColumnDef<TreeNode>[] = [
  { accessorKey: "label", header: "Naziv" },
];

export default function DelatnostTable() {
  const { data = [], isLoading, isError } = useGetDelatnosti();
  const byId = useMemo(() => new Map(data.map((d) => [d._id, d])), [data]);
  const tree = useMemo(
    () =>
      buildTree(
        data.map((d) => ({
          id: d._id,
          label: d.delatnost,
          parentId: d.parent,
        })),
      ),
    [data],
  );
  // edit without delatnost = new one, under parentId when given
  const [dialog, setDialog] = useState<
    | { kind: "edit"; delatnost?: DelatnostFromDBType; parentId?: string }
    | { kind: "delete"; delatnost: DelatnostFromDBType; hasChildren: boolean }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data: tree.roots,
    getSubRows: (node) => node.children,
    getRowId: (node) => node.id,
    enableExpanding: true,
    state: { isLoading },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: "Nema delatnosti." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        Dodaj delatnost
      </Button>
    ),
    renderRowActions: ({ row }) => {
      const delatnost = byId.get(row.original.id);
      if (!delatnost || delatnost.delatnost === DELATNOST_FALLBACK) {
        return null;
      }
      return (
        <Box sx={{ display: "flex" }}>
          <Tooltip title={`Dodaj pod „${delatnost.delatnost}“`}>
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", parentId: delatnost._id })
              }
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Izmeni">
            <IconButton onClick={() => setDialog({ kind: "edit", delatnost })}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({
                  kind: "delete",
                  delatnost,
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

  if (isError) {
    return <Alert severity="error">Učitavanje delatnosti nije uspelo.</Alert>;
  }

  return (
    <>
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" && (
        <DelatnostDialog
          delatnost={dialog.delatnost}
          parent={dialog.parentId ? byId.get(dialog.parentId) : undefined}
          tree={tree}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <DelatnostDeleteDialog
          delatnost={dialog.delatnost}
          hasChildren={dialog.hasChildren}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
