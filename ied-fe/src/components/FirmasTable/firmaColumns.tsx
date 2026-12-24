import { ContentCopy } from "@mui/icons-material";
import { colors } from "@mui/material";
import { FirmaSchema, type FirmaType } from "ied-shared";
import type { MRT_ColumnDef } from "material-react-table";
import { FirmaLink } from "./FirmaLink";
import { KomentarBox } from "./KomentarBox";

export const firmaColumns = (
  tipoviFirme?: Map<string, string>,
  mesta?: Map<string, string>,
): MRT_ColumnDef<FirmaType>[] => [
  {
    header: "R. BR.",
    accessorKey: "rowNumber",
    size: 20,
    enableSorting: false,
    enableColumnActions: false,
    enableColumnFilter: false,
    enableColumnOrdering: false,
    enableHiding: false,
    muiTableHeadCellProps: {
      sx: { position: "sticky", left: 0, zIndex: 2, background: "#fff" },
    },
    muiTableBodyCellProps: {
      sx: { position: "sticky", left: 0, zIndex: 1, background: "#fff" },
    },

    Cell: ({ row, table }) => {
      const pageIndex = table.getState().pagination.pageIndex;
      const pageSize = table.getState().pagination.pageSize;
      return pageIndex * pageSize + row.index + 1;
    },
  },
  {
    header: "Naziv kompanije",
    accessorKey: "naziv_firme",
    Cell: ({ row }) => (
      <FirmaLink id={row.original._id} naziv={row.original.naziv_firme} />
    ),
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
    muiTableBodyCellProps({ cell }) {
      const email = cell.getValue() as string;
      const isValid = FirmaSchema.shape.e_mail.validate(email);
      return {
        sx: {
          backgroundColor: isValid ? "inherit" : colors.red[100],
        },
      };
    },
  },

  {
    header: "Adresa",
    accessorKey: "adresa",
  },
  {
    header: "Mesto",
    id: "mesto",
    accessorFn: (row) => (mesta ? (mesta.get(row.mesto ?? "") ?? "—") : ""),
  },
  {
    header: "Postanski broj",
    accessorKey: "postanski_broj",
  },
  {
    header: "Telefon",
    accessorKey: "telefon",
  },
  {
    header: "Tip firme",
    id: "tip_firme",
    accessorFn: (row) =>
      tipoviFirme ? (tipoviFirme.get(row.tip_firme ?? "") ?? "—") : "",
  },
  {
    header: "Velicina firme",
    accessorKey: "velicina_firme",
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
    Cell: ({ renderedCellValue }) => (
      <KomentarBox>{renderedCellValue}</KomentarBox>
    ),
  },
];
