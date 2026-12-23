import { FirmaSeminarSearchParamsSchema } from "ied-shared";
import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { RacunBaseModel } from "../../src/models/racun.model";
import { Seminar } from "../../src/models/seminar.model";
import { search } from "../../src/services/firma.service";
import { searchRacuni } from "../../src/services/racuni.service";
import {
  searchFirmaSeminars,
  searchSeminars,
} from "../../src/services/seminar.service";

const FIRMA = new Types.ObjectId();
const SEMINAR = new Types.ObjectId();
// Stored with accents, without them, and with the accent as its own character.
const NAZIV = "Đačka žurka ČAČAK";

describe("text searches ignore diacritics", () => {
  beforeAll(async () => {
    await Firma.create([
      { _id: FIRMA, naziv_firme: NAZIV, komentar: "Šalje  račun" },
      { naziv_firme: "Dacka zurka Cacak" },
      { naziv_firme: NAZIV.normalize("NFD") },
    ]);
    await Seminar.create({
      _id: SEMINAR,
      naziv: "Računovodstvo",
      lokacija: "Niš",
      predavac: "Đorđe Žižić",
      prijave: [
        {
          firma_id: FIRMA,
          firma_naziv: NAZIV,
          zaposleni_id: new Types.ObjectId(),
          prisustvo: "online",
        },
      ],
    });
    await new RacunBaseModel({
      izdavacRacuna: "ied",
      tipRacuna: "predracun",
      tekuciRacun: "1",
      primalacRacuna: { firma_id: FIRMA, naziv: NAZIV },
      seminar: {
        seminar_id: SEMINAR,
        naziv: "Računovodstvo",
        datum: new Date(),
      },
    }).save();
  });

  it.each(["dacka zurka cacak", NAZIV, "đacka ŽURKA ćaćak"])(
    "company name: %s",
    async (imeFirme) => {
      expect((await search({ imeFirme })).totalDocuments).toBe(3);
    },
  );

  it("company comment", async () => {
    expect((await search({ komentar: "salje racun" })).totalDocuments).toBe(1);
  });

  it.each([
    { naziv: "racunovodstvo" },
    { lokacija: "nis" },
    { predavac: "dorde zizic" },
  ])("seminars: %o", async (filter) => {
    const all = { naziv: "", lokacija: "", predavac: "", tipSeminara: [] };
    const result = await searchSeminars({
      ...all,
      ...filter,
      pageIndex: 0,
      pageSize: 10,
    });
    expect(result.totalDocuments).toBe(1);
  });

  it.each([
    { nazivFirme: "dacka" },
    { nazivSeminara: "racunovodstvo" },
    { predavac: "zizic" },
  ])("company/seminar report: %o", async (filter) => {
    const params = FirmaSeminarSearchParamsSchema.parse(filter);
    expect((await searchFirmaSeminars(0, 10, params)).totalDocuments).toBe(1);
  });

  it.each([{ imeFirme: "dacka" }, { nazivSeminara: "racunovodstvo" }])(
    "invoices: %o",
    async (filter) => {
      expect((await searchRacuni(0, 10, filter)).totalDocuments).toBe(1);
    },
  );

  it("special characters are still matched literally", async () => {
    expect((await search({ imeFirme: "d.cka" })).totalDocuments).toBe(0);
  });
});
