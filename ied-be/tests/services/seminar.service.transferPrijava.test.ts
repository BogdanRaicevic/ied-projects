import { Types } from "mongoose";
import { describe, expect, it, vi } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { deleteZaposleni } from "../../src/services/firma.service";
import {
  deletePrijava,
  deleteSeminar,
  setNoShow,
  transferPrijava,
} from "../../src/services/seminar.service";
import { formatToLocalDate } from "../../src/utils/docx.utils";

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
    firma_id: firma._id,
    firma_naziv: "Alfa",
    prisustvo: "online" as const,
    vrsta_prijave: "telefon" as const,
    komercijalista: "prodaja@example.com",
  };
  const seminar = async (naziv: string, zaposleni: string[] = []) =>
    String(
      (
        await Seminar.create({
          naziv,
          onlineCena: 100,
          datumi: [new Date(2027, 0, 20)],
          prijave: zaposleni.map((zaposleni_id) => ({
            ...prijava,
            zaposleni_id: new Types.ObjectId(zaposleni_id),
            zaposleni_ime: zaposleni_id === marko ? "Marko" : "Ana",
            zaposleni_prezime: zaposleni_id === marko ? "Marković" : "Anić",
          })),
        })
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
    const { marko, ana, firmaId, missed, next } = await setup();
    await Firma.updateOne({ _id: firmaId }, { "zaposleni.0.prezime": "Novi" });

    await transferPrijava(missed, marko, next, "offline");

    expect(await prijavaOf(missed, marko)).toMatchObject({
      noShow: true,
      transferredTo: { seminar_id: new Types.ObjectId(next), naziv: "Next" },
    });
    const moved = await prijavaOf(next, marko);
    expect(moved).toMatchObject({
      zaposleni_prezime: "Novi",
      vrsta_prijave: "telefon",
      prisustvo: "offline",
      createdAt: expect.any(Date),
      transferredFrom: {
        seminar_id: new Types.ObjectId(missed),
        naziv: "Missed",
        firstDateOfSeminar: new Date(2027, 0, 20),
      },
    });
    expect(moved?.noShow).toBeUndefined();
    expect(moved?.komercijalista).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeUndefined();
  });

  it("refuses when the person is already registered there and changes nothing", async () => {
    const { marko, missed, seminar } = await setup();
    const registered = await seminar("Registered", [marko]);

    await expect(
      transferPrijava(missed, marko, registered, "online"),
    ).rejects.toMatchObject({
      status: 409,
      message: "Osoba je već prijavljena na taj seminar.",
    });
    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
  });

  it("refuses when the person is no longer in the firma and changes nothing", async () => {
    const { marko, firmaId, missed, next } = await setup();
    await deleteZaposleni(firmaId, marko);

    await expect(
      transferPrijava(missed, marko, next, "online"),
    ).rejects.toMatchObject({
      status: 404,
      message: "Zaposleni nije pronađen.",
    });
    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
    expect(await prijavaOf(next, marko)).toBeUndefined();
  });

  it("refuses a second transfer and undoing the no-show of a transferred person", async () => {
    const { marko, missed, next, seminar } = await setup();
    const other = await seminar("Other");
    await transferPrijava(missed, marko, next, "online");

    await expect(
      transferPrijava(missed, marko, other, "online"),
    ).rejects.toMatchObject({ status: 409 });
    expect(await prijavaOf(other, marko)).toBeUndefined();
    await expect(setNoShow(missed, marko, false)).rejects.toMatchObject({
      status: 404,
    });
  });

  it("lets only one of two simultaneous transfers move the person", async () => {
    const { marko, missed, next, seminar } = await setup();
    const other = await seminar("Other");

    const results = await Promise.allSettled([
      transferPrijava(missed, marko, next, "online"),
      transferPrijava(missed, marko, other, "online"),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([
      "fulfilled",
      "rejected",
    ]);
    const moved = [
      await prijavaOf(next, marko),
      await prijavaOf(other, marko),
    ].filter(Boolean);
    expect(moved).toHaveLength(1);
  });

  const komentari = async (firmaId: string) => {
    const firma = await Firma.findById(firmaId).lean();
    return [
      firma?.komentar,
      ...(firma?.zaposleni.map((z) => z.komentar) ?? []),
    ];
  };
  const today = formatToLocalDate(new Date());

  it("replaces the old PRIJAVA line of the firma and that zaposleni, and removes the new one with the prijava", async () => {
    const { marko, firmaId, missed, next } = await setup();
    const old = "\n05.01.2027 - Marko Marković - Missed - PRIJAVA";
    const anas = "\n05.01.2027 - Ana Anić - Missed - PRIJAVA";
    await Firma.updateOne(
      { _id: firmaId },
      {
        komentar: `zvati ponovo${old}${anas}`,
        "zaposleni.0.komentar": old,
        "zaposleni.1.komentar": anas,
      },
    );
    const line = `\n${today} - Marko Marković - Next - PRIJAVA`;

    await transferPrijava(missed, marko, next, "online");
    expect(await komentari(firmaId)).toEqual([
      `zvati ponovo${anas}${line}`,
      line,
      anas,
    ]);

    await deletePrijava(marko, next);
    expect(await komentari(firmaId)).toEqual([`zvati ponovo${anas}`, "", anas]);
  });

  it("keeps the new PRIJAVA line when both seminars have the same name", async () => {
    const { marko, firmaId, missed, seminar } = await setup();
    const repeated = await seminar("Missed");
    await Firma.updateOne(
      { _id: firmaId },
      { komentar: "\n05.01.2027 - Marko Marković - Missed - PRIJAVA" },
    );

    await transferPrijava(missed, marko, repeated, "online");

    expect((await komentari(firmaId))[0]).toBe(
      `\n${today} - Marko Marković - Missed - PRIJAVA`,
    );
  });

  it("completes the transfer when the comment cannot be saved", async () => {
    const { marko, missed, next } = await setup();
    const failing = vi
      .spyOn(Firma, "updateOne")
      .mockRejectedValue(new Error("no connection"));

    const result = await transferPrijava(missed, marko, next, "online");
    failing.mockRestore();

    expect(result).not.toBeNull();
    expect(await prijavaOf(next, marko)).toBeDefined();
  });

  it("frees only that person when their new prijava is deleted", async () => {
    const { marko, ana, missed, next } = await setup();
    await transferPrijava(missed, marko, next, "online");
    await transferPrijava(missed, ana, next, "online");

    await deletePrijava(marko, next);

    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeDefined();
    expect(await transferPrijava(missed, marko, next, "online")).toBeTypeOf(
      "object",
    );
  });

  it("frees everyone when the new seminar is deleted", async () => {
    const { marko, ana, missed, next } = await setup();
    await transferPrijava(missed, marko, next, "online");
    await transferPrijava(missed, ana, next, "online");

    await deleteSeminar(next);

    expect((await prijavaOf(missed, marko))?.transferredTo).toBeUndefined();
    expect((await prijavaOf(missed, ana))?.transferredTo).toBeUndefined();
  });

  it("keeps a prijava that was transferred further", async () => {
    const { marko, missed, next, seminar } = await setup();
    const third = await seminar("Third");
    await transferPrijava(missed, marko, next, "online");
    await setNoShow(next, marko, true);
    await transferPrijava(next, marko, third, "online");

    await expect(deletePrijava(marko, next)).rejects.toMatchObject({
      status: 409,
    });
    expect(await prijavaOf(next, marko)).toBeDefined();
  });
});
