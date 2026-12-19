import { describe, expect, it } from "vitest";
import { DeleteRadnoMestoQuerySchema } from "../../src/types/radno_mesto.zod";

describe("DeleteRadnoMestoQuerySchema", () => {
  it("accepts a zamena or none", () => {
    expect(DeleteRadnoMestoQuerySchema.parse({ zamenaId: "x" })).toEqual({
      zamenaId: "x",
    });
    expect(DeleteRadnoMestoQuerySchema.parse({})).toEqual({});
  });

  it("rejects an unknown key instead of falling back", () => {
    expect(DeleteRadnoMestoQuerySchema.safeParse({ id: "x" }).success).toBe(
      false,
    );
  });
});
