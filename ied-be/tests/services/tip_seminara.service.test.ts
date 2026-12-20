import { TIP_SEMINARA_FALLBACK } from "ied-shared";
import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Pretrage } from "../../src/models/pretrage.model";
import { Seminar } from "../../src/models/seminar.model";
import { TipSeminara } from "../../src/models/tip_seminara.model";
import {
  createTipSeminara,
  deleteTipSeminara,
  getAllTipSeminara,
  renameTipSeminara,
  resolveTipSeminaraId,
} from "../../src/services/tip_seminara.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

// One seminar per name, plus a second seminar on the first name.
const seed = async (names: string[]) => {
  const docs = await TipSeminara.insertMany(
    names.map((tipSeminara) => ({ tipSeminara })),
  );
  const ids = docs.map((d) => d._id.toString());
  const seminari = await Seminar.insertMany(
    [...ids, ids[0]].map((tipSeminara, i) => ({
      naziv: `Seminar ${names[0]} ${i}`,
      tipSeminara,
    })),
  );
  const pretraga = await Pretrage.create({
    nazivPretrage: `Pretraga ${names[0]}`,
    tipoviSeminara: ids,
  });
  return { ids, seminarIds: seminari.map((s) => s._id), pretraga };
};

const tipoviOf = async (seminarIds: Types.ObjectId[]) =>
  (await Seminar.find({ _id: { $in: seminarIds } }).sort({ naziv: 1 })).map(
    (s) => s.tipSeminara?.toString(),
  );

const tipoviSeminaraOf = async (pretragaId: unknown) =>
  (await Pretrage.findById(pretragaId).lean())?.tipoviSeminara.map(String);

const fallbackId = async () =>
  (
    await TipSeminara.findOne({ tipSeminara: TIP_SEMINARA_FALLBACK })
  )?._id.toString();

describe("tip_seminara.service", () => {
  describe("getAllTipSeminara", () => {
    beforeAll(async () => {
      await TipSeminara.insertMany(staticTestData.tipoviSeminara);
    });

    it("returns all tipovi seminara sorted by name", async () => {
      const result = await getAllTipSeminara();

      expect(result.map((t) => t.tipSeminara)).toEqual(
        TEST_DATA_CONFIG.TIP_SEMINARA.toSorted(),
      );
      expect(result[0]).toEqual({
        _id: expect.any(String),
        tipSeminara: expect.any(String),
      });
    });
  });

  describe("createTipSeminara", () => {
    it("rejects a name that exists in another case", async () => {
      await seed(["Create A"]);

      expect(await createTipSeminara({ tipSeminara: "create a" })).toBe(
        "duplicate",
      );
    });
  });

  describe("renameTipSeminara", () => {
    it("renames only the lookup row; records keep the id", async () => {
      const { ids, seminarIds, pretraga } = await seed([
        "Rename A",
        "Rename B",
      ]);

      expect(
        await renameTipSeminara(ids[0]!, { tipSeminara: "Rename C" }),
      ).toEqual({ _id: ids[0], tipSeminara: "Rename C" });
      expect(await tipoviOf(seminarIds)).toEqual([ids[0], ids[1], ids[0]]);
      expect(await tipoviSeminaraOf(pretraga._id)).toEqual(ids);
    });

    it("allows changing only the case of its own name", async () => {
      const { ids } = await seed(["Case A"]);

      expect(
        await renameTipSeminara(ids[0]!, { tipSeminara: "CASE A" }),
      ).toEqual({ _id: ids[0], tipSeminara: "CASE A" });
    });

    it("rejects a name another tip seminara has", async () => {
      const { ids } = await seed(["Taken A", "Taken B"]);

      expect(await renameTipSeminara(ids[0]!, { tipSeminara: "taken b" })).toBe(
        "duplicate",
      );
    });

    it("returns not_found for an unknown id", async () => {
      expect(
        await renameTipSeminara(new Types.ObjectId().toString(), {
          tipSeminara: "X",
        }),
      ).toBe("not_found");
    });
  });

  describe("deleteTipSeminara", () => {
    it("moves records to the zamena and deduplicates saved pretrage", async () => {
      const { ids, seminarIds, pretraga } = await seed(["Swap A", "Swap B"]);

      expect(await deleteTipSeminara(ids[0]!, ids[1])).toBe("deleted");

      expect(await tipoviOf(seminarIds)).toEqual([ids[1], ids[1], ids[1]]);
      expect(await tipoviSeminaraOf(pretraga._id)).toEqual([ids[1]]);
      expect(await TipSeminara.findById(ids[0])).toBeNull();
    });

    it("without zamena moves records to the fallback, creating it if missing", async () => {
      await TipSeminara.deleteMany({ tipSeminara: TIP_SEMINARA_FALLBACK });
      const { ids, seminarIds, pretraga } = await seed(["Remove A"]);

      expect(await deleteTipSeminara(ids[0]!)).toBe("deleted");

      const fallback = await fallbackId();
      expect(fallback).toBeDefined();
      expect(await tipoviOf(seminarIds)).toEqual([fallback, fallback]);
      expect(await tipoviSeminaraOf(pretraga._id)).toEqual([fallback]);
    });

    it("rejects itself as zamena and leaves records untouched", async () => {
      const { ids, seminarIds } = await seed(["Self A"]);

      expect(await deleteTipSeminara(ids[0]!, ids[0])).toBe("invalid_zamena");
      expect(await tipoviOf(seminarIds)).toEqual([ids[0], ids[0]]);
    });

    it("rejects itself as zamena when the id comes in upper case", async () => {
      const { ids, seminarIds, pretraga } = await seed(["Upper A"]);

      expect(await deleteTipSeminara(ids[0]!, ids[0]!.toUpperCase())).toBe(
        "invalid_zamena",
      );
      expect(await tipoviOf(seminarIds)).toEqual([ids[0], ids[0]]);
      expect(await tipoviSeminaraOf(pretraga._id)).toEqual(ids);
    });

    it("protects the fallback from delete and rename", async () => {
      const id = await resolveTipSeminaraId();

      expect(await deleteTipSeminara(id)).toBe("protected");
      expect(await renameTipSeminara(id, { tipSeminara: "Nešto" })).toBe(
        "protected",
      );
    });
  });

  describe("resolveTipSeminaraId", () => {
    it("keeps an existing id and maps empty or unknown ids to the fallback", async () => {
      const { ids } = await seed(["Resolve A"]);
      const fallback = await resolveTipSeminaraId();

      expect(await resolveTipSeminaraId(ids[0])).toBe(ids[0]);
      expect(await resolveTipSeminaraId("")).toBe(fallback);
      expect(await resolveTipSeminaraId(null)).toBe(fallback);
      expect(await resolveTipSeminaraId(new Types.ObjectId().toString())).toBe(
        fallback,
      );
      expect(await fallbackId()).toBe(fallback);
    });
  });
});
