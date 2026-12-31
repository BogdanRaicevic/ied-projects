import { Box, Link } from "@mui/material";
import type { FirmaSeminar, FirmaSeminarSearchParams } from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import { memo, useMemo } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useSearchFirmaSeminari } from "../../hooks/seminar/useSeminarQueries";
import { useSearchPagination } from "../../hooks/useSearchPagination";
import { useTopScrollbar } from "../../hooks/useTopScrollbar";
import FirmaSeminarCharts from "./FirmaSeminarCharts";
import FirmaSeminarSubTable from "./FirmaSeminarSubTable";

// memo: the page renders on every letter typed in a filter.
export default memo(function FirmaSeminarTable({
  queryParameters,
}: {
  queryParameters: FirmaSeminarSearchParams;
}) {
  const [pagination, setPagination] = useSearchPagination(queryParameters);

  const { data: firmaSeminars, isFetching } = useSearchFirmaSeminari({
    pageSize: pagination.pageSize,
    pageIndex: pagination.pageIndex,
    queryParameters,
  });

  const seminariTableColumns: MRT_ColumnDef<FirmaSeminar>[] = [
    {
      header: "R. BR.",
      accessorKey: "rowNumber",
      size: 20,
      enableSorting: false,
      enableColumnActions: false,
      enableColumnFilter: false,
      enableColumnOrdering: false,
      enableHiding: false,

      Cell: ({ row, table }) => {
        const pageIndex = table.getState().pagination.pageIndex;
        const pageSize = table.getState().pagination.pageSize;
        return pageIndex * pageSize + row.index + 1;
      },
    },
    {
      accessorKey: "naziv",
      header: "Naziv firme",
      Cell: ({ row }) => (
        <Link component={RouterLink} to={`/firma/${row.original.firmaId}`}>
          {row.original.naziv || row.original.firmaId || "N/A"}
        </Link>
      ),
    },
    {
      accessorKey: "email",
      header: "Email firme",
    },
    {
      accessorKey: "mesto",
      header: "Mesto firme",
    },
    {
      accessorKey: "tipFirme",
      header: "Tip firme",
    },
    {
      accessorKey: "delatnost",
      header: "Delatnost firme",
    },
    {
      accessorKey: "brojSeminara",
      header: "Broj posećenih seminara",
    },
    {
      accessorKey: "totalUcesnici",
      header: "Ukupan broj učesnika",
    },
    {
      accessorKey: "onlineUcesnici",
      header: "Broj online učesnika",
    },
    {
      accessorKey: "offlineUcesnici",
      header: "Broj offline učesnika",
    },
  ];

  const scrollbarProps = useTopScrollbar<FirmaSeminar>();

  const tableData = useMemo<FirmaSeminar[]>(
    () => firmaSeminars?.firmas || [],
    [firmaSeminars],
  );

  const table = useMaterialReactTable({
    columns: useMemo<MRT_ColumnDef<FirmaSeminar>[]>(
      () => seminariTableColumns,
      [],
    ),
    state: {
      // Also after a failed load: without it the table sees 0 rows and goes to page 1.
      isLoading: !firmaSeminars,
      showProgressBars: isFetching,
      pagination,
    },
    data: tableData,
    getRowId: (firma) => firma.firmaId,
    enableColumnFilterModes: true,
    enableColumnOrdering: true,
    enableColumnPinning: true,
    paginationDisplayMode: "default",
    positionToolbarAlertBanner: "bottom",
    manualPagination: true,
    enablePagination: true,
    rowCount: firmaSeminars?.totalDocuments || 0,
    enableExpanding: true,
    renderDetailPanel: ({ row }) => (
      <Box sx={{ padding: "16px" }}>
        <FirmaSeminarCharts data={row.original.seminars} />
        <FirmaSeminarSubTable seminars={row.original.seminars} />
      </Box>
    ),
    onPaginationChange: setPagination,
    ...scrollbarProps,
  });

  return <MaterialReactTable table={table} />;
});
