import { IzdavacRacuna, type RacunType, TipRacuna } from "ied-shared";
import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { RacunBaseModel } from "../../src/models/racun.model";
import { saveRacun, searchRacuni } from "../../src/services/racuni.service";

const stavke = {
  onlineUkupnaNaknada: 2400,
  offlineUkupnaNaknada: 2400,
  onlinePoreskaOsnovica: 2000,
  offlinePoreskaOsnovica: 2000,
  popustOnline: 0,
  popustOffline: 0,
  pdvOnline: 400,
  pdvOffline: 400,
  avansBezPdv: 500,
  avansPdv: 100,
  avans: 600,
  placeno: 300,
};

const racun = (
  tipRacuna: TipRacuna,
  izdavacRacuna: IzdavacRacuna,
  ukupno: { ukupnaNaknada: number; ukupanPdv: number },
): RacunType => ({
  izdavacRacuna,
  tipRacuna,
  tekuciRacun: "160-0000000000001-00",
  primalacRacuna: { firma_id: new Types.ObjectId().toString(), naziv: "Alfa" },
  seminar: {
    seminar_id: new Types.ObjectId().toString(),
    naziv: "Excel",
    datum: new Date("2026-03-05"),
    onlineCena: 1000,
    brojUcesnikaOnline: 2,
    offlineCena: 2000,
    brojUcesnikaOffline: 1,
  },
  calculations: { ...stavke, ...ukupno },
  rokZaUplatu: 8,
  stopaPdv: 20,
  linkedPozivNaBroj: "26010001",
});

const broj = (pozivNaBroj: string) => Number(pozivNaBroj.slice(-4));

describe("racuni.service (v1)", () => {
  beforeAll(() => RacunBaseModel.init());

  describe("saveRacun totals", () => {
    it.each([
      [TipRacuna.PREDRACUN, 4800, 800],
      [TipRacuna.RACUN, 4500, 800],
      [TipRacuna.AVANSNI_RACUN, 4800, 100],
      [TipRacuna.KONACNI_RACUN, 4200, 700],
    ])(
      "%s is saved with ukupnaNaknada %d and ukupanPdv %d",
      async (tip, ukupnaNaknada, ukupanPdv) => {
        await expect(
          saveRacun(
            racun(tip, IzdavacRacuna.IED, { ukupnaNaknada, ukupanPdv }),
          ),
        ).resolves.toBeDefined();
      },
    );

    it("rejects a racun that subtracts the avans instead of what was paid", async () => {
      await expect(
        saveRacun(
          racun(TipRacuna.RACUN, IzdavacRacuna.IED, {
            ukupnaNaknada: 4200,
            ukupanPdv: 800,
          }),
        ),
      ).rejects.toThrow("Calculation mismatch");
    });
  });

  describe("poziv na broj", () => {
    it("numbers racuni of one izdavac and type consecutively", async () => {
      const ukupno = { ukupnaNaknada: 4500, ukupanPdv: 800 };
      const prvi = await saveRacun(
        racun(TipRacuna.RACUN, IzdavacRacuna.PERMANENT, ukupno),
      );
      const drugi = await saveRacun(
        racun(TipRacuna.RACUN, IzdavacRacuna.PERMANENT, ukupno),
      );

      expect(broj(drugi.pozivNaBroj)).toBe(broj(prvi.pozivNaBroj) + 1);
    });

    it("a predracun and a racun of one izdavac can share a poziv na broj", async () => {
      const predracun = await saveRacun(
        racun(TipRacuna.PREDRACUN, IzdavacRacuna.BS, {
          ukupnaNaknada: 4800,
          ukupanPdv: 800,
        }),
      );
      const racunBs = await saveRacun(
        racun(TipRacuna.RACUN, IzdavacRacuna.BS, {
          ukupnaNaknada: 4500,
          ukupanPdv: 800,
        }),
      );

      expect(racunBs.pozivNaBroj).toBe(predracun.pozivNaBroj);
    });
  });

  describe("searchRacuni", () => {
    it("datumOd filters on the creation date and lists the newest first", async () => {
      const kreiran = (pozivNaBroj: string, datum: string) => ({
        izdavacRacuna: IzdavacRacuna.IED,
        tipRacuna: TipRacuna.RACUN,
        tekuciRacun: "1",
        primalacRacuna: { naziv: "Datum test" },
        seminar: { naziv: "S", datum: new Date(datum) },
        pozivNaBroj,
        created_at: new Date(datum),
      });
      await RacunBaseModel.collection.insertMany([
        kreiran("20010001", "2020-01-15"),
        kreiran("20020001", "2020-02-15"),
        kreiran("20030001", "2020-03-15"),
      ]);

      const { racuni } = await searchRacuni(0, 50, {
        imeFirme: "Datum test",
        datumOd: new Date("2020-02-01"),
      });

      expect(racuni.map((r) => r.pozivNaBroj)).toEqual([
        "20030001",
        "20020001",
      ]);
    });
  });
});
