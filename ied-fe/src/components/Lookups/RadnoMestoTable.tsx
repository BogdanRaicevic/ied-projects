import EditIcon from "@mui/icons-material/Edit";
import { Alert, Button, IconButton, Tooltip } from "@mui/material";
import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useState } from "react";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import RadnoMestoDialog from "../Dialogs/RadnoMestoDialog";

const columns: MRT_ColumnDef<RadnoMestoFromDBType>[] = [
  { accessorKey: "radno_mesto", header: "Naziv" },
];

export default function RadnoMestoTable() {
  const { data = [], isLoading, isError } = useGetRadnaMesta();
  // undefined radnoMesto = new one; null = dialog closed
  const [dialog, setDialog] = useState<{
    radnoMesto?: RadnoMestoFromDBType;
  } | null>(null);

  const table = useMaterialReactTable({
    columns,
    data,
    state: { isLoading },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: "Nema radnih mesta." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({})}>
        Dodaj radno mesto
      </Button>
    ),
    renderRowActions: ({ row }) =>
      row.original.radno_mesto !== RADNO_MESTO_FALLBACK && (
        <Tooltip title="Izmeni">
          <IconButton onClick={() => setDialog({ radnoMesto: row.original })}>
            <EditIcon />
          </IconButton>
        </Tooltip>
      ),
  });

  if (isError) {
    return <Alert severity="error">Učitavanje radnih mesta nije uspelo.</Alert>;
  }

  return (
    <>
      <MaterialReactTable table={table} />
      {dialog && (
        <RadnoMestoDialog
          radnoMesto={dialog.radnoMesto}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
