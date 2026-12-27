import type { PrijavaZodType } from "ied-shared";
import { describe, expect, it } from "vitest";
import { ucesniciPoFirmi } from "../../src/utils/zarada";

const prijava = (
  firma: string,
  prisustvo: PrijavaZodType["prisustvo"],
  noShow = false,
) =>
  ({
    firma_id: firma,
    firma_naziv: firma,
    prisustvo,
    noShow,
  }) as PrijavaZodType;

describe("ucesniciPoFirmi", () => {
  it("counts who came per firma, the highest zarada first", () => {
    const cene = { onlineCena: 100, offlineCena: 300 };
    const firme = ucesniciPoFirmi({
      ...cene,
      prijave: [
        prijava("Alfa", "online"),
        prijava("Alfa", "online"),
        prijava("Alfa", "offline", true),
        prijava("Beta", "online"),
        prijava("Beta", "offline"),
        prijava("Nije došla", "online", true),
      ],
    });

    expect(firme).toEqual([
      { naziv: "Beta", ...cene, onlineUcesnici: 1, offlineUcesnici: 1 },
      { naziv: "Alfa", ...cene, onlineUcesnici: 2, offlineUcesnici: 0 },
    ]);
  });
});
