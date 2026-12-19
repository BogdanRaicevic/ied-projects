import { beforeAll, describe, expect, it } from "vitest";
import { Mesto } from "../../src/models/mesto.model";
import { getMesta } from "../../src/services/mesto.service";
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
});
