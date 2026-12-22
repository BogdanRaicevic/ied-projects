import { FirmaSeminarSearchParamsSchema, SeminarSchema } from "ied-shared";
import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import {
  createSeminar,
  searchFirmaSeminars,
  setNoShow,
  updateSeminar,
} from "../../src/services/seminar.service";

const createSeminarWithTwoPrijave = async () => {
  const firma = await Firma.create({ naziv_firme: "Alfa" });
  const marko = String(new Types.ObjectId());
  const ana = String(new Types.ObjectId());
  const prijava = { firma_id: String(firma._id), firma_naziv: "Alfa" };
  const seminar = await createSeminar(
    SeminarSchema.parse({
      naziv: "BZR",
      onlineCena: 100,
      offlineCena: 200,
      prijave: [
        { ...prijava, zaposleni_id: marko, prisustvo: "online" },
        { ...prijava, zaposleni_id: ana, prisustvo: "offline" },
      ],
    }),
  );
  return { firmaId: String(firma._id), seminarId: String(seminar._id), marko };
};

const statistics = async (firmaId: string) => {
  const { firmas } = await searchFirmaSeminars(
    0,
    100,
    FirmaSeminarSearchParamsSchema.parse({}),
  );
  return firmas.find((f) => String(f.firmaId) === firmaId);
};

describe("seminar.service setNoShow", () => {
  it("leaves a no-show out of participants and money until it is undone", async () => {
    const { firmaId, seminarId, marko } = await createSeminarWithTwoPrijave();

    await setNoShow(seminarId, marko, true);
    expect(await statistics(firmaId)).toMatchObject({
      brojSeminara: 1,
      totalUcesnici: 1,
      onlineUcesnici: 0,
      offlineUcesnici: 1,
      seminars: [{ totalUcesnici: 1, ukupnaNaknada: 200 }],
    });

    await setNoShow(seminarId, marko, false);
    expect(await statistics(firmaId)).toMatchObject({
      totalUcesnici: 2,
      seminars: [{ ukupnaNaknada: 300 }],
    });
  });

  it("marks only the given zaposleni and survives editing the seminar", async () => {
    const { seminarId, marko } = await createSeminarWithTwoPrijave();
    const marked = await setNoShow(seminarId, marko, true);

    const edited = await updateSeminar(
      seminarId,
      SeminarSchema.parse(JSON.parse(JSON.stringify(marked))),
    );

    expect(edited.prijave.map((p) => p.noShow)).toEqual([true, undefined]);
  });

  it("returns null for a zaposleni who is not registered", async () => {
    const { seminarId } = await createSeminarWithTwoPrijave();
    expect(
      await setNoShow(seminarId, String(new Types.ObjectId()), true),
    ).toBeNull();
  });
});
