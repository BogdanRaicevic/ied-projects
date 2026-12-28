import { Brend, type PrijavaZodType } from "ied-shared";
import { describe, expect, it } from "vitest";
import { buildSingleSertifikat } from "../../src/utils/certificate";

const prijava = {
  zaposleni_ime: "Petar",
  zaposleni_prezime: "Petrović",
  firma_naziv: "Firma DOO",
} as PrijavaZodType;

const build = (seminarDates: Date[]) =>
  buildSingleSertifikat(prijava, {
    brojSertifikata: 1,
    seminarDates,
    seminarName: "Seminar",
    brend: Brend.IED,
  }).sertifikat;

// Months are 0-based: new Date(2026, 11, 3) is 3 December 2026.
describe("certificate datumi_seminara", () => {
  it.each([
    ["one day", [new Date(2026, 11, 3)], "3. decembra 2026."],
    [
      "two days, same month",
      [new Date(2026, 11, 1), new Date(2026, 11, 2)],
      "1. i 2. decembra 2026.",
    ],
    [
      "three days, same month (no period before a comma)",
      [new Date(2026, 11, 1), new Date(2026, 11, 2), new Date(2026, 11, 3)],
      "1, 2. i 3. decembra 2026.",
    ],
    [
      "different months, same year",
      [new Date(2026, 0, 31), new Date(2026, 1, 1)],
      "31. januara i 1. februara 2026.",
    ],
    [
      "different years",
      [new Date(2026, 11, 31), new Date(2027, 0, 1)],
      "31. decembra 2026. i 1. januara 2027.",
    ],
    [
      "unsorted input",
      [new Date(2026, 11, 3), new Date(2026, 11, 1), new Date(2026, 11, 2)],
      "1, 2. i 3. decembra 2026.",
    ],
  ])("%s", (_, dates, expected) => {
    expect(build(dates)?.datumi_seminara).toBe(expected);
  });

  it("uses the genitive for every month", () => {
    const months = Array.from(
      { length: 12 },
      (_, m) => build([new Date(2026, m, 1)])?.datumi_seminara,
    );
    expect(months).toEqual([
      "1. januara 2026.",
      "1. februara 2026.",
      "1. marta 2026.",
      "1. aprila 2026.",
      "1. maja 2026.",
      "1. juna 2026.",
      "1. jula 2026.",
      "1. avgusta 2026.",
      "1. septembra 2026.",
      "1. oktobra 2026.",
      "1. novembra 2026.",
      "1. decembra 2026.",
    ]);
  });

  it("keeps godina_seminara without a period (used in the certificate number)", () => {
    expect(build([new Date(2026, 11, 3)])?.godina_seminara).toBe("2026");
  });
});
