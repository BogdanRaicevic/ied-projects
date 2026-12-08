import { describe, expect, it } from "vitest";
import { buildExportCsvs } from "../../src/utils/exportCsv";

const BOM = "\uFEFF";
const redovi = (csv: string) => csv.slice(BOM.length).split("\r\n");

const zaposleni = buildExportCsvs({
  subject: "zaposleni",
  data: [
    { imePrezime: "Ana Anić", firma_naziv: "Alfa", e_mail: "ana@alfa.rs" },
    { imePrezime: "Ana Druga", firma_naziv: "Beta", e_mail: " ANA@alfa.rs " },
    { imePrezime: "Bora Borić", firma_naziv: "Beta", e_mail: "bora@beta.rs" },
    { imePrezime: "Ceca Cecić", firma_naziv: "Gama", e_mail: "" },
  ],
});

describe("buildExportCsvs", () => {
  it("starts every file with a BOM so Excel keeps Serbian letters", () => {
    expect(zaposleni.upload.startsWith(BOM)).toBe(true);
    expect(zaposleni.duplikati.startsWith(BOM)).toBe(true);
    expect(zaposleni.bezEmaila.startsWith(BOM)).toBe(true);
  });

  it("the upload file lists each email once, the first occurrence, and nothing else", () => {
    expect(redovi(zaposleni.upload)).toEqual([
      "Name,Email",
      "Ana Anić,ana@alfa.rs",
      "Bora Borić,bora@beta.rs",
    ]);
  });

  it("a repeated email, regardless of case and spaces, goes to the duplikati file", () => {
    expect(redovi(zaposleni.duplikati)).toEqual([
      "firma_naziv,email,ime_prezime",
      "Beta, ANA@alfa.rs ,Ana Druga",
    ]);
  });

  it("a contact without email goes to the bez_emaila file", () => {
    expect(redovi(zaposleni.bezEmaila)).toEqual([
      "firma_naziv,ime_prezime",
      "Gama,Ceca Cecić",
    ]);
  });

  it("quotes names with commas or quotes so the columns don't shift", () => {
    const { upload } = buildExportCsvs({
      subject: "firma",
      data: [
        { naziv_firme: "Alfa, d.o.o.", e_mail: "alfa@alfa.rs" },
        { naziv_firme: 'Beta "Plus"', e_mail: "beta@beta.rs" },
      ],
    });

    expect(redovi(upload)).toEqual([
      "Name,Email",
      '"Alfa, d.o.o.",alfa@alfa.rs',
      '"Beta ""Plus""",beta@beta.rs',
    ]);
  });
});
