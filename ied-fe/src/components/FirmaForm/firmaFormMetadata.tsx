import {
  Business,
  Comment,
  ConfirmationNumber,
  Email,
  Filter1,
  Home,
  LocalPolice,
  Phone,
} from "@mui/icons-material";
import { InputTypesSchema, type Metadata } from "../../schemas/metadata";

export const firmaFormMetadata: Metadata[] = [
  {
    key: "naziv_firme",
    label: "Naziv Firme",
    inputAdornment: <Business />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "adresa",
    label: "Adresa",
    inputAdornment: <Home />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "PIB",
    label: "PIB",
    inputAdornment: <ConfirmationNumber />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "telefon",
    label: "Telefon",
    inputAdornment: <Phone />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "e_mail",
    label: "Email",
    inputAdornment: <Email />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "jbkjs",
    label: "JBKJS",
    inputAdornment: <Filter1 />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "maticni_broj",
    label: "Maticni Broj",
    inputAdornment: <LocalPolice />,
    inputType: InputTypesSchema.enum.Text,
  },
  {
    key: "komentar",
    label: "Komentari",
    inputAdornment: <Comment />,
    inputType: InputTypesSchema.enum.TextMultiline,
  },
];
