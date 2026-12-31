import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { TIP_SEMINARA_FALLBACK, type TipSeminaraFromDB } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useState } from "react";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import TipSeminaraDeleteDialog from "../Dialogs/TipSeminaraDeleteDialog";
import TipSeminaraDialog from "../Dialogs/TipSeminaraDialog";

const columns: MRT_ColumnDef<TipSeminaraFromDB>[] = [
  { accessorKey: "tipSeminara", header: "Naziv" },
];

export default function TipSeminaraTable() {
  const { data = [], isLoading, isError } = useFetchTipoviSeminara();
  // edit without tipSeminara = new one
  const [dialog, setDialog] = useState<
    | { kind: "edit"; tipSeminara?: TipSeminaraFromDB }
    | { kind: "delete"; tipSeminara: TipSeminaraFromDB }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data,
    state: { isLoading },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: "Nema tipova seminara." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        Dodaj tip seminara
      </Button>
    ),
    renderRowActions: ({ row }) =>
      row.original.tipSeminara !== TIP_SEMINARA_FALLBACK && (
        <Box sx={{ display: "flex" }}>
          <Tooltip title="Izmeni">
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", tipSeminara: row.original })
              }
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({ kind: "delete", tipSeminara: row.original })
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
  });

  return (
    <>
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Učitavanje tipova seminara nije uspelo.
        </Alert>
      )}
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" && (
        <TipSeminaraDialog
          tipSeminara={dialog.tipSeminara}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <TipSeminaraDeleteDialog
          tipSeminara={dialog.tipSeminara}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
