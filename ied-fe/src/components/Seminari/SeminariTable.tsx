import { Box, Dialog, DialogContent } from "@mui/material";
import {
  BREND_LABELS,
  type SeminarQueryParams,
  type SeminarZodType,
} from "ied-shared";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  type MRT_Row,
  useMaterialReactTable,
} from "material-react-table";
import { memo, useCallback, useMemo, useState } from "react";
import { useSearchSeminari } from "../../hooks/seminar/useSeminarQueries";
import { useSearchPagination } from "../../hooks/useSearchPagination";
import { useTopScrollbar } from "../../hooks/useTopScrollbar";
import { formatDatum, formatDatumi } from "../../utils/helpers";
import SeminarForm from "./SeminarForm";
import SeminariTableActionCell from "./SeminariTableActionCell";
import { SeminarLink } from "./SeminarLink";
import SeminarSubTable from "./SeminarSubTable";

// memo: the page renders on every letter typed in a filter.
export default memo(function SeminariTable({
  queryParameters,
}: {
  queryParameters: SeminarQueryParams;
}) {
  const [editSeminar, setEditSeminar] = useState(false);
  const [selectedSeminar, setSelectedSeminar] = useState<SeminarZodType>();

  const [pagination, setPagination] = useSearchPagination(queryParameters);

  const { data: seminars, isFetching } = useSearchSeminari({
    pageSize: pagination.pageSize,
    pageIndex: pagination.pageIndex,
    queryParameters,
  });

  const scrollbarProps = useTopScrollbar<SeminarZodType>();

  const data = seminars?.seminari || [];
  const documents = seminars?.totalDocuments || 0;

  const handleEditSeminar = (seminar: any) => {
    setSelectedSeminar(seminar);
    setEditSeminar(true);
  };

  const seminariTableColumns: MRT_ColumnDef<SeminarZodType>[] = [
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
      id: "actions",
      header: "Akcije",
      size: 60,
      muiTableBodyCellProps: {
        sx: {
          overflow: "visible",
          position: "relative",
          zIndex: 1,
        },
      },
      Cell: ({ row }) => (
        <SeminariTableActionCell
          seminar={row.original}
          onEdit={handleEditSeminar}
        />
      ),
      enableSorting: false,
      enableColumnActions: false,
      enableColumnFilter: false,
      enableColumnOrdering: false,
      enableHiding: false,
    },
    {
      header: "Naziv Seminara",
      accessorKey: "naziv",
      Cell: ({ row }) => (
        <SeminarLink id={row.original._id} naziv={row.original.naziv} />
      ),
    },
    {
      header: "Brend",
      accessorFn: ({ brend }) => (brend ? BREND_LABELS[brend] : ""),
    },
    {
      header: "Predavač",
      accessorKey: "predavac",
    },
    {
      header: "Lokacija",
      accessorKey: "lokacija",
    },
    {
      header: "Datum",
      id: "datumi",
      accessorFn: (row) => formatDatumi(row.datumi),
      // "dd.MM.yyyy" text doesn't sort by date
      sortingFn: (a, b) =>
        Number(new Date(a.original.datumi?.[0] ?? 0)) -
        Number(new Date(b.original.datumi?.[0] ?? 0)),
      Cell: ({ row }) =>
        row.original.datumi?.map((date) => (
          <div key={date.toString()}>{formatDatum(date)}</div>
        )),
    },

    {
      header: "Broj Učesnika",
      accessorFn: (row) =>
        row.prijave?.filter((prijava) => !prijava.noShow).length || 0,
    },
  ];

  const columns = useMemo<MRT_ColumnDef<SeminarZodType>[]>(
    () => seminariTableColumns,
    [],
  );

  const renderDetailPanel = useCallback(
    ({ row }: { row: MRT_Row<SeminarZodType> }) => (
      <Box sx={{ padding: "16px" }}>
        <SeminarSubTable seminar={row.original} />
      </Box>
    ),
    [],
  );

  const table = useMaterialReactTable({
    columns,
    data,
    getRowId: (seminar) => seminar._id ?? "", // a reload must not move an open row to another seminar
    enableColumnFilterModes: true,
    enableColumnOrdering: true,
    enableColumnPinning: true,
    paginationDisplayMode: "default",
    positionToolbarAlertBanner: "bottom",
    manualPagination: true,
    onPaginationChange: setPagination,
    enablePagination: true,
    state: {
      pagination,
      // Also after a failed load: without it the table sees 0 rows and goes to page 1.
      isLoading: !seminars,
      showProgressBars: isFetching,
    },
    rowCount: documents,
    enableExpanding: true,
    renderDetailPanel,
    ...scrollbarProps,
  });

  const handleSubmitSuccess = () => {
    setEditSeminar(false);
  };

  return (
    <>
      <MaterialReactTable table={table} />
      <Dialog
        open={editSeminar}
        onClose={() => setEditSeminar(false)}
        maxWidth="lg"
      >
        <DialogContent>
          <h1>Izmeni seminar</h1>
          <SeminarForm
            onDialogClose={handleSubmitSuccess}
            seminar={selectedSeminar}
          />
        </DialogContent>
      </Dialog>
    </>
  );
});
