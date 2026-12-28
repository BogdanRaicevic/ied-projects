import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useMemo, useState } from "react";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import RadnoMestoDeleteDialog from "../Dialogs/RadnoMestoDeleteDialog";
import RadnoMestoDialog from "../Dialogs/RadnoMestoDialog";
import { buildTree, type TreeNode } from "../HierarchyPicker/tree";

const columns: MRT_ColumnDef<TreeNode>[] = [
  { accessorKey: "label", header: "Naziv" },
];

export default function RadnoMestoTable() {
  const { data = [], isLoading, isError } = useGetRadnaMesta();
  const byId = useMemo(() => new Map(data.map((r) => [r._id, r])), [data]);
  const tree = useMemo(
    () =>
      buildTree(
        data.map((r) => ({
          id: r._id,
          label: r.radno_mesto,
          parentId: r.parent,
        })),
      ),
    [data],
  );
  // edit without radnoMesto = new one, under parentId when given
  const [dialog, setDialog] = useState<
    | { kind: "edit"; radnoMesto?: RadnoMestoFromDBType; parentId?: string }
    | { kind: "delete"; radnoMesto: RadnoMestoFromDBType; hasChildren: boolean }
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
    localization: { noRecordsToDisplay: "Nema radnih mesta." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        Dodaj radno mesto
      </Button>
    ),
    renderRowActions: ({ row }) => {
      const radnoMesto = byId.get(row.original.id);
      if (!radnoMesto || radnoMesto.radno_mesto === RADNO_MESTO_FALLBACK) {
        return null;
      }
      return (
        <Box sx={{ display: "flex" }}>
          <Tooltip title={`Dodaj pod „${radnoMesto.radno_mesto}“`}>
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", parentId: radnoMesto._id })
              }
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Izmeni">
            <IconButton onClick={() => setDialog({ kind: "edit", radnoMesto })}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({
                  kind: "delete",
                  radnoMesto,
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
    return <Alert severity="error">Učitavanje radnih mesta nije uspelo.</Alert>;
  }

  return (
    <>
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" && (
        <RadnoMestoDialog
          radnoMesto={dialog.radnoMesto}
          parent={dialog.parentId ? byId.get(dialog.parentId) : undefined}
          tree={tree}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <RadnoMestoDeleteDialog
          radnoMesto={dialog.radnoMesto}
          hasChildren={dialog.hasChildren}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
