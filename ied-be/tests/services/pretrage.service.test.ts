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
  delatnosti: ["IT"],
  tipoviFirme: ["DOO"],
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

    it("saving without an id adds a new pretraga and leaves existing ones unchanged", async () => {
      await savePretraga({ imeFirme: "prva" }, { naziv: "prva" });
      const ukupno = await Pretrage.countDocuments();

      await savePretraga({ imeFirme: "druga" }, { naziv: "druga" });

      expect(await Pretrage.countDocuments()).toBe(ukupno + 1);
      expect(await ucitaj("prva")).toMatchObject({ imeFirme: "prva" });
    });

    it("should throw an error for invalid mesta IDs", async () => {
      const invalidMestoId = "invalid-mesto-id";
      const validTipSeminaraId = new Types.ObjectId().toString();

      const queryParams = {
        mesta: [invalidMestoId],
        tipoviSeminara: [validTipSeminaraId],
      };
      const pretraga = { naziv: "Test Pretraga" };

      await expect(savePretraga(queryParams as any, pretraga)).rejects.toThrow(
        `Invalid mesta IDs: ${invalidMestoId}`,
      );
    });

    it("should throw an error for invalid tipoviSeminara IDs", async () => {
      const validMestoId = new Types.ObjectId().toString();
      const invalidTipSeminaraId = "invalid-tip-seminara-id";

      const queryParams = {
        mesta: [validMestoId],
        tipoviSeminara: [invalidTipSeminaraId],
      };
      const pretraga = { naziv: "Test Pretraga" };

      await expect(savePretraga(queryParams as any, pretraga)).rejects.toThrow(
        `Invalid tipoviSeminara IDs: ${invalidTipSeminaraId}`,
      );
    });

    it("should throw an error if multiple invalid IDs are provided", async () => {
      const invalidMestoId1 = "invalid-mesto-1";
      const invalidMestoId2 = "invalid-mesto-2";

      const queryParams = {
        mesta: [invalidMestoId1, invalidMestoId2],
      };
      const pretraga = { naziv: "Test Pretraga" };

      await expect(savePretraga(queryParams as any, pretraga)).rejects.toThrow(
        `Invalid mesta IDs: ${invalidMestoId1}, ${invalidMestoId2}`,
      );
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
