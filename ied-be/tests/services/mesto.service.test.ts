import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Mesto } from "../../src/models/mesto.model";
import { Pretrage } from "../../src/models/pretrage.model";
import {
  createMesto,
  deleteMesto,
  getMesta,
  updateMesto,
} from "../../src/services/mesto.service";
import staticTestData from "../fixtures/staticTestData.json";
import { TEST_DATA_CONFIG } from "../utils/seedData";

describe("mesta.service", () => {
  beforeAll(async () => {
    await Mesto.insertMany(staticTestData.mesta);
  });

  describe("getMesta", () => {
    it("should return all mesta sorted by naziv_mesto", async () => {
      const result = await getMesta();

      expect(result).toHaveLength(TEST_DATA_CONFIG.MESTA.length);
      expect(result.map((m) => m.naziv_mesto)).toEqual(
        TEST_DATA_CONFIG.MESTA.toSorted(),
      );
    });
  });

  // A grad with one mesto under it; firme on both, a pretraga with both.
  const seed = async (name: string) => {
    const grad = await Mesto.create({ naziv_mesto: name, tip: "grad" });
    const selo = await Mesto.create({
      naziv_mesto: `${name} selo`,
      tip: "mesto",
      parent: grad._id,
    });
    const firme = await Firma.insertMany([
      { naziv_firme: `${name} 1`, mesto: selo._id },
      { naziv_firme: `${name} 2`, mesto: grad._id },
    ]);
    const pretraga = await Pretrage.create({
      nazivPretrage: name,
      mesta: [selo._id, grad._id],
    });
    return {
      grad: grad._id.toString(),
      selo: selo._id.toString(),
      firmaIds: firme.map((f) => f._id),
      pretragaId: pretraga._id,
    };
  };

  const mestaOf = async (firmaIds: Types.ObjectId[]) =>
    (await Firma.find({ _id: { $in: firmaIds } }).sort({ naziv_firme: 1 })).map(
      (f) => f.mesto?.toString() ?? null,
    );

  const pretragaMesta = async (id: unknown) =>
    (await Pretrage.findById(id).lean())?.mesta.map(String);

  describe("createMesto", () => {
    it("rejects a name taken under the same parent, in any case", async () => {
      const { grad } = await seed("Dup");

      expect(
        await createMesto({
          naziv_mesto: "dup SELO",
          tip: "mesto",
          parent: grad,
        }),
      ).toBe("duplicate");
    });

    it("allows the same name under another parent", async () => {
      const { grad } = await seed("Other");
      await seed("Other 2");

      expect(
        await createMesto({
          naziv_mesto: "Other 2 selo",
          tip: "mesto",
          parent: grad,
        }),
      ).toMatchObject({ naziv_mesto: "Other 2 selo", parent: grad });
    });

    it("rejects a parent that is missing or does not rank above", async () => {
      const { selo } = await seed("Rank");

      expect(
        await createMesto({
          naziv_mesto: "X",
          tip: "mesto",
          parent: new Types.ObjectId().toString(),
        }),
      ).toBe("invalid_parent");
      expect(
        await createMesto({ naziv_mesto: "X", tip: "mesto", parent: selo }),
      ).toBe("invalid_parent");
      expect(
        await createMesto({ naziv_mesto: "X", tip: "grad", parent: selo }),
      ).toBe("invalid_parent");
    });
  });

  describe("updateMesto", () => {
    it("renames only the row; firme and pretrage keep the id", async () => {
      const { grad, selo, firmaIds, pretragaId } = await seed("Rename");

      expect(
        await updateMesto(grad, {
          naziv_mesto: "Renamed",
          tip: "grad",
          parent: null,
        }),
      ).toMatchObject({ _id: grad, naziv_mesto: "Renamed" });
      expect(await mestaOf(firmaIds)).toEqual([selo, grad]);
      expect(await pretragaMesta(pretragaId)).toEqual([selo, grad]);
    });

    it("allows changing only the case of its own name", async () => {
      const { grad } = await seed("Case");

      expect(
        await updateMesto(grad, {
          naziv_mesto: "CASE",
          tip: "grad",
          parent: null,
        }),
      ).toMatchObject({ naziv_mesto: "CASE" });
    });

    it("rejects itself or its own child as parent", async () => {
      const { grad, selo } = await seed("Cycle");

      expect(
        await updateMesto(grad, {
          naziv_mesto: "Cycle",
          tip: "grad",
          parent: grad,
        }),
      ).toBe("invalid_parent");
      expect(
        await updateMesto(grad, {
          naziv_mesto: "Cycle",
          tip: "grad",
          parent: selo,
        }),
      ).toBe("invalid_parent");
    });

    it("rejects itself as parent while lowering its own tip", async () => {
      const grad = await Mesto.create({ naziv_mesto: "Lone", tip: "grad" });
      const id = grad._id.toString();

      expect(
        await updateMesto(id, {
          naziv_mesto: "Lone",
          tip: "mesto",
          parent: id.toUpperCase(),
        }),
      ).toBe("invalid_parent");
    });

    it("rejects a tip that would not rank above its children", async () => {
      const { grad } = await seed("Demote");

      expect(
        await updateMesto(grad, {
          naziv_mesto: "Demote",
          tip: "mesto",
          parent: null,
        }),
      ).toBe("children_rank");
    });
  });

  describe("deleteMesto", () => {
    it("refuses a row that has children", async () => {
      const { grad } = await seed("Parent");

      expect(await deleteMesto(grad)).toBe("has_children");
      expect(await Mesto.findById(grad)).not.toBeNull();
    });

    it("moves firme to the zamena and deduplicates saved pretrage", async () => {
      const { grad, selo, firmaIds, pretragaId } = await seed("Swap");

      expect(await deleteMesto(selo, grad)).toBe("deleted");

      expect(await mestaOf(firmaIds)).toEqual([grad, grad]);
      expect(await pretragaMesta(pretragaId)).toEqual([grad]);
      expect(await Mesto.findById(selo)).toBeNull();
    });

    it("without zamena clears firme and drops it from pretrage", async () => {
      const { grad, selo, firmaIds, pretragaId } = await seed("Remove");

      expect(await deleteMesto(selo)).toBe("deleted");

      expect(await mestaOf(firmaIds)).toEqual([null, grad]);
      expect(await pretragaMesta(pretragaId)).toEqual([grad]);
    });

    it("rejects itself as zamena when the id comes in upper case", async () => {
      const { selo, firmaIds } = await seed("Self");

      expect(await deleteMesto(selo, selo.toUpperCase())).toBe(
        "invalid_zamena",
      );
      expect((await mestaOf(firmaIds))[0]).toBe(selo);
    });
  });
});
