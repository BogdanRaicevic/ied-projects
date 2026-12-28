import { describe, expect, it } from "vitest";
import {
  DelatnostSchema,
  DeleteDelatnostQuerySchema,
} from "../../src/types/delatnost.zod";

const ID = "65a1f0c2e4b0a1b2c3d4e5f6";

describe("DelatnostSchema", () => {
  it("trims the name and rejects an empty one", () => {
    expect(DelatnostSchema.parse({ delatnost: " IT ", parent: null })).toEqual({
      delatnost: "IT",
      parent: null,
    });
    expect(
      DelatnostSchema.safeParse({ delatnost: "  ", parent: null }).success,
    ).toBe(false);
  });
});

describe("DeleteDelatnostQuerySchema", () => {
  it("accepts a zamena or none", () => {
    expect(DeleteDelatnostQuerySchema.parse({ zamenaId: ID })).toEqual({
      zamenaId: ID,
    });
    expect(DeleteDelatnostQuerySchema.parse({})).toEqual({});
  });

  it("rejects a zamena that is not an id", () => {
    expect(
      DeleteDelatnostQuerySchema.safeParse({ zamenaId: "x" }).success,
    ).toBe(false);
  });

  it("rejects an unknown key instead of falling back", () => {
    expect(DeleteDelatnostQuerySchema.safeParse({ id: ID }).success).toBe(
      false,
    );
  });
});
