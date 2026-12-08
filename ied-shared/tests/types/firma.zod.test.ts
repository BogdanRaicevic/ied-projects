import { describe, expect, it } from "vitest";
import { FirmaSchema } from "../../src/types/firma.zod";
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
