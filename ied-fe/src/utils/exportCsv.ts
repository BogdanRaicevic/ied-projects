import type { ExportFirma, ExportZaposlenih } from "ied-shared";

type ExportInput =
  | { subject: "firma"; data: ExportFirma }
  | { subject: "zaposleni"; data: ExportZaposlenih };

// Common shape so firma/zaposleni rows can share the partitioning logic.
type NormalizedRow = {
  name: string;
  email: string;
  firmaNaziv: string;
  imePrezime: string;
};

// Prepend BOM to preserve Serbian Latin characters in Windows
const bom = "\uFEFF";

// RFC 4180: quote a field only when it contains a comma, double quote, or
// newline, and escape any embedded double quotes by doubling them.
const escapeCsvField = (field: string) => {
  if (/[",\r\n]/.test(field)) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
};

export const buildCsv = (rows: string[][]) =>
  bom + rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");

const normalize = (input: ExportInput): NormalizedRow[] =>
  input.subject === "firma"
    ? input.data.map((item) => ({
        name: item.naziv_firme || "",
        email: item.e_mail || "",
        firmaNaziv: item.naziv_firme || "",
        imePrezime: "",
      }))
    : input.data.map((item) => ({
        name: item.imePrezime || "",
        email: item.e_mail || "",
        firmaNaziv: item.firma_naziv || "",
        imePrezime: item.imePrezime || "",
      }));

// Split rows into: deduplicated upload rows (first email wins), the dropped
// duplicate occurrences, and rows that have no email at all.
const partitionRows = (rows: NormalizedRow[]) => {
  const seenEmails = new Set<string>();
  const upload: NormalizedRow[] = [];
  const duplicates: NormalizedRow[] = [];
  const noEmail: NormalizedRow[] = [];

  for (const row of rows) {
    const normalizedEmail = row.email.trim().toLowerCase();

    if (!normalizedEmail) {
      noEmail.push(row);
      continue;
    }

    if (seenEmails.has(normalizedEmail)) {
      duplicates.push(row);
      continue;
    }

    seenEmails.add(normalizedEmail);
    upload.push(row);
  }

  return { upload, duplicates, noEmail };
};

export const buildExportCsvs = (input: ExportInput) => {
  const { upload, duplicates, noEmail } = partitionRows(normalize(input));
  const isFirma = input.subject === "firma";

  return {
    upload: buildCsv([
      ["name", "email"],
      ...upload.map((row) => [row.name, row.email]),
    ]),
    duplikati: isFirma
      ? buildCsv([
          ["firma_naziv", "email"],
          ...duplicates.map((row) => [row.firmaNaziv, row.email]),
        ])
      : buildCsv([
          ["firma_naziv", "email", "ime_prezime"],
          ...duplicates.map((row) => [
            row.firmaNaziv,
            row.email,
            row.imePrezime,
          ]),
        ]),
    bezEmaila: isFirma
      ? buildCsv([["firma_naziv"], ...noEmail.map((row) => [row.firmaNaziv])])
      : buildCsv([
          ["firma_naziv", "ime_prezime"],
          ...noEmail.map((row) => [row.firmaNaziv, row.imePrezime]),
        ]),
  };
};
