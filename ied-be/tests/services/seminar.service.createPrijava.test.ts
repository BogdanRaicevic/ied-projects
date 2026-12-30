import { Types } from "mongoose";
import { beforeEach, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { createPrijava } from "../../src/services/seminar.service";
import { formatToLocalDate } from "../../src/utils/docx.utils";

// Regression coverage: createPrijava used to silently return null when the
// zaposleni was already registered, and the route responded with
// "201 Created" regardless — a false-positive success.
describe("seminar.service createPrijava", () => {
  let zaposleniId: Types.ObjectId;
  let firmaId: Types.ObjectId;
  let seminarId: string;

  beforeEach(async () => {
    zaposleniId = new Types.ObjectId();
    firmaId = new Types.ObjectId();

    await Firma.create({
      _id: firmaId,
      naziv_firme: "Test Firma",
      zaposleni: [
        {
          _id: zaposleniId,
          ime: "Marko",
          prezime: "Markovic",
          radno_mesto: new Types.ObjectId(),
        },
      ],
    });

    const seminar = await Seminar.create({
      naziv: "Test Seminar",
      prijave: [],
    });
    seminarId = seminar._id.toString();
  });

  const prijava = () => ({
    zaposleni_id: zaposleniId.toString(),
    prisustvo: "offline" as const,
    vrsta_prijave: "email" as const,
  });

  it("registers a zaposleni that isn't registered yet", async () => {
    const updated = await createPrijava(seminarId, prijava());

    expect(updated?.prijave).toHaveLength(1);
  });

  it("copies the current contact details from the firma", async () => {
    await Firma.updateOne(
      { _id: firmaId },
      { telefon: "011 222", "zaposleni.0.e_mail": "marko@example.com" },
    );

    await createPrijava(seminarId, prijava());

    const saved = await Seminar.collection.findOne({
      _id: new Types.ObjectId(seminarId),
    });
    expect(saved?.prijave).toEqual([
      {
        _id: expect.any(Types.ObjectId),
        createdAt: expect.any(Date),
        firma_id: firmaId,
        firma_naziv: "Test Firma",
        firma_telefon: "011 222",
        zaposleni_id: zaposleniId,
        zaposleni_ime: "Marko",
        zaposleni_prezime: "Markovic",
        zaposleni_email: "marko@example.com",
        prisustvo: "offline",
        vrsta_prijave: "email",
      },
    ]);
  });

  it("throws a 409 for a duplicate and adds no second prijava", async () => {
    await createPrijava(seminarId, prijava());

    await expect(createPrijava(seminarId, prijava())).rejects.toMatchObject({
      status: 409,
    });

    const seminar = await Seminar.findById(seminarId).lean();
    expect(seminar?.prijave).toHaveLength(1);
  });

  it("adds one PRIJAVA line after the comments saved by others, also when registered twice", async () => {
    await Firma.updateOne(
      { _id: firmaId },
      { komentar: "traže popust", "zaposleni.0.komentar": "zvati ujutru" },
    );
    await createPrijava(seminarId, prijava());
    await expect(createPrijava(seminarId, prijava())).rejects.toThrow();

    const firma = await Firma.findById(firmaId).lean();
    const line = `\n${formatToLocalDate(new Date())} - Marko Markovic - Test Seminar - PRIJAVA`;
    expect(firma?.komentar).toBe(`traže popust${line}`);
    expect(firma?.zaposleni[0]?.komentar).toBe(`zvati ujutru${line}`);
  });
});
