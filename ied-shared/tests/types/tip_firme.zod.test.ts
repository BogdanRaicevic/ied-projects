import { describe, expect, it } from "vitest";
import {
  DeleteTipFirmeQuerySchema,
  TipFirmeSchema,
} from "../../src/types/tip_firme.zod";

const ID = "65a1f0c2e4b0a1b2c3d4e5f6";

describe("TipFirmeSchema", () => {
  it("trims the name and rejects an empty one", () => {
    expect(TipFirmeSchema.parse({ tip_firme: " DOO " })).toEqual({
      tip_firme: "DOO",
    });
    expect(TipFirmeSchema.safeParse({ tip_firme: "  " }).success).toBe(false);
  });
});

describe("DeleteTipFirmeQuerySchema", () => {
  it("accepts a zamena or none", () => {
    expect(DeleteTipFirmeQuerySchema.parse({ zamenaId: ID })).toEqual({
      zamenaId: ID,
    });
    expect(DeleteTipFirmeQuerySchema.parse({})).toEqual({});
  });

  it("rejects a zamena that is not an id", () => {
    expect(DeleteTipFirmeQuerySchema.safeParse({ zamenaId: "x" }).success).toBe(
      false,
    );
  });

  it("rejects an unknown key instead of falling back", () => {
    expect(DeleteTipFirmeQuerySchema.safeParse({ id: ID }).success).toBe(false);
  });
});
