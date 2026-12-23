import { ExtendedSearchSeminarZod } from "ied-shared";
import { beforeAll, describe, expect, it } from "vitest";
import { Seminar } from "../../src/models/seminar.model";
import { searchSeminars } from "../../src/services/seminar.service";

const nazivi = async (filter: object) =>
  (await searchSeminars(ExtendedSearchSeminarZod.parse(filter))).seminari
    .map((s) => s.naziv)
    .sort();

describe("seminar.service searchSeminars", () => {
  beforeAll(() =>
    Seminar.create([
      { naziv: "Excel (napredni)", datumi: [new Date("2026-03-05T10:00Z")] },
      { naziv: "Excel napredni", datumi: [new Date("2026-03-06T10:00Z")] },
    ]),
  );

  it("matches a naziv containing regex characters literally", async () => {
    expect(await nazivi({ naziv: "(napredni)" })).toEqual(["Excel (napredni)"]);
  });

  it("datumDo includes seminars held later that same day", async () => {
    expect(
      await nazivi({
        datumOd: "2026-03-01T00:00Z",
        datumDo: "2026-03-05T00:00Z",
      }),
    ).toEqual(["Excel (napredni)"]);
  });

  it("shows every seminar once when they share a date", async () => {
    await Seminar.create(
      Array.from({ length: 60 }, () => ({
        naziv: "Isti datum",
        datumi: [new Date("2027-01-01T10:00Z")],
      })),
    );
    const ids: string[] = [];
    for (let pageIndex = 0; pageIndex < 6; pageIndex++) {
      const { seminari } = await searchSeminars(
        ExtendedSearchSeminarZod.parse({
          naziv: "Isti datum",
          pageIndex,
          pageSize: 10,
        }),
      );
      ids.push(...seminari.map((s) => String(s._id)));
    }

    expect(new Set(ids).size).toBe(60);
  });
});
