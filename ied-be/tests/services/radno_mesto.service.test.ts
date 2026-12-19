import { RADNO_MESTO_FALLBACK } from "ied-shared";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Pretrage } from "../../src/models/pretrage.model";
import { RadnoMesto } from "../../src/models/radno_mesto.model";
import {
  createRadnoMesto,
  deleteRadnoMesto,
  getAllRadnaMestaNames,
  renameRadnoMesto,
} from "../../src/services/radno_mesto.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

const seed = async (names: string[]) => {
  const docs = await RadnoMesto.insertMany(
    names.map((radno_mesto) => ({ radno_mesto })),
  );
  const firma = await Firma.create({
    naziv_firme: `Firma ${names[0]}`,
    zaposleni: [...names, names[0]].map((radno_mesto) => ({ radno_mesto })),
  });
  const pretraga = await Pretrage.create({
    nazivPretrage: `Pretraga ${names[0]}`,
    radnaMesta: names,
  });
  return { ids: docs.map((d) => d._id.toString()), firma, pretraga };
};

const zaposleniOf = async (firmaId: unknown) =>
  (await Firma.findById(firmaId).lean())?.zaposleni.map((z) => z.radno_mesto);

const radnaMestaOf = async (pretragaId: unknown) =>
  (await Pretrage.findById(pretragaId).lean())?.radnaMesta;

describe("radna_mesta.service", () => {
  describe("getAllRadnaMesta", () => {
    beforeAll(async () => {
      await RadnoMesto.insertMany(staticTestData.radnaMesta);
    });

    it("should return all radna_mesta sorted by radno_mesto", async () => {
      const result = await getAllRadnaMestaNames();

      expect(result).toEqual(TEST_DATA_CONFIG.RADNA_MESTA.toSorted());
    });
  });

  describe("createRadnoMesto", () => {
    it("rejects a name that exists in another case", async () => {
      await seed(["Create A"]);

      expect(await createRadnoMesto({ radno_mesto: "create a" })).toBe(
        "duplicate",
      );
    });
  });

  describe("renameRadnoMesto", () => {
    it("renames the value in zaposleni and saved pretrage", async () => {
      const { ids, firma, pretraga } = await seed(["Rename A", "Rename B"]);

      await renameRadnoMesto(ids[0]!, { radno_mesto: "Rename C" });

      expect(await zaposleniOf(firma._id)).toEqual([
        "Rename C",
        "Rename B",
        "Rename C",
      ]);
      expect(await radnaMestaOf(pretraga._id)).toEqual([
        "Rename B",
        "Rename C",
      ]);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(
        await renameRadnoMesto(ids[0]!, { radno_mesto: "CASE A" }),
      ).toEqual({ _id: ids[0], radno_mesto: "CASE A" });
    });

    it("keeps saved pretrage when saved with an unchanged name", async () => {
      const { ids, pretraga } = await seed(["Same A"]);

      expect(
        await renameRadnoMesto(ids[0]!, { radno_mesto: "Same A" }),
      ).toEqual({ _id: ids[0], radno_mesto: "Same A" });
      expect(await radnaMestaOf(pretraga._id)).toEqual(["Same A"]);
    });

    it("rejects a name another radno mesto has", async () => {
      const { ids } = await seed(["Taken A", "Taken B"]);

      expect(await renameRadnoMesto(ids[0]!, { radno_mesto: "taken b" })).toBe(
        "duplicate",
      );
    });
  });

  describe("deleteRadnoMesto", () => {
    it("moves records to the zamena and deduplicates saved pretrage", async () => {
      const { ids, firma, pretraga } = await seed(["Swap A", "Swap B"]);

      expect(await deleteRadnoMesto(ids[0]!, ids[1])).toBe("deleted");

      expect(await zaposleniOf(firma._id)).toEqual([
        "Swap B",
        "Swap B",
        "Swap B",
      ]);
      expect(await radnaMestaOf(pretraga._id)).toEqual(["Swap B"]);
      expect(await RadnoMesto.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await RadnoMesto.deleteMany({ radno_mesto: RADNO_MESTO_FALLBACK });
      const { ids, firma } = await seed(["Remove A"]);

      expect(await deleteRadnoMesto(ids[0]!)).toBe("deleted");

      expect(await zaposleniOf(firma._id)).toEqual([
        RADNO_MESTO_FALLBACK,
        RADNO_MESTO_FALLBACK,
      ]);
      expect(
        await RadnoMesto.exists({ radno_mesto: RADNO_MESTO_FALLBACK }),
      ).not.toBeNull();
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, firma } = await seed(["Self A"]);

      expect(await deleteRadnoMesto(ids[0]!, ids[0])).toBe("invalid_zamena");
      expect(await zaposleniOf(firma._id)).toEqual(["Self A", "Self A"]);
    });

    it("protects the fallback from delete and rename", async () => {
      const fallback = await RadnoMesto.findOneAndUpdate(
        { radno_mesto: RADNO_MESTO_FALLBACK },
        {},
        { upsert: true, returnDocument: "after" },
      );
      const id = fallback._id.toString();

      expect(await deleteRadnoMesto(id)).toBe("protected");
      expect(await renameRadnoMesto(id, { radno_mesto: "Nešto" })).toBe(
        "protected",
      );
    });
  });
});
