import { describe, expect, it } from "vitest";
import { ParametriPretrageSchema } from "../../src/types/pretrage.zod";

describe("ParametriPretrageSchema", () => {
  it("accepts radna mesta ids", () => {
    expect(
      ParametriPretrageSchema.safeParse({
        radnaMesta: ["65a1f0c2e4b0a1b2c3d4e5f6"],
      }).success,
    ).toBe(true);
  });

  it.each(["mesta", "delatnosti", "tipoviFirme", "tipoviSeminara", "seminari"])(
    "rejects a %s value that is not an id",
    (field) => {
      expect(
        ParametriPretrageSchema.safeParse({ [field]: ["not-an-id"] }).success,
      ).toBe(false);
    },
  );

  it("rejects radna mesta names saved before the switch to ids", () => {
    expect(
      ParametriPretrageSchema.safeParse({ radnaMesta: ["Direktor"] }).success,
    ).toBe(false);
  });
});
