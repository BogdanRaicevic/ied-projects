import { red } from "@mui/material/colors";
import { type FirmaType, MAILING_STATUS } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { useMemo } from "react";
import { useFirmaPretrage } from "../../hooks/firma/useFirmaQueries";
import { useGetMesta } from "../../hooks/mesto/useMestoQueries";
import { useSearchFilters } from "../../hooks/pretrage/useSearchFilters";
import { useFetchPretragaData } from "../../hooks/useFetchData";
import { useTopScrollbar } from "../../hooks/useTopScrollbar";
import { usePretragaStore } from "../../store/pretragaParameters.store";
import { firmaColumns } from "./firmaColumns";

export const FirmasTable = () => {
  const filters = useSearchFilters();
  const pagination = usePretragaStore((state) => state.pagination);
  const setPaginationParameters = usePretragaStore(
    (state) => state.setPaginationParameters,
  );

  const { data: res, isFetching } = useFirmaPretrage(
    pagination.pageIndex,
    pagination.pageSize,
    filters,
  );

  const scrollbarProps = useTopScrollbar<FirmaType>();
  const { tipoviFirme } = useFetchPretragaData();
  const { data: mesta } = useGetMesta();

  const emailExists = (firma: FirmaType) =>
    firma.e_mail !== null && firma.e_mail !== "";
  const unsubscribedMailingStatus = (firma: FirmaType) =>
    firma.mailing_status === MAILING_STATUS.UNSUBSCRIBED;
  const spammedMailingStatus = (firma: FirmaType) =>
    firma.mailing_status === MAILING_STATUS.SPAM_COMPLAINT;

  const table = useMaterialReactTable({
    columns: useMemo<MRT_ColumnDef<FirmaType>[]>(
      () =>
        firmaColumns(
          tipoviFirme && new Map(tipoviFirme.map((t) => [t._id, t.tip_firme])),
          mesta && new Map(mesta.map((m) => [m._id, m.naziv_mesto])),
        ),
      [tipoviFirme, mesta],
    ),
    // biome-ignore lint/correctness/useExhaustiveDependencies: rows cache cell values, so rebuild them when tipovi firme or mesta load or change
    data: useMemo(() => [...(res?.firmas ?? [])], [res, tipoviFirme, mesta]),
    enableColumnFilterModes: true,
    enableColumnOrdering: true,
    enableColumnPinning: true,
    paginationDisplayMode: "default",
    positionToolbarAlertBanner: "bottom",
    manualPagination: true,
    onPaginationChange: (updater) => {
      if (typeof updater === "function") {
        const newPagination = updater(pagination);
        setPaginationParameters(newPagination);
      } else {
        setPaginationParameters(updater);
      }
    },
    enablePagination: true,
    state: {
      pagination,
      // Also after a failed load: without it the table sees 0 rows and goes to page 1.
      isLoading: !res,
      showProgressBars: isFetching,
    },
    rowCount: res?.totalDocuments ?? 0,
    initialState: {
      columnPinning: {
        left: ["rowNumber", "naziv_firme"],
      },
    },
    muiTableBodyRowProps: ({ row }) => ({
      sx: {
        backgroundColor:
          (unsubscribedMailingStatus(row.original) ||
            spammedMailingStatus(row.original)) &&
          emailExists(row.original)
            ? red[100]
            : "inherit",
      },
    }),
    ...scrollbarProps,
  });
  return <MaterialReactTable table={table} />;
};
