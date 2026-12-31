import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Alert, IconButton, Tooltip } from "@mui/material";
import { red } from "@mui/material/colors";
import { MAILING_STATUS } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useMemo, useState } from "react";
import type { ZaposleniPretragaRow } from "../../api/firma.api";
import { useZaposleniPretraga } from "../../hooks/firma/useFirmaQueries";
import { useSearchFilters } from "../../hooks/pretrage/useSearchFilters";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import { useTopScrollbar } from "../../hooks/useTopScrollbar";
import { usePretragaStore } from "../../store/pretragaParameters.store";
import PrijavaNaSeminarDialog from "../Dialogs/PrijaviZaposlenogNaSeminar";
import { FirmaLink } from "./FirmaLink";
import { KomentarBox } from "./KomentarBox";
import { zaposleniColumns } from "./zaposleniColumns";

const firmaColumn: MRT_ColumnDef<ZaposleniPretragaRow> = {
  header: "Naziv kompanije",
  accessorKey: "firma_naziv",
  Cell: ({ row }) => (
    <FirmaLink id={row.original.firma_id} naziv={row.original.firma_naziv} />
  ),
};

const KomentarCell: MRT_ColumnDef<ZaposleniPretragaRow>["Cell"] = ({
  renderedCellValue,
}) => <KomentarBox>{renderedCellValue}</KomentarBox>;

export const ZaposleniPretrageTable = () => {
  const filters = useSearchFilters();
  const zaposleniPagination = usePretragaStore(
    (state) => state.zaposleniPagination,
  );
  const setZaposleniPagination = usePretragaStore(
    (state) => state.setZaposleniPagination,
  );
  const [prijavaRow, setPrijavaRow] = useState<ZaposleniPretragaRow | null>(
    null,
  );

  const {
    data: res,
    isPending,
    isFetching,
    isError,
  } = useZaposleniPretraga(
    zaposleniPagination.pageIndex,
    zaposleniPagination.pageSize,
    filters,
  );

  const scrollbarProps = useTopScrollbar<ZaposleniPretragaRow>();
  const { data: radnaMesta } = useGetRadnaMesta();

  const table = useMaterialReactTable({
    columns: useMemo(
      () =>
        zaposleniColumns<ZaposleniPretragaRow>(
          radnaMesta && new Map(radnaMesta.map((r) => [r._id, r.radno_mesto])),
        )
          .toSpliced(1, 0, firmaColumn)
          .map((column) =>
            column.accessorKey === "komentar"
              ? { ...column, Cell: KomentarCell }
              : column,
          ),
      [radnaMesta],
    ),
    // biome-ignore lint/correctness/useExhaustiveDependencies: rows cache cell values, so rebuild them when radna mesta load or change
    data: useMemo(() => [...(res?.zaposleni ?? [])], [res, radnaMesta]),
    enableColumnOrdering: true,
    enableColumnPinning: true,
    // The table has only one page of rows, so it would sort and filter just those.
    enableSorting: false,
    enableFilters: false,
    enableRowActions: true,
    renderRowActions: ({ row }) => (
      <Tooltip title="Prijavi na seminar">
        <IconButton onClick={() => setPrijavaRow(row.original)}>
          <PersonAddIcon />
        </IconButton>
      </Tooltip>
    ),
    paginationDisplayMode: "default",
    manualPagination: true,
    onPaginationChange: (updater) =>
      setZaposleniPagination(
        typeof updater === "function" ? updater(zaposleniPagination) : updater,
      ),
    state: {
      pagination: zaposleniPagination,
      // Without it the table sees 0 rows while loading and resets the page.
      isLoading: isPending,
      showProgressBars: isFetching,
    },
    rowCount: res?.totalDocuments ?? 0,
    initialState: {
      columnPinning: {
        left: ["rowNumber", "mrt-row-actions", "firma_naziv"],
      },
    },
    muiTableBodyRowProps: ({ row }) => ({
      sx: {
        backgroundColor:
          row.original.e_mail &&
          (row.original.mailing_status === MAILING_STATUS.UNSUBSCRIBED ||
            row.original.mailing_status === MAILING_STATUS.SPAM_COMPLAINT)
            ? red[100]
            : "inherit",
      },
    }),
    ...scrollbarProps,
  });

  return (
    <>
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Učitavanje zaposlenih nije uspelo.
        </Alert>
      )}
      <MaterialReactTable table={table} />
      {prijavaRow && (
        <PrijavaNaSeminarDialog
          open
          onClose={() => setPrijavaRow(null)}
          companyData={{
            naziv_firme: prijavaRow.firma_naziv,
            e_mail: prijavaRow.firma_email,
            telefon: prijavaRow.firma_telefon,
          }}
          zaposleniData={prijavaRow}
        />
      )}
    </>
  );
};
