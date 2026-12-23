import { expect, it } from "vitest";
import { Seminar } from "../../src/models/seminar.model";
import { getAllSeminars } from "../../src/services/seminar.service";

it("returns every seminar, latest first", async () => {
  await Seminar.create(
    Array.from({ length: 60 }, (_, i) => ({
      naziv: String(i + 1),
      datumi: [new Date(2026, 0, i + 1)],
    })),
  );

  const nazivi = (await getAllSeminars()).map((s) => Number(s.naziv));

  expect(nazivi).toEqual(Array.from({ length: 60 }, (_, i) => 60 - i));
});
