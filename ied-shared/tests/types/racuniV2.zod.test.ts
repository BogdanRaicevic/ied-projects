import { describe, expect, it } from "vitest";
import { IzdavacRacuna, TipRacuna } from "../../src/types/racuni.zod";
import {
  RacunV2Zod,
  StavkaProizvodV2Zod,
  StavkaUslugaV2Zod,
} from "../../src/types/racuniV2.zod";

const usluga = {
  tipStavke: "usluga",
  naziv: "Seminar",
  datum: "2026-01-15T00:00:00.000Z",
  onlineKolicina: 2,
  onlineCena: 1500.5,
  popust: 10,
  stopaPdv: 20,
};

const proizvod = {
  tipStavke: "proizvod",
  naziv: "Knjiga",
  kolicina: 3,
  cena: 990,
  stopaPdv: 20,
};

describe("racuniV2 stavke number fields", () => {
  it("parses valid numbers", () => {
    expect(StavkaUslugaV2Zod.parse(usluga).onlineCena).toBe(1500.5);
    expect(StavkaProizvodV2Zod.parse(proizvod).kolicina).toBe(3);
  });

  // An emptied NumberField puts null in the form; it must not become 0.
  it.each(["onlineCena", "onlineKolicina", "popust", "stopaPdv"])(
    "rejects empty (null) usluga.%s instead of coercing to 0",
    (key) => {
      expect(
        StavkaUslugaV2Zod.safeParse({ ...usluga, [key]: null }).success,
      ).toBe(false);
    },
  );

  it("requires stopaPdv instead of defaulting it", () => {
    expect(
      StavkaUslugaV2Zod.safeParse({ ...usluga, stopaPdv: undefined }).success,
    ).toBe(false);
  });

  it.each(["cena", "kolicina"])("rejects empty (null) proizvod.%s", (key) => {
    expect(
      StavkaProizvodV2Zod.safeParse({ ...proizvod, [key]: null }).success,
    ).toBe(false);
  });

  it("rejects fractional quantities", () => {
    const result = StavkaUslugaV2Zod.safeParse({
      ...usluga,
      onlineKolicina: 2.5,
    });
    expect(result.error?.issues[0]?.message).toBe("Mora biti ceo broj");
    expect(
      StavkaProizvodV2Zod.safeParse({ ...proizvod, kolicina: 1.5 }).success,
    ).toBe(false);
  });
});

describe("RacunV2Zod required fields", () => {
  const racun = {
    izdavacRacuna: IzdavacRacuna.IED,
    tekuciRacun: "160-0000000000001-00",
    pozivNaBroj: "26030001",
    defaultStopaPdv: 20,
    primalacRacuna: {
      tipPrimaoca: "firma",
      naziv: "Alfa",
      pib: "100000001",
      maticniBroj: "20000002",
    },
    stavke: [usluga],
  };
  const poruke = (data: object) =>
    RacunV2Zod.safeParse(data).error?.issues.map((i) => i.message);

  it("rejects an emptied rokZaUplatu instead of coercing it to 0", () => {
    expect(
      poruke({ ...racun, tipRacuna: TipRacuna.PREDRACUN, rokZaUplatu: null }),
    ).toEqual(["Rok za uplatu je obavezan"]);
  });

  it("rejects an avansni without datumUplateAvansa", () => {
    expect(
      poruke({
        ...racun,
        tipRacuna: TipRacuna.AVANSNI_RACUN,
        datumUplateAvansa: null,
      }),
    ).toEqual(["Datum uplate avansa je obavezan"]);
  });
});
