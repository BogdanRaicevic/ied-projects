import { describe, expect, it } from "vitest";
import {
  FirmaFormSchema,
  FirmaSchema,
  ZaposleniSchema,
} from "../../src/types/firma.zod";
import { ContactTypes } from "../../src/types/last_contacted.zod";

describe("FirmaSchema", () => {
  it("accepts a firma with an empty or missing PIB", () => {
    expect(FirmaSchema.safeParse({ PIB: "" }).success).toBe(true);
    expect(FirmaSchema.safeParse({}).success).toBe(true);
  });

  it("accepts a long komentar history", () => {
    expect(FirmaSchema.safeParse({ komentar: "x".repeat(5000) }).success).toBe(
      true,
    );
  });

  it("parses last_contacted dates sent as ISO strings", () => {
    const firma = FirmaSchema.parse({
      last_contacted: [
        {
          date: "2026-03-05T10:00:00.000Z",
          contact_type: ContactTypes.informativni_poziv,
        },
      ],
    });

    expect(firma.last_contacted?.[0]?.date).toEqual(
      new Date("2026-03-05T10:00:00.000Z"),
    );
  });
});

describe("FirmaFormSchema", () => {
  it("accepts a firma whose zaposleni has invalid data", () => {
    const zaposleni = [{ ime: null, e_mail: "not-an-email" }];

    expect(FirmaSchema.safeParse({ zaposleni }).success).toBe(false);
    expect(FirmaFormSchema.safeParse({ zaposleni }).success).toBe(true);
  });
});

describe("ZaposleniSchema radno_mesto", () => {
  it.each(["65a1f0c2e4b0a1b2c3d4e5f6", ""])("accepts %j", (radno_mesto) => {
    expect(ZaposleniSchema.safeParse({ radno_mesto }).success).toBe(true);
  });

  it("rejects a value that is not an id", () => {
    expect(
      ZaposleniSchema.safeParse({ radno_mesto: "not-an-id" }).success,
    ).toBe(false);
  });
});

describe("FirmaSchema tip_firme", () => {
  it.each(["65a1f0c2e4b0a1b2c3d4e5f6", ""])("accepts %j", (tip_firme) => {
    expect(FirmaSchema.safeParse({ tip_firme }).success).toBe(true);
  });

  it("rejects a name saved before the switch to ids", () => {
    expect(FirmaSchema.safeParse({ tip_firme: "DOO" }).success).toBe(false);
  });
});

describe("FirmaSchema delatnost", () => {
  it.each(["65a1f0c2e4b0a1b2c3d4e5f6", ""])("accepts %j", (delatnost) => {
    expect(FirmaSchema.safeParse({ delatnost }).success).toBe(true);
  });

  it("rejects a name saved before the switch to ids", () => {
    expect(FirmaSchema.safeParse({ delatnost: "IT" }).success).toBe(false);
  });
});
