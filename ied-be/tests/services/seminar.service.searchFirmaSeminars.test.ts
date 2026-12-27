import { FirmaSeminarSearchParamsSchema } from "ied-shared";
import { Types } from "mongoose";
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

  it("filters by radno mesto: firme that employ someone with it", async () => {
    const DIREKTOR = new Types.ObjectId();
    const PRAVNIK = new Types.ObjectId();
    const [alfa, beta] = await Firma.create([
      {
        naziv_firme: "Alfa",
        zaposleni: [{ ime: "Ana", radno_mesto: DIREKTOR }],
      },
      {
        naziv_firme: "Beta",
        zaposleni: [{ ime: "Bora", radno_mesto: PRAVNIK }],
      },
    ]);
    await Seminar.create({
      naziv: "Radna mesta",
      prijave: [alfa, beta].map((firma) => ({
        firma_id: firma?._id,
        firma_naziv: firma?.naziv_firme,
        zaposleni_id: firma?.zaposleni[0]?._id,
        prisustvo: "online",
      })),
    });
    const nazivi = async (radnaMesta: Types.ObjectId[]) =>
      (
        await searchFirmaSeminars(
          0,
          100,
          FirmaSeminarSearchParamsSchema.parse({
            nazivSeminara: "Radna mesta",
            radnaMesta: radnaMesta.map(String),
          }),
        )
      ).firmas.map((f) => f.naziv);

    expect(await nazivi([DIREKTOR])).toEqual(["Alfa"]);
    expect(await nazivi([DIREKTOR, PRAVNIK])).toEqual(["Alfa", "Beta"]);
    expect(await nazivi([])).toEqual(["Alfa", "Beta"]);
  });

  it("sorts by učesnici, then by name, and pages through only the firme with a prijava", async () => {
    const [vera, ana, maja] = await Firma.create([
      { naziv_firme: "Vera" },
      { naziv_firme: "Ana" },
      { naziv_firme: "Maja" },
      { naziv_firme: "Bez prijave" },
    ]);
    const obrisana = { _id: new Types.ObjectId(), naziv_firme: "Obrisana" };
    await Seminar.create({
      naziv: "Redosled",
      prijave: [vera, ana, maja, maja, obrisana].map((firma) => ({
        firma_id: firma?._id,
        firma_naziv: firma?.naziv_firme,
        zaposleni_id: new Types.ObjectId(),
        prisustvo: "online",
      })),
    });
    const page = async (pageIndex: number) => {
      const { firmas, ...totals } = await searchFirmaSeminars(
        pageIndex,
        2,
        FirmaSeminarSearchParamsSchema.parse({ nazivSeminara: "Redosled" }),
      );
      return { nazivi: firmas.map((f) => f.naziv), ...totals };
    };

    const totals = { totalDocuments: 3, totalPages: 2 };
    expect(await page(0)).toEqual({ nazivi: ["Maja", "Ana"], ...totals });
    expect(await page(1)).toEqual({ nazivi: ["Vera"], ...totals });
  });

  it("always lists a firma's seminari from the same day in the same order", async () => {
    const firma = await Firma.create({ naziv_firme: "Isti dan" });
    const ids = Array.from({ length: 6 }, () => new Types.ObjectId());
    await Seminar.insertMany(
      ids.toReversed().map((_id) => ({
        _id,
        naziv: "Isti dan",
        datumi: [new Date("2026-05-05")],
        prijave: [
          {
            firma_id: firma._id,
            firma_naziv: firma.naziv_firme,
            zaposleni_id: new Types.ObjectId(),
            prisustvo: "online",
          },
        ],
      })),
    );

    const { firmas } = await searchFirmaSeminars(
      0,
      10,
      FirmaSeminarSearchParamsSchema.parse({ nazivSeminara: "Isti dan" }),
    );
    expect(firmas[0]?.seminars.map((s) => String(s.seminar_id))).toEqual(
      ids.map(String),
    );
  });
});
