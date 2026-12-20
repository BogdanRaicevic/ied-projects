import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { DELATNOST_FALLBACK, type DelatnostFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useState } from "react";
import { useGetDelatnosti } from "../../hooks/delatnost/useDelatnostQueries";
import DelatnostDeleteDialog from "../Dialogs/DelatnostDeleteDialog";
import DelatnostDialog from "../Dialogs/DelatnostDialog";

const columns: MRT_ColumnDef<DelatnostFromDBType>[] = [
  { accessorKey: "delatnost", header: "Naziv" },
];

export default function DelatnostTable() {
  const { data = [], isLoading, isError } = useGetDelatnosti();
  // edit without delatnost = new one
  const [dialog, setDialog] = useState<
    | { kind: "edit"; delatnost?: DelatnostFromDBType }
    | { kind: "delete"; delatnost: DelatnostFromDBType }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data,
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
    renderRowActions: ({ row }) =>
      row.original.delatnost !== DELATNOST_FALLBACK && (
        <Box sx={{ display: "flex" }}>
          <Tooltip title="Izmeni">
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", delatnost: row.original })
              }
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({ kind: "delete", delatnost: row.original })
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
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
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <DelatnostDeleteDialog
          delatnost={dialog.delatnost}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
