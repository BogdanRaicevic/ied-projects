import { MAILING_STATUS, NEGACIJA, type ParametriPretrage } from "ied-shared";
import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Pretrage } from "../../src/models/pretrage.model";
import {
  deletePretraga,
  getAllPretrage,
  savePretraga,
} from "../../src/services/pretrage.service";

const sve: Required<ParametriPretrage> = {
  imeFirme: "Alfa",
  pib: "123",
  email: "info@alfa.rs",
  mesta: [new Types.ObjectId().toString()],
  delatnosti: [new Types.ObjectId().toString()],
  tipoviFirme: [new Types.ObjectId().toString()],
  radnaMesta: [new Types.ObjectId().toString()],
  velicineFirme: ["mala"],
  negacije: [NEGACIJA.radnoMesto],
  stanjaFirme: ["aktivna"],
  jbkjs: "111",
  maticniBroj: "222",
  komentar: "zvati",
  imePrezime: "Ana Anić",
  emailZaposlenog: "ana@alfa.rs",
  firmaMailingStatus: [MAILING_STATUS.SUBSCRIBED],
  zaposleniMailingStatus: [MAILING_STATUS.HARD_BOUNCE],
  tipoviSeminara: [new Types.ObjectId().toString()],
  seminari: [new Types.ObjectId().toString()],
};

const ucitaj = async (naziv: string) => {
  const p = (await getAllPretrage()).find((x) => x.nazivPretrage === naziv);
  return p && JSON.parse(JSON.stringify(p));
};

describe("pretrage.service", () => {
  describe("savePretraga", () => {
    it("saved pretraga loads back with every search parameter", async () => {
      await savePretraga(sve, { naziv: "sve" });

      expect(await ucitaj("sve")).toMatchObject(sve);
    });

    it("saving with an id updates that pretraga instead of adding one", async () => {
      await savePretraga({ imeFirme: "staro" }, { naziv: "izmena" });
      const { _id } = await ucitaj("izmena");

      await savePretraga({ imeFirme: "novo" }, { id: _id, naziv: "izmena" });

      expect(await Pretrage.countDocuments({ nazivPretrage: "izmena" })).toBe(
        1,
      );
      expect(await ucitaj("izmena")).toMatchObject({ imeFirme: "novo" });
    });

    it("saving over a pretraga clears the filters that are no longer set", async () => {
      await savePretraga(sve, { naziv: "ciscenje" });
      const { _id } = await ucitaj("ciscenje");

      await savePretraga({ pib: "9" }, { id: _id, naziv: "ciscenje" });

      const p = await ucitaj("ciscenje");
      expect(p).toMatchObject({ _id, pib: "9", mesta: [], negacije: [] });
      expect(p).not.toHaveProperty("imeFirme");
    });

    it("saving over a deleted pretraga adds it under a new id", async () => {
      const obrisana = new Types.ObjectId().toString();

      await savePretraga({ pib: "5" }, { id: obrisana, naziv: "vracena" });

      const p = await ucitaj("vracena");
      expect(p).toMatchObject({ pib: "5" });
      expect(p._id).not.toBe(obrisana);
    });

    it("saving without an id adds a new pretraga and leaves existing ones unchanged", async () => {
      await savePretraga({ imeFirme: "prva" }, { naziv: "prva" });
      const ukupno = await Pretrage.countDocuments();

      await savePretraga({ imeFirme: "druga" }, { naziv: "druga" });

      expect(await Pretrage.countDocuments()).toBe(ukupno + 1);
      expect(await ucitaj("prva")).toMatchObject({ imeFirme: "prva" });
    });
  });

  describe("deletePretraga", () => {
    it("removes the pretraga", async () => {
      await savePretraga({}, { naziv: "za brisanje" });
      const { _id } = await ucitaj("za brisanje");

      await deletePretraga(_id);

      expect(await Pretrage.findById(_id)).toBeNull();
    });
  });
});
