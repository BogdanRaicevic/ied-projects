import { MAILING_STATUS, RADNO_MESTO_FALLBACK } from "ied-shared";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Pretrage } from "../../src/models/pretrage.model";
import { RadnoMesto } from "../../src/models/radno_mesto.model";
import {
  createZaposleni,
  updateZaposleni,
} from "../../src/services/firma.service";
import {
  createRadnoMesto,
  deleteRadnoMesto,
  getAllRadnaMesta,
  renameRadnoMesto,
} from "../../src/services/radno_mesto.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

const seed = async (names: string[]) => {
  const docs = await RadnoMesto.insertMany(
    names.map((radno_mesto) => ({ radno_mesto })),
  );
  const ids = docs.map((d) => d._id.toString());
  const firma = await Firma.create({
    naziv_firme: `Firma ${names[0]}`,
    zaposleni: [...ids, ids[0]].map((radno_mesto) => ({ radno_mesto })),
  });
  const pretraga = await Pretrage.create({
    nazivPretrage: `Pretraga ${names[0]}`,
    radnaMesta: ids,
  });
  return { ids, firma, pretraga };
};

const zaposleniOf = async (firmaId: unknown) =>
  (await Firma.findById(firmaId).lean())?.zaposleni.map((z) =>
    z.radno_mesto?.toString(),
  );

const radnaMestaOf = async (pretragaId: unknown) =>
  (await Pretrage.findById(pretragaId).lean())?.radnaMesta.map(String);

const fallbackId = async () =>
  (
    await RadnoMesto.findOne({ radno_mesto: RADNO_MESTO_FALLBACK })
  )?._id.toString();

describe("radna_mesta.service", () => {
  describe("getAllRadnaMesta", () => {
    beforeAll(async () => {
      await RadnoMesto.insertMany(staticTestData.radnaMesta);
    });

    it("should return all radna_mesta sorted by radno_mesto", async () => {
      const result = (await getAllRadnaMesta()).map((r) => r.radno_mesto);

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
    it("renames only the lookup row; records keep the id", async () => {
      const { ids, firma, pretraga } = await seed(["Rename A", "Rename B"]);

      expect(
        await renameRadnoMesto(ids[0]!, { radno_mesto: "Rename C" }),
      ).toEqual({ _id: ids[0], radno_mesto: "Rename C" });
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[1], ids[0]]);
      expect(await radnaMestaOf(pretraga._id)).toEqual(ids);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(
        await renameRadnoMesto(ids[0]!, { radno_mesto: "CASE A" }),
      ).toEqual({ _id: ids[0], radno_mesto: "CASE A" });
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

      expect(await zaposleniOf(firma._id)).toEqual([ids[1], ids[1], ids[1]]);
      expect(await radnaMestaOf(pretraga._id)).toEqual([ids[1]]);
      expect(await RadnoMesto.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await RadnoMesto.deleteMany({ radno_mesto: RADNO_MESTO_FALLBACK });
      const { ids, firma } = await seed(["Remove A"]);

      expect(await deleteRadnoMesto(ids[0]!)).toBe("deleted");

      const fallback = await fallbackId();
      expect(fallback).toBeDefined();
      expect(await zaposleniOf(firma._id)).toEqual([fallback, fallback]);
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, firma } = await seed(["Self A"]);

      expect(await deleteRadnoMesto(ids[0]!, ids[0])).toBe("invalid_zamena");
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[0]]);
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

  describe("zaposleni writes after a delete", () => {
    it("store the fallback instead of a deleted radno mesto id", async () => {
      const { ids, firma } = await seed(["Stale A", "Stale B"]);
      await deleteRadnoMesto(ids[0]!, ids[1]);
      const firmaId = firma._id.toString();
      const zaposleniId = firma.zaposleni[1]!._id!.toString();

      await updateZaposleni(firmaId, zaposleniId, { radno_mesto: ids[0] });
      await createZaposleni(firmaId, {
        ime: "Novi",
        radno_mesto: ids[0],
        mailing_status: MAILING_STATUS.SUBSCRIBED,
      });

      const fallback = await fallbackId();
      expect(await zaposleniOf(firma._id)).toEqual([
        ids[1],
        fallback,
        ids[1],
        fallback,
      ]);
    });
  });
});
