import { TIP_FIRME_FALLBACK } from "ied-shared";
import type { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Pretrage } from "../../src/models/pretrage.model";
import { TipFirme } from "../../src/models/tip_firme.model";
import {
  createTipFirme,
  deleteTipFirme,
  getAllTipoviFirme,
  renameTipFirme,
} from "../../src/services/tip_firme.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

const protectedRow = {
  status: 409,
  message: "Ovaj tip firme ne može da se menja ni briše",
};
const duplicate = {
  status: 409,
  message: "Tip firme sa tim nazivom već postoji",
};
const invalidZamena = {
  status: 400,
  message: "Zamena mora biti drugi postojeći tip firme",
};

// One firma per name, plus a second firma on the first name.
const seed = async (names: string[]) => {
  const docs = await TipFirme.insertMany(
    names.map((tip_firme) => ({ tip_firme })),
  );
  const ids = docs.map((d) => d._id.toString());
  const firme = await Firma.insertMany(
    [...ids, ids[0]].map((tip_firme, i) => ({
      naziv_firme: `Firma ${names[0]} ${i}`,
      tip_firme,
    })),
  );
  const pretraga = await Pretrage.create({
    nazivPretrage: `Pretraga ${names[0]}`,
    tipoviFirme: ids,
  });
  return { ids, firmaIds: firme.map((f) => f._id), pretraga };
};

const tipoviOf = async (firmaIds: Types.ObjectId[]) =>
  (await Firma.find({ _id: { $in: firmaIds } }).sort({ naziv_firme: 1 })).map(
    (f) => f.tip_firme?.toString(),
  );

const tipoviFirmeOf = async (pretragaId: unknown) =>
  (await Pretrage.findById(pretragaId).lean())?.tipoviFirme.map(String);

const fallbackId = async () =>
  (await TipFirme.findOne({ tip_firme: TIP_FIRME_FALLBACK }))?._id.toString();

describe("tip_firme.service", () => {
  describe("getAllTipoviFirme", () => {
    beforeAll(async () => {
      await TipFirme.insertMany(staticTestData.tipoviFirme);
    });

    it("should return all tipovi_firme sorted by tip_firme", async () => {
      const result = await getAllTipoviFirme();

      expect(result.map((t) => t.tip_firme)).toEqual(
        TEST_DATA_CONFIG.TIP_FIRME.toSorted(),
      );
      expect(result[0]).toEqual({
        _id: expect.any(String),
        tip_firme: expect.any(String),
      });
    });
  });

  describe("createTipFirme", () => {
    it("rejects a name that exists in another case", async () => {
      await seed(["Create A"]);

      await expect(
        createTipFirme({ tip_firme: "create a" }),
      ).rejects.toMatchObject(duplicate);
    });
  });

  describe("renameTipFirme", () => {
    it("renames only the lookup row; records keep the id", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Rename A", "Rename B"]);

      expect(await renameTipFirme(ids[0]!, { tip_firme: "Rename C" })).toEqual({
        _id: ids[0],
        tip_firme: "Rename C",
      });
      expect(await tipoviOf(firmaIds)).toEqual([ids[0], ids[1], ids[0]]);
      expect(await tipoviFirmeOf(pretraga._id)).toEqual(ids);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(await renameTipFirme(ids[0]!, { tip_firme: "CASE A" })).toEqual({
        _id: ids[0],
        tip_firme: "CASE A",
      });
    });

    it("rejects a name another tip firme has", async () => {
      const { ids } = await seed(["Taken A", "Taken B"]);

      await expect(
        renameTipFirme(ids[0]!, { tip_firme: "taken b" }),
      ).rejects.toMatchObject(duplicate);
    });
  });

  describe("deleteTipFirme", () => {
    it("moves records to the zamena and deduplicates saved pretrage", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Swap A", "Swap B"]);

      await deleteTipFirme(ids[0]!, ids[1]);

      expect(await tipoviOf(firmaIds)).toEqual([ids[1], ids[1], ids[1]]);
      expect(await tipoviFirmeOf(pretraga._id)).toEqual([ids[1]]);
      expect(await TipFirme.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await TipFirme.deleteMany({ tip_firme: TIP_FIRME_FALLBACK });
      const { ids, firmaIds, pretraga } = await seed(["Remove A"]);

      await deleteTipFirme(ids[0]!);

      const fallback = await fallbackId();
      expect(fallback).toBeDefined();
      expect(await tipoviOf(firmaIds)).toEqual([fallback, fallback]);
      expect(await tipoviFirmeOf(pretraga._id)).toEqual([fallback]);
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, firmaIds } = await seed(["Self A"]);

      await expect(deleteTipFirme(ids[0]!, ids[0])).rejects.toMatchObject(
        invalidZamena,
      );
      expect(await tipoviOf(firmaIds)).toEqual([ids[0], ids[0]]);
    });

    it("rejects itself as zamena when the id comes in upper case", async () => {
      const { ids, firmaIds, pretraga } = await seed(["Upper A"]);

      await expect(
        deleteTipFirme(ids[0]!, ids[0]!.toUpperCase()),
      ).rejects.toMatchObject(invalidZamena);
      expect(await tipoviOf(firmaIds)).toEqual([ids[0], ids[0]]);
      expect(await tipoviFirmeOf(pretraga._id)).toEqual(ids);
    });

    it("protects the fallback from delete and rename", async () => {
      const fallback = await TipFirme.findOneAndUpdate(
        { tip_firme: TIP_FIRME_FALLBACK },
        {},
        { upsert: true, returnDocument: "after" },
      );
      const id = fallback._id.toString();

      await expect(deleteTipFirme(id)).rejects.toMatchObject(protectedRow);
      await expect(
        renameTipFirme(id, { tip_firme: "Nešto" }),
      ).rejects.toMatchObject(protectedRow);
    });
  });
});
