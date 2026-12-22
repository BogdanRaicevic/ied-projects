import { FirmaSeminarSearchParamsSchema, SeminarSchema } from "ied-shared";
import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import {
  createSeminar,
  deletePrijava,
  deleteSeminar,
  searchFirmaSeminars,
  setNoShow,
  transferPrijava,
  updateSeminar,
} from "../../src/services/seminar.service";

const setup = async () => {
  const marko = String(new Types.ObjectId());
  const ana = String(new Types.ObjectId());
  const firma = await Firma.create({
    naziv_firme: "Alfa",
    zaposleni: [
      { _id: marko, ime: "Marko", prezime: "Marković" },
      { _id: ana, ime: "Ana", prezime: "Anić" },
    ],
  });
  const firmaId = String(firma._id);
  const prijava = {
    firma_id: firmaId,
    firma_naziv: "Alfa",
    prisustvo: "online",
    komercijalista: "prodaja@example.com",
  };
  const seminar = async (naziv: string, zaposleni: string[] = []) =>
    String(
      (
        await createSeminar(
          SeminarSchema.parse({
            naziv,
            onlineCena: 100,
            datumi: [new Date(2027, 0, 20)],
            prijave: zaposleni.map((zaposleni_id) => ({
              ...prijava,
              zaposleni_id,
            })),
          }),
        )
      )._id,
    );
  const missed = await seminar("Missed", [marko, ana]);
  await setNoShow(missed, marko, true);
  await setNoShow(missed, ana, true);
  return { marko, ana, firmaId, seminar, missed, next: await seminar("Next") };
};

const prijavaOf = async (seminarId: string, zaposleniId: string) =>
  (await Seminar.findById(seminarId).lean())?.prijave.find(
    (p) => String(p.zaposleni_id) === zaposleniId,
  );

describe("seminar.service transferPrijava", () => {
  it("links both prijave and does not copy the no-show or the komercijalista", async () => {
    const { marko, ana, missed, next } = await setup();

    await transferPrijava(missed, marko, next);

    expect(await prijavaOf(missed, marko)).toMatchObject({
      noShow: true,
      transferredTo: { seminar_id: new Types.ObjectId(next), naziv: "Next" },
    });
    const moved = await prijavaOf(next, marko);
    expect(moved).toMatchObject({
      prisustvo: "online",
      createdAt: expect.any(Date),
      transferredFrom: {
        seminar_id: new Types.ObjectId(missed),
        naziv: "Missed",
        datum: new Date(2027, 0, 20),
      },
    });
    expect(moved?.noShow).toBeUndefined();
    expect(moved?.komercijalista).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeUndefined();
  });

  it("counts the person where they attend and their money once, where they paid", async () => {
    const { marko, firmaId, missed, next } = await setup();
    await transferPrijava(missed, marko, next);

    const { firmas } = await searchFirmaSeminars(
      0,
      100,
      FirmaSeminarSearchParamsSchema.parse({}),
    );
    const seminars = firmas.find(
      (f) => String(f.firmaId) === firmaId,
    )?.seminars;

    expect(seminars).toHaveLength(2);
    expect(seminars).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          naziv: "Missed",
          totalUcesnici: 0,
          ukupnaNaknada: 100,
        }),
        expect.objectContaining({
          naziv: "Next",
          totalUcesnici: 1,
          ukupnaNaknada: 0,
        }),
      ]),
    );
  });

  it("returns null when the person is already registered there and changes nothing", async () => {
    const { marko, missed, seminar } = await setup();
    const registered = await seminar("Registered", [marko]);

    expect(await transferPrijava(missed, marko, registered)).toBeNull();
    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
  });

  it("refuses a second transfer and undoing the no-show of a transferred person", async () => {
    const { marko, missed, next, seminar } = await setup();
    const other = await seminar("Other");
    await transferPrijava(missed, marko, next);

    await expect(transferPrijava(missed, marko, other)).rejects.toThrow();
    expect(await prijavaOf(other, marko)).toBeUndefined();
    expect(await setNoShow(missed, marko, false)).toBeNull();
  });

  it("frees only that person when their new prijava is deleted", async () => {
    const { marko, ana, missed, next } = await setup();
    await transferPrijava(missed, marko, next);
    await transferPrijava(missed, ana, next);

    await deletePrijava(marko, next);

    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeDefined();
    expect(await transferPrijava(missed, marko, next)).not.toBeNull();
  });

  it("frees everyone when the new seminar is deleted, even after the old one was edited", async () => {
    const { marko, ana, missed, next } = await setup();
    await transferPrijava(missed, marko, next);
    await transferPrijava(missed, ana, next);
    const stored = await Seminar.findById(missed).lean();
    await updateSeminar(
      missed,
      SeminarSchema.parse(JSON.parse(JSON.stringify(stored))),
    );
    expect((await prijavaOf(missed, marko))?.transferredTo).toBeDefined();

    await deleteSeminar(next);

    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeUndefined();
  });

  it("keeps a prijava that was transferred further", async () => {
    const { marko, missed, next, seminar } = await setup();
    const third = await seminar("Third");
    await transferPrijava(missed, marko, next);
    await setNoShow(next, marko, true);
    await transferPrijava(next, marko, third);

    await expect(deletePrijava(marko, next)).rejects.toThrow();
    expect(await prijavaOf(next, marko)).toBeDefined();
  });
});
