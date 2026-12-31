import { describe, expect, it } from "vitest";
import {
  Brend,
  RacunZod,
  SaveRacunZod,
  TipRacuna,
} from "../../src/types/racuni.zod";

const racun = (datumUplateAvansa: unknown) => ({
  brend: Brend.IED,
  tipRacuna: TipRacuna.AVANSNI_RACUN,
  tekuciRacun: "160-1-1",
  primalacRacuna: { firma_id: "1", naziv: "Firma" },
  seminar: { seminar_id: "1", naziv: "Seminar", datum: "2026-01-15" },
  calculations: {},
  datumUplateAvansa,
});

describe("datumUplateAvansa with the year 0026", () => {
  const bad = racun("0026-01-15T12:00:00.000Z");

  it("can't be saved", () => {
    expect(SaveRacunZod.safeParse(bad).success).toBe(false);
  });

  it("can still be read, so it doesn't break the invoice list", () => {
    expect(RacunZod.safeParse(bad).success).toBe(true);
  });

  it("stays optional when saving", () => {
    expect(SaveRacunZod.safeParse(racun(null)).success).toBe(true);
    expect(SaveRacunZod.safeParse(racun(undefined)).success).toBe(true);
  });
});
