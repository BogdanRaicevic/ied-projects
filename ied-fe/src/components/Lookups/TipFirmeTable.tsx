import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Alert, Box, Button, IconButton, Tooltip } from "@mui/material";
import { TIP_FIRME_FALLBACK, type TipFirmeFromDBType } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useState } from "react";
import { useGetTipoviFirme } from "../../hooks/tipFirme/useTipFirmeQueries";
import TipFirmeDeleteDialog from "../Dialogs/TipFirmeDeleteDialog";
import TipFirmeDialog from "../Dialogs/TipFirmeDialog";

const columns: MRT_ColumnDef<TipFirmeFromDBType>[] = [
  { accessorKey: "tip_firme", header: "Naziv" },
];

export default function TipFirmeTable() {
  const { data = [], isLoading, isError } = useGetTipoviFirme();
  // edit without tipFirme = new one
  const [dialog, setDialog] = useState<
    | { kind: "edit"; tipFirme?: TipFirmeFromDBType }
    | { kind: "delete"; tipFirme: TipFirmeFromDBType }
    | null
  >(null);

  const table = useMaterialReactTable({
    columns,
    data,
    state: { isLoading },
    enableRowActions: true,
    positionActionsColumn: "last",
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    localization: { noRecordsToDisplay: "Nema tipova firmi." },
    renderTopToolbarCustomActions: () => (
      <Button variant="contained" onClick={() => setDialog({ kind: "edit" })}>
        Dodaj tip firme
      </Button>
    ),
    renderRowActions: ({ row }) =>
      row.original.tip_firme !== TIP_FIRME_FALLBACK && (
        <Box sx={{ display: "flex" }}>
          <Tooltip title="Izmeni">
            <IconButton
              onClick={() =>
                setDialog({ kind: "edit", tipFirme: row.original })
              }
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Obriši">
            <IconButton
              color="error"
              onClick={() =>
                setDialog({ kind: "delete", tipFirme: row.original })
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
          Učitavanje tipova firmi nije uspelo.
        </Alert>
      )}
      <MaterialReactTable table={table} />
      {dialog?.kind === "edit" && (
        <TipFirmeDialog
          tipFirme={dialog.tipFirme}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "delete" && (
        <TipFirmeDeleteDialog
          tipFirme={dialog.tipFirme}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
