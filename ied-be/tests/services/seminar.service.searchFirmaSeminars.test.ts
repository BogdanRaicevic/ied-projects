import { beforeAll, describe, expect, it } from "vitest";
import { Delatnost } from "../../src/models/delatnosti.model";
import { Firma } from "../../src/models/firma.model";
import { Mesto } from "../../src/models/mesto.model";
import { Seminar } from "../../src/models/seminar.model";
import { TipFirme } from "../../src/models/tip_firme.model";
import { searchFirmaSeminars } from "../../src/services/seminar.service";
import staticTestData from "../fixtures/staticTestData.json";

const itId = staticTestData.delatnosti.find((d) => d.delatnost === "IT")!._id;

const dooId = staticTestData.tipoviFirme.find(
  (t) => t.tip_firme === "DOO",
)!._id;

describe("seminar.service searchFirmaSeminars", () => {
  beforeAll(async () => {
    await Mesto.insertMany(staticTestData.mesta);
    await TipFirme.insertMany(staticTestData.tipoviFirme);
    await Delatnost.insertMany(staticTestData.delatnosti);
    await Firma.insertMany(staticTestData.firme);
    await Seminar.insertMany(staticTestData.seminari);
  });

  it("filters by tip firme id and shows its name", async () => {
    const { firmas } = await searchFirmaSeminars(0, 100, {
      nazivFirme: "",
      nazivSeminara: "",
      tipFirme: [dooId],
      delatnost: [],
      radnaMesta: [],
      velicineFirme: [],
      predavac: "",
      tipSeminara: [],
    });

    expect(firmas.length).toBeGreaterThan(0);
    expect(new Set(firmas.map((f) => f.tipFirme))).toEqual(new Set(["DOO"]));
  });

  it("filters by delatnost id and shows its name", async () => {
    const { firmas } = await searchFirmaSeminars(0, 100, {
      nazivFirme: "",
      nazivSeminara: "",
      tipFirme: [],
      delatnost: [itId],
      radnaMesta: [],
      velicineFirme: [],
      predavac: "",
      tipSeminara: [],
    });

    expect(firmas.length).toBeGreaterThan(0);
    expect(new Set(firmas.map((f) => f.delatnost))).toEqual(new Set(["IT"]));
  });
});
