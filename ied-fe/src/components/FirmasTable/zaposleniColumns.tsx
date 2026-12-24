import { ContentCopy } from "@mui/icons-material";
import { colors } from "@mui/material";
import { ZaposleniSchema, type ZaposleniType } from "ied-shared";
import type { MRT_ColumnDef } from "material-react-table";

// radnaMesta: id → name; undefined while the list loads.
export const zaposleniColumns = <T extends ZaposleniType>(
  radnaMesta?: Map<string, string>,
): MRT_ColumnDef<T>[] => [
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
    header: "Ime i Prezime",
    accessorFn: (row) => [row.ime, row.prezime].filter(Boolean).join(" "),
  },
  {
    header: "Email",
    accessorKey: "e_mail",
    enableClickToCopy: true,
    muiCopyButtonProps: {
      fullWidth: true,
      startIcon: <ContentCopy />,
      sx: { justifyContent: "flex-start" },
    },
    muiTableBodyCellProps: ({ cell }) => {
      const email = cell.getValue<string>();
      const isValid = ZaposleniSchema.shape.e_mail.validate(email);

      return {
        sx: {
          backgroundColor: isValid ? "inherit" : colors.red[100],
        },
      };
    },
  },
  {
    header: "Telefon",
    accessorKey: "telefon",
  },
  {
    header: "Radna mesta",
    id: "radno_mesto",
    accessorFn: (row) =>
      radnaMesta ? (radnaMesta.get(row.radno_mesto ?? "") ?? "—") : "",
  },
  {
    header: "Komentari",
    accessorKey: "komentar",
    muiTableHeadCellProps: {
      sx: {
        minWidth: "400px",
      },
    },
    muiTableBodyCellProps: {
      sx: {
        whiteSpace: "pre-wrap", // Preserve line breaks and whitespace
      },
    },
  },
];
