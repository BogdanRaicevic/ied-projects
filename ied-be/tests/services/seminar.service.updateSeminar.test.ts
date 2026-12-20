import { SeminarSchema, TIP_SEMINARA_FALLBACK } from "ied-shared";
import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { TipSeminara } from "../../src/models/tip_seminara.model";
import { search } from "../../src/services/firma.service";
import {
  createSeminar,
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

  it("stores prijava firma_id and zaposleni_id as ObjectId on create and update", async () => {
    const created = await createSeminar(
      SeminarSchema.parse({ naziv: "S", prijave: [prijava] }),
    );
    expect(await storedPrijava(created._id)).toMatchObject({
      firma_id: firmaId,
      zaposleni_id: zaposleniId,
    });

    await updateSeminar(
      created._id.toString(),
      SeminarSchema.parse({ naziv: "S", prijave: [prijava] }),
    );
    expect(await storedPrijava(created._id)).toMatchObject({
      firma_id: firmaId,
      zaposleni_id: zaposleniId,
    });
  });

  it("a firma registered through an updated seminar is found by seminar search", async () => {
    await Firma.create({ _id: firmaId, naziv_firme: "Firma" });
    const seminar = await createSeminar(SeminarSchema.parse({ naziv: "S2" }));

    await updateSeminar(
      seminar._id.toString(),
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
