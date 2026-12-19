import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useState } from "react";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import RadnoMestoDeleteDialog from "../Dialogs/RadnoMestoDeleteDialog";
import RadnoMestoDialog from "../Dialogs/RadnoMestoDialog";

const columns: MRT_ColumnDef<RadnoMestoFromDBType>[] = [
  { accessorKey: "radno_mesto", header: "Naziv" },
];

export default function RadnoMestoTable() {
  const { data = [], isLoading, isError } = useGetRadnaMesta();
  // edit without radnoMesto = new one
  const [dialog, setDialog] = useState<
    | { kind: "edit"; radnoMesto?: RadnoMestoFromDBType }
    | { kind: "delete"; radnoMesto: RadnoMestoFromDBType }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data,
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
    renderRowActions: ({ row }) =>
      row.original.radno_mesto !== RADNO_MESTO_FALLBACK && (
        <Box sx={{ display: "flex" }}>
          <Tooltip title="Izmeni">
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", radnoMesto: row.original })
              }
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({ kind: "delete", radnoMesto: row.original })
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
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
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <RadnoMestoDeleteDialog
          radnoMesto={dialog.radnoMesto}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
