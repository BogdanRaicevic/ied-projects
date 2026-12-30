import { describe, expect, it } from "vitest";
import {
  ExtendedSearchSeminarZod,
  FirmaSeminarSearchParamsSchema,
  PrijavaSchema,
  SeminarFormSchema,
  SeminarSchema,
  UpdateSeminarSchema,
} from "../../src/types/seminar.zod";

const seminar = { naziv: "Seminar", datumi: ["2026-01-15T00:00:00.000Z"] };

describe("SeminarSchema prices", () => {
  it("rejects an emptied price (null) instead of coercing to 0", () => {
    const result = SeminarSchema.safeParse({ ...seminar, onlineCena: null });
    expect(result.error?.issues[0]?.message).toBe("Cena je obavezna");
  });

  it("defaults a missing price to 0", () => {
    expect(SeminarSchema.parse(seminar).offlineCena).toBe(0);
  });
});

describe("UpdateSeminarSchema", () => {
  it("adds nothing to what was sent", () => {
    expect(UpdateSeminarSchema.parse({ naziv: "New" })).toEqual({
      naziv: "New",
    });
  });

  it("drops prijave", () => {
    expect(UpdateSeminarSchema.parse({ prijave: [] })).toEqual({});
  });
});

describe("SeminarSchema tipSeminara", () => {
  it("rejects a malformed id, accepts an id or empty", () => {
    const parse = (tipSeminara: unknown) =>
      SeminarSchema.safeParse({ ...seminar, tipSeminara }).success;
    expect(parse("not-an-id")).toBe(false);
    expect(parse("65a1f0c2e4b0a1b2c3d4e5f6")).toBe(true);
    expect(parse("")).toBe(true);
  });
});

describe("SeminarFormSchema brend", () => {
  const parse = (brend?: unknown) =>
    SeminarFormSchema.safeParse({
      ...seminar,
      offlineCena: 0,
      onlineCena: 0,
      brend,
    });

  it("must be picked", () => {
    expect(parse().error?.issues[0]?.message).toBe("Izaberite brend");
  });

  it("accepts only an existing brand", () => {
    expect(parse("ied").success).toBe(true);
    expect(parse("abc").success).toBe(false);
  });

  it("can't be cleared by an edit", () => {
    expect(UpdateSeminarSchema.safeParse({ brend: null }).success).toBe(false);
  });
});

describe("seminar searches", () => {
  it.each([{ pageSize: 0 }, { pageSize: 101 }, { pageIndex: -1 }])(
    "rejects %o",
    (page) => {
      expect(ExtendedSearchSeminarZod.safeParse(page).success).toBe(false);
    },
  );

  it.each([ExtendedSearchSeminarZod, FirmaSeminarSearchParamsSchema])(
    "accepts only ids in tipSeminara",
    (schema) => {
      const accepts = (id: string) =>
        schema.safeParse({ tipSeminara: [id] }).success;
      expect(accepts("65a1f0c2e4b0a1b2c3d4e5f6")).toBe(true);
      expect(accepts("not-an-id")).toBe(false);
    },
  );
});

describe("PrijavaSchema", () => {
  it("defaults a legacy prijava without vrsta_prijave and prisustvo", () => {
    expect(
      PrijavaSchema.parse({
        firma_id: "f1",
        firma_naziv: "Alfa",
        zaposleni_id: "z1",
      }),
    ).toMatchObject({ vrsta_prijave: "email", prisustvo: "offline" });
  });
});
