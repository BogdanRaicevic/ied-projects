import { describe, expect, it } from "vitest";
import { DeleteTipSeminaraQuerySchema } from "../../src/types/tip_seminara.zod";

const ID = "65a1f0c2e4b0a1b2c3d4e5f6";

describe("DeleteTipSeminaraQuerySchema", () => {
  it("accepts a zamena or none", () => {
    expect(DeleteTipSeminaraQuerySchema.parse({ zamenaId: ID })).toEqual({
      zamenaId: ID,
    });
    expect(DeleteTipSeminaraQuerySchema.parse({})).toEqual({});
  });

  it("rejects a zamena that is not an id", () => {
    expect(
      DeleteTipSeminaraQuerySchema.safeParse({ zamenaId: "x" }).success,
    ).toBe(false);
  });

  it("rejects an unknown key instead of falling back", () => {
    expect(DeleteTipSeminaraQuerySchema.safeParse({ id: ID }).success).toBe(
      false,
    );
  });
});
