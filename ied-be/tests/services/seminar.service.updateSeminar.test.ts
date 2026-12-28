import {
  Brend,
  SeminarSchema,
  TIP_SEMINARA_FALLBACK,
  UpdateSeminarSchema,
} from "ied-shared";
import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { TipSeminara } from "../../src/models/tip_seminara.model";
import { search } from "../../src/services/firma.service";
import {
  createSeminar,
  setNoShow,
  updateSeminar,
} from "../../src/services/seminar.service";

const storedPrijava = async (seminarId: Types.ObjectId) =>
  (await Seminar.collection.findOne({ _id: seminarId }))?.prijave[0];

describe("seminar.service createSeminar / updateSeminar", () => {
  const firmaId = new Types.ObjectId();
  const zaposleniId = new Types.ObjectId();
  const prijava = {
    firma_id: firmaId.toString(),
    firma_naziv: "Firma",
    zaposleni_id: zaposleniId.toString(),
  };

  it("stores prijava firma_id and zaposleni_id as ObjectId", async () => {
    const created = await createSeminar(
      SeminarSchema.parse({ naziv: "S", prijave: [prijava] }),
    );
    expect(await storedPrijava(created._id)).toMatchObject({
      firma_id: firmaId,
      zaposleni_id: zaposleniId,
    });
  });

  it("keeps a no-show and a prijava added after the edit form was opened", async () => {
    const created = await createSeminar(
      SeminarSchema.parse({ naziv: "Old", prijave: [prijava] }),
    );
    const id = created._id.toString();
    const openedForm = UpdateSeminarSchema.parse(
      JSON.parse(JSON.stringify(created)),
    );
    await setNoShow(id, prijava.zaposleni_id, true);
    await Seminar.updateOne(
      { _id: id },
      {
        $push: { prijave: { ...prijava, zaposleni_id: new Types.ObjectId() } },
      },
    );

    const edited = await updateSeminar(id, { ...openedForm, naziv: "New" });

    expect(edited.naziv).toBe("New");
    expect(edited.prijave.map((p) => p.noShow)).toEqual([true, undefined]);
  });

  it("changes only the fields that are sent", async () => {
    const tip = await TipSeminara.create({ tipSeminara: "Webinar" });
    const created = await createSeminar(
      SeminarSchema.parse({
        naziv: "Old",
        offlineCena: 100,
        onlineCena: 80,
        datumi: ["2026-01-15T00:00:00.000Z"],
        tipSeminara: tip._id.toString(),
        prijave: [prijava],
      }),
    );

    const edited = await updateSeminar(
      created._id.toString(),
      UpdateSeminarSchema.parse({ naziv: "New" }),
    );

    expect(edited).toMatchObject({
      naziv: "New",
      offlineCena: 100,
      onlineCena: 80,
      datumi: [new Date("2026-01-15T00:00:00.000Z")],
      tipSeminara: tip._id,
    });
    expect(edited.prijave).toHaveLength(1);
  });

  it("saves the brend and can change it", async () => {
    const created = await createSeminar(
      SeminarSchema.parse({ naziv: "S4", brend: Brend.IED }),
    );
    expect(created.brend).toBe(Brend.IED);

    const edited = await updateSeminar(
      created._id.toString(),
      UpdateSeminarSchema.parse({ brend: Brend.PERMANENT }),
    );
    expect(edited.brend).toBe(Brend.PERMANENT);
  });

  it("a firma registered for a seminar is found by seminar search", async () => {
    await Firma.create({ _id: firmaId, naziv_firme: "Firma" });
    const seminar = await createSeminar(
      SeminarSchema.parse({ naziv: "S2", prijave: [prijava] }),
    );

    const { firmas } = await search({ seminari: [seminar._id.toString()] });
    expect(firmas.map((f) => f._id)).toEqual([firmaId]);
  });

  it('stores "nema" when the tip is empty or deleted', async () => {
    const tip = await TipSeminara.create({ tipSeminara: "Obuka" });
    const seminar = await createSeminar(SeminarSchema.parse({ naziv: "S3" }));
    const nema = await TipSeminara.findOne({
      tipSeminara: TIP_SEMINARA_FALLBACK,
    });
    expect(seminar.tipSeminara).toEqual(nema?._id);

    await updateSeminar(
      seminar._id.toString(),
      SeminarSchema.parse({ naziv: "S3", tipSeminara: tip._id.toString() }),
    );
    const cleared = await updateSeminar(
      seminar._id.toString(),
      SeminarSchema.parse({ naziv: "S3", tipSeminara: "" }),
    );
    expect(cleared.tipSeminara).toEqual(nema?._id);

    await tip.deleteOne();
    const stale = await updateSeminar(
      seminar._id.toString(),
      SeminarSchema.parse({ naziv: "S3", tipSeminara: tip._id.toString() }),
    );
    expect(stale.tipSeminara).toEqual(nema?._id);
  });
});
