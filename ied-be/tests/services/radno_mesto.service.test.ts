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

const protectedRow = {
  status: 409,
  message: "Ovo radno mesto ne može da se menja ni briše",
};
const invalidParent = {
  status: 400,
  message:
    "Nadređeno radno mesto mora postojati i ne sme biti ono samo ili njegovo podređeno",
};
const duplicate = {
  status: 409,
  message: "Radno mesto sa tim nazivom već postoji",
};
const withChildren = {
  status: 409,
  message: "Radno mesto ima podređena; prvo njih premestite ili obrišite",
};
const invalidZamena = {
  status: 400,
  message: "Zamena mora biti drugo postojeće radno mesto",
};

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

      await expect(
        createRadnoMesto({ radno_mesto: "create a", parent: null }),
      ).rejects.toMatchObject(duplicate);
    });

    it("accepts a parent that exists", async () => {
      const { ids } = await seed(["Create Parent"]);

      expect(
        await createRadnoMesto({
          radno_mesto: "Create Child",
          parent: ids[0]!,
        }),
      ).toEqual({
        _id: expect.any(String),
        radno_mesto: "Create Child",
        parent: ids[0],
      });
    });

    it("rejects a parent that does not exist", async () => {
      const { ids } = await seed(["Missing Parent"]);
      const missing = "0".repeat(24);

      await expect(
        createRadnoMesto({ radno_mesto: "Orphan", parent: missing }),
      ).rejects.toMatchObject(invalidParent);
      expect(ids).toHaveLength(1);
    });
  });

  describe("renameRadnoMesto", () => {
    it("renames only the lookup row; records keep the id", async () => {
      const { ids, firma, pretraga } = await seed(["Rename A", "Rename B"]);

      expect(
        await renameRadnoMesto(ids[0]!, {
          radno_mesto: "Rename C",
          parent: null,
        }),
      ).toEqual({ _id: ids[0], radno_mesto: "Rename C", parent: null });
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[1], ids[0]]);
      expect(await radnaMestaOf(pretraga._id)).toEqual(ids);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(
        await renameRadnoMesto(ids[0]!, {
          radno_mesto: "CASE A",
          parent: null,
        }),
      ).toEqual({ _id: ids[0], radno_mesto: "CASE A", parent: null });
    });

    it("rejects a name another radno mesto has", async () => {
      const { ids } = await seed(["Taken A", "Taken B"]);

      await expect(
        renameRadnoMesto(ids[0]!, {
          radno_mesto: "taken b",
          parent: null,
        }),
      ).rejects.toMatchObject(duplicate);
    });

    it("a name-only rename keeps the parent", async () => {
      const { ids } = await seed(["Keep Parent", "Keep Child"]);
      await RadnoMesto.updateOne({ _id: ids[1] }, { parent: ids[0] });

      expect(
        await renameRadnoMesto(ids[1]!, { radno_mesto: "Keep Renamed" }),
      ).toEqual({ _id: ids[1], radno_mesto: "Keep Renamed", parent: ids[0] });
    });

    it("rejects itself or its own descendant as parent", async () => {
      const { ids } = await seed(["Loop A", "Loop B"]);
      await RadnoMesto.updateOne({ _id: ids[1] }, { parent: ids[0] });

      await expect(
        renameRadnoMesto(ids[0]!, {
          radno_mesto: "Loop A",
          parent: ids[0]!,
        }),
      ).rejects.toMatchObject(invalidParent);
      await expect(
        renameRadnoMesto(ids[0]!, {
          radno_mesto: "Loop A",
          parent: ids[1]!,
        }),
      ).rejects.toMatchObject(invalidParent);
    });
  });

  describe("deleteRadnoMesto", () => {
    it("refuses a row that has children", async () => {
      const { ids, firma } = await seed(["Parent A", "Parent B"]);
      await RadnoMesto.updateOne({ _id: ids[1] }, { parent: ids[0] });

      await expect(deleteRadnoMesto(ids[0]!, ids[1])).rejects.toMatchObject(
        withChildren,
      );
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[1], ids[0]]);
    });

    it("moves records to the zamena and deduplicates saved pretrage", async () => {
      const { ids, firma, pretraga } = await seed(["Swap A", "Swap B"]);

      await deleteRadnoMesto(ids[0]!, ids[1]);

      expect(await zaposleniOf(firma._id)).toEqual([ids[1], ids[1], ids[1]]);
      expect(await radnaMestaOf(pretraga._id)).toEqual([ids[1]]);
      expect(await RadnoMesto.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await RadnoMesto.deleteMany({ radno_mesto: RADNO_MESTO_FALLBACK });
      const { ids, firma } = await seed(["Remove A"]);

      await deleteRadnoMesto(ids[0]!);

      const fallback = await fallbackId();
      expect(fallback).toBeDefined();
      expect(await zaposleniOf(firma._id)).toEqual([fallback, fallback]);
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, firma } = await seed(["Self A"]);

      await expect(deleteRadnoMesto(ids[0]!, ids[0])).rejects.toMatchObject(
        invalidZamena,
      );
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[0]]);
    });

    it("rejects itself as zamena when the id comes in upper case", async () => {
      const { ids, firma } = await seed(["Upper A"]);

      await expect(
        deleteRadnoMesto(ids[0]!, ids[0]!.toUpperCase()),
      ).rejects.toMatchObject(invalidZamena);
      expect(await RadnoMesto.exists({ _id: ids[0] })).not.toBeNull();
      expect(await zaposleniOf(firma._id)).toEqual([ids[0], ids[0]]);
    });

    it("protects the fallback from delete and rename", async () => {
      const fallback = await RadnoMesto.findOneAndUpdate(
        { radno_mesto: RADNO_MESTO_FALLBACK },
        {},
        { upsert: true, returnDocument: "after" },
      );
      const id = fallback._id.toString();

      await expect(deleteRadnoMesto(id)).rejects.toMatchObject(protectedRow);
      await expect(
        renameRadnoMesto(id, { radno_mesto: "Nešto", parent: null }),
      ).rejects.toMatchObject(protectedRow);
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
