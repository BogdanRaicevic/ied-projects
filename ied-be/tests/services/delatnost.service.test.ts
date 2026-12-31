import { DELATNOST_FALLBACK } from "ied-shared";
import type { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Delatnost } from "../../src/models/delatnosti.model";
import { Firma } from "../../src/models/firma.model";
import { Pretrage } from "../../src/models/pretrage.model";
import {
  createDelatnost,
  deleteDelatnost,
  getAllDelatnosti,
  renameDelatnost,
} from "../../src/services/delatnost.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

const protectedRow = {
  status: 409,
  message: "Ova delatnost ne može da se menja ni briše",
};
const invalidParent = {
  status: 400,
  message:
    "Nadređena delatnost mora postojati i ne sme biti ona sama ili njena podređena",
};
const duplicate = {
  status: 409,
  message: "Delatnost sa tim nazivom već postoji",
};
const withChildren = {
  status: 409,
  message: "Delatnost ima podređene; prvo njih premestite ili obrišite",
};
const invalidZamena = {
  status: 400,
  message: "Zamena mora biti druga postojeća delatnost",
};

// One firma per name, plus a second firma on the first name.
const seed = async (names: string[]) => {
  const docs = await Delatnost.insertMany(
    names.map((delatnost) => ({ delatnost })),
  );
  const ids = docs.map((d) => d._id.toString());
  const firme = await Firma.insertMany(
    [...ids, ids[0]].map((delatnost, i) => ({
      naziv_firme: `Firma ${names[0]} ${i}`,
      delatnost,
    })),
  );
  const pretraga = await Pretrage.create({
    nazivPretrage: `Pretraga ${names[0]}`,
    delatnosti: ids,
  });
  return { ids, firmaIds: firme.map((f) => f._id), pretraga };
};

const delatnostiFirmiOf = async (firmaIds: Types.ObjectId[]) =>
  (await Firma.find({ _id: { $in: firmaIds } }).sort({ naziv_firme: 1 })).map(
    (f) => f.delatnost?.toString(),
  );

const delatnostiPretrageOf = async (pretragaId: unknown) =>
  (await Pretrage.findById(pretragaId).lean())?.delatnosti.map(String);

const fallbackId = async () =>
  (await Delatnost.findOne({ delatnost: DELATNOST_FALLBACK }))?._id.toString();

describe("delatnost.service", () => {
  describe("getAllDelatnosti", () => {
    beforeAll(async () => {
      await Delatnost.insertMany(staticTestData.delatnosti);
    });

    it("should return all delatnosti sorted by delatnost", async () => {
      const result = await getAllDelatnosti();

      expect(result.map((t) => t.delatnost)).toEqual(
        TEST_DATA_CONFIG.DELATNOSTI.toSorted(),
      );
      expect(result[0]).toEqual({
        _id: expect.any(String),
        delatnost: expect.any(String),
        parent: null,
      });
    });
  });

  describe("createDelatnost", () => {
    it("accepts a parent that exists", async () => {
      const { ids } = await seed(["Child Parent"]);

      expect(
        await createDelatnost({ delatnost: "Child New", parent: ids[0]! }),
      ).toEqual({
        _id: expect.any(String),
        delatnost: "Child New",
        parent: ids[0],
      });
    });

    it("rejects a parent that does not exist", async () => {
      await expect(
        createDelatnost({
          delatnost: "Orphan New",
          parent: "0".repeat(24),
        }),
      ).rejects.toMatchObject(invalidParent);
    });

    it("creates a new delatnost", async () => {
      const result = await createDelatnost({
        delatnost: "Create New",
        parent: null,
      });

      expect(result).toEqual({
        _id: expect.any(String),
        delatnost: "Create New",
        parent: null,
      });
      expect(
        await Delatnost.exists({ delatnost: "Create New", parent: null }),
      ).toBeTruthy();
    });

    it("rejects a name that exists in another case", async () => {
      await seed(["Create A"]);

      await expect(
        createDelatnost({ delatnost: "create a", parent: null }),
      ).rejects.toMatchObject(duplicate);
    });
  });

  describe("renameDelatnost", () => {
    it("renames only the lookup row; records keep the id", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Rename A", "Rename B"]);

      expect(
        await renameDelatnost(ids[0]!, { delatnost: "Rename C", parent: null }),
      ).toEqual({
        _id: ids[0],
        delatnost: "Rename C",
        parent: null,
      });
      expect(await delatnostiFirmiOf(firmaIds)).toEqual([
        ids[0],
        ids[1],
        ids[0],
      ]);
      expect(await delatnostiPretrageOf(pretraga._id)).toEqual(ids);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(
        await renameDelatnost(ids[0]!, { delatnost: "CASE A", parent: null }),
      ).toEqual({
        _id: ids[0],
        delatnost: "CASE A",
        parent: null,
      });
    });

    it("rejects itself or its own descendant as parent", async () => {
      const { ids } = await seed(["Loop A", "Loop B"]);
      await Delatnost.updateOne({ _id: ids[1] }, { parent: ids[0] });

      await expect(
        renameDelatnost(ids[0]!, {
          delatnost: "Loop A",
          parent: ids[0]!,
        }),
      ).rejects.toMatchObject(invalidParent);
      await expect(
        renameDelatnost(ids[0]!, {
          delatnost: "Loop A",
          parent: ids[1]!,
        }),
      ).rejects.toMatchObject(invalidParent);
    });

    it("rejects a name another delatnost has", async () => {
      const { ids } = await seed(["Taken A", "Taken B"]);

      await expect(
        renameDelatnost(ids[0]!, { delatnost: "taken b", parent: null }),
      ).rejects.toMatchObject(duplicate);
    });
  });

  describe("deleteDelatnost", () => {
    it("refuses a row that has children", async () => {
      const { ids, firmaIds } = await seed(["Parent A", "Parent B"]);
      await Delatnost.updateOne({ _id: ids[1] }, { parent: ids[0] });

      await expect(deleteDelatnost(ids[0]!, ids[1])).rejects.toMatchObject(
        withChildren,
      );
      expect(await delatnostiFirmiOf(firmaIds)).toEqual([
        ids[0],
        ids[1],
        ids[0],
      ]);
    });

    it("moves records to the zamena and deduplicates saved pretrage", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Swap A", "Swap B"]);

      await deleteDelatnost(ids[0]!, ids[1]);

      expect(await delatnostiFirmiOf(firmaIds)).toEqual([
        ids[1],
        ids[1],
        ids[1],
      ]);
      expect(await delatnostiPretrageOf(pretraga._id)).toEqual([ids[1]]);
      expect(await Delatnost.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await Delatnost.deleteMany({ delatnost: DELATNOST_FALLBACK });
      const { ids, firmaIds, pretraga } = await seed(["Remove A"]);

      await deleteDelatnost(ids[0]!);

      const fallback = await fallbackId();
      expect(fallback).toBeDefined();
      expect(await delatnostiFirmiOf(firmaIds)).toEqual([fallback, fallback]);
      expect(await delatnostiPretrageOf(pretraga._id)).toEqual([fallback]);
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, firmaIds } = await seed(["Self A"]);

      await expect(deleteDelatnost(ids[0]!, ids[0])).rejects.toMatchObject(
        invalidZamena,
      );
      expect(await delatnostiFirmiOf(firmaIds)).toEqual([ids[0], ids[0]]);
    });

    it("rejects itself as zamena when the id comes in upper case", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Upper A"]);

      await expect(
        deleteDelatnost(ids[0]!, ids[0]!.toUpperCase()),
      ).rejects.toMatchObject(invalidZamena);
      expect(await delatnostiFirmiOf(firmaIds)).toEqual([ids[0], ids[0]]);
      expect(await delatnostiPretrageOf(pretraga._id)).toEqual(ids);
    });

    it("protects the fallback from delete and rename", async () => {
      const fallback = await Delatnost.findOneAndUpdate(
        { delatnost: DELATNOST_FALLBACK },
        {},
        { upsert: true, returnDocument: "after" },
      );
      const id = fallback._id.toString();

      await expect(deleteDelatnost(id)).rejects.toMatchObject(protectedRow);
      await expect(
        renameDelatnost(id, { delatnost: "Nešto", parent: null }),
      ).rejects.toMatchObject(protectedRow);
    });
  });
});
