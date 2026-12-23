import type { ParametriPretrage } from "ied-shared";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import {
  exportSearchedFirmaData,
  exportSearchedZaposleniData,
  search,
} from "../../src/services/firma.service";

const osoba = (ime: string, prezime: string) => ({
  ime,
  prezime,
  e_mail: "osoba@example.com",
});

describe("firma.service search by zaposleni name", () => {
  beforeAll(() =>
    Firma.create([
      {
        naziv_firme: "Alfa",
        zaposleni: [osoba("Marko", "Petrović"), osoba("Jovana", "Jović")],
      },
      {
        naziv_firme: "Beta",
        zaposleni: [osoba("MARKO", "PETROVIĆ"), osoba("Marko", "Ilić")],
      },
      {
        naziv_firme: "Gama",
        zaposleni: [
          osoba("Ana Marija", "Cvetić"),
          osoba("Vesna", "Dujić Erić"),
          osoba("Željka", "Đurić-Šašić"),
          osoba("Milica", "Petrovic"),
        ],
      },
    ]),
  );

  const firme = async (imePrezime: string) =>
    (await search({ imePrezime })).firmas.map((f) => f.naziv_firme);
  const zaposleni = async (params: ParametriPretrage) =>
    (await exportSearchedZaposleniData(params)).map((z) => z.imePrezime).sort();

  it("search and firma export return the firme, zaposleni export only the people", async () => {
    const imePrezime = "Marko Petrović";
    expect(await firme(imePrezime)).toEqual(["Alfa", "Beta"]);
    expect(
      (await exportSearchedFirmaData({ imePrezime }))
        .map((f) => f.naziv_firme)
        .sort(),
    ).toEqual(["Alfa", "Beta"]);
    expect(await zaposleni({ imePrezime })).toEqual([
      "MARKO PETROVIĆ",
      "Marko Petrović",
    ]);
  });

  it("plain c, z, s and d also find č, ć, ž, š and đ", async () => {
    expect(await zaposleni({ imePrezime: "marko petrovic" })).toEqual([
      "MARKO PETROVIĆ",
      "Marko Petrović",
    ]);
    expect(await zaposleni({ imePrezime: "Zeljka Duric-Sasic" })).toEqual([
      "Željka Đurić-Šašić",
    ]);
  });

  it("a typed ć also finds plain c", async () => {
    expect(await zaposleni({ imePrezime: "Milica Petrović" })).toEqual([
      "Milica Petrovic",
    ]);
  });

  it("every typed word counts, in any order", async () => {
    expect(await zaposleni({ imePrezime: "Ana Marija Cvetić" })).toEqual([
      "Ana Marija Cvetić",
    ]);
    expect(await zaposleni({ imePrezime: "Petrović Marko" })).toHaveLength(2);
    expect(await zaposleni({ imePrezime: "Marko Petrović Jovana" })).toEqual(
      [],
    );
  });

  it("finds either part of a double name", async () => {
    expect(await zaposleni({ imePrezime: "Vesna Erić" })).toEqual([
      "Vesna Dujić Erić",
    ]);
    expect(await zaposleni({ imePrezime: "Šašić" })).toEqual([
      "Željka Đurić-Šašić",
    ]);
  });

  it("matches only from the start of a word", async () => {
    expect(await firme("rko")).toEqual([]);
  });

  it("applies the name filter together with a mailing status filter", async () => {
    expect(
      (
        await search({
          imePrezime: "marko petrovic",
          zaposleniMailingStatus: ["SUBSCRIBED"],
        })
      ).totalDocuments,
    ).toBe(2);
    expect(
      (
        await search({
          imePrezime: "marko petrovic",
          zaposleniMailingStatus: ["HARD_BOUNCE"],
        })
      ).totalDocuments,
    ).toBe(0);
  });
});

describe("firma.service search paging", () => {
  it("shows every firma once when they share a name", async () => {
    await Firma.create(
      Array.from({ length: 60 }, () => ({ naziv_firme: "Isto ime" })),
    );
    const ids: string[] = [];
    for (let page = 0; page < 6; page++) {
      const { firmas } = await search({ imeFirme: "Isto ime" }, page, 10);
      ids.push(...firmas.map((f) => String(f._id)));
    }

    expect(new Set(ids).size).toBe(60);
  });
});
