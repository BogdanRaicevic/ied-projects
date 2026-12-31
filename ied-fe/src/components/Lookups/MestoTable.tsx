import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { MESTO_TIP, type MestoFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useMemo, useState } from "react";
import { useGetMesta } from "../../hooks/mesto/useMestoQueries";
import MestoDeleteDialog from "../Dialogs/MestoDeleteDialog";
import MestoDialog, { TIP_LABEL } from "../Dialogs/MestoDialog";
import { buildTree, type TreeNode } from "../HierarchyPicker/tree";

const TIPOVI = Object.values(MESTO_TIP);

export default function MestoTable() {
  const { data: mesta = [], isLoading, isError } = useGetMesta();
  const byId = useMemo(() => new Map(mesta.map((m) => [m._id, m])), [mesta]);
  const tree = useMemo(
    () =>
      buildTree(
        mesta.map((m) => ({
          id: m._id,
          label: m.naziv_mesto,
          parentId: m.parent,
        })),
      ),
    [mesta],
  );
  const [globalFilter, setGlobalFilter] = useState("");
  // edit without mesto = new one, under parentId when given
  const [dialog, setDialog] = useState<
    | { kind: "edit"; mesto?: MestoFromDBType; parentId?: string }
    | { kind: "delete"; node: TreeNode }
    | null
  >(null);

  const columns = useMemo<MRT_ColumnDef<TreeNode>[]>(
    () => [
      { accessorKey: "label", header: "Naziv" },
      {
        id: "tip",
        header: "Tip",
        accessorFn: (node) => {
          const tip = byId.get(node.id)?.tip;
          return tip ? TIP_LABEL[tip] : "";
        },
      },
      {
        id: "postanski_broj",
        header: "Poštanski broj",
        accessorFn: (node) => byId.get(node.id)?.postanski_broj ?? "",
      },
    ],
    [byId],
  );

  const table = useMaterialReactTable({
    columns,
    data: tree.roots,
    getSubRows: (node) => node.children,
    getRowId: (node) => node.id,
    enableExpanding: true,
    // A search for "Petrovaradin" keeps "Novi Sad" and opens it.
    filterFromLeafRows: true,
    onGlobalFilterChange: setGlobalFilter,
    state: { isLoading, globalFilter, ...(globalFilter && { expanded: true }) },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: "Nema mesta." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        Dodaj mesto
      </Button>
    ),
    renderRowActions: ({ row }) => {
      const mesto = byId.get(row.original.id);
      if (!mesto) return null;
      return (
        <Box sx={{ display: "flex" }}>
          {mesto.tip !== TIPOVI.at(-1) && (
            <Tooltip title={`Dodaj pod „${mesto.naziv_mesto}“`}>
              <IconButton
                onClick={() => setDialog({ kind: "edit", parentId: mesto._id })}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Izmeni">
            <IconButton onClick={() => setDialog({ kind: "edit", mesto })}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() => setDialog({ kind: "delete", node: row.original })}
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
          Učitavanje mesta nije uspelo.
        </Alert>
      )}
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" && (
        <MestoDialog
          mesto={dialog.mesto}
          parent={dialog.parentId ? byId.get(dialog.parentId) : undefined}
          tree={tree}
          mesta={mesta}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <MestoDeleteDialog
          node={dialog.node}
          tree={tree}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
