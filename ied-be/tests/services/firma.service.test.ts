import { ContactTypes } from "ied-shared";
import mongoose from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Delatnost } from "../../src/models/delatnosti.model";
import { Firma } from "../../src/models/firma.model";
import { Mesto } from "../../src/models/mesto.model";
import { RadnoMesto } from "../../src/models/radno_mesto.model";
import { TipFirme } from "../../src/models/tip_firme.model";
import * as firmaService from "../../src/services/firma.service";
import { formatToLocalDate } from "../../src/utils/docx.utils";

const mestoId = new mongoose.Types.ObjectId();
const developerId = new mongoose.Types.ObjectId();
const direktorId = new mongoose.Types.ObjectId();
const dooId = new mongoose.Types.ObjectId();
const itId = new mongoose.Types.ObjectId();

describe("firma.service", () => {
  const sampleFirmaData = {
    naziv_firme: "Test Firma d.o.o.",
    adresa: "Testna ulica 123",
    PIB: "123456789",
    telefon: "011-123-456",
    e_mail: "test@firma.rs",
    mesto: mestoId.toString(),
    tip_firme: dooId.toString(),
    delatnost: itId.toString(),
    velicina_firme: "mala",
    stanje_firme: "aktivna",
  };

  beforeAll(async () => {
    await Mesto.create({
      _id: mestoId,
      naziv_mesto: "Beograd",
      postanski_broj: "11000",
    });
    await RadnoMesto.insertMany([
      { _id: developerId, radno_mesto: "Developer" },
      { _id: direktorId, radno_mesto: "Direktor" },
    ]);
    await TipFirme.create({ _id: dooId, tip_firme: "DOO" });
    await Delatnost.create({ _id: itId, delatnost: "IT" });
  });

  describe("create", () => {
    it("should create a new firma", async () => {
      const result = await firmaService.create(sampleFirmaData);

      expect(result).toBeDefined();
      expect(result.naziv_firme).toBe(sampleFirmaData.naziv_firme);
      expect(result.e_mail).toBe(sampleFirmaData.e_mail);
      expect(result.PIB).toBe(sampleFirmaData.PIB);
      expect(result._id).toBeDefined();
    });

    it("stores no mesto when it is empty or no longer exists", async () => {
      const withBeograd = await firmaService.create(sampleFirmaData);
      const empty = await firmaService.create({
        ...sampleFirmaData,
        mesto: "",
      });
      const deleted = await firmaService.create({
        ...sampleFirmaData,
        mesto: new mongoose.Types.ObjectId().toString(),
      });

      expect(withBeograd.mesto).toEqual(mestoId);
      expect(empty.mesto).toBeNull();
      expect(deleted.mesto).toBeNull();
    });

    it("should persist firma to database", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const found = await firmaService.findFirmaById(created._id.toString());
      expect(found).toBeDefined();
      expect(found?.naziv_firme).toBe(sampleFirmaData.naziv_firme);
    });

    it("stores the 'nema' tip firme when it is empty or no longer exists", async () => {
      const deletedId = new mongoose.Types.ObjectId().toString();

      const withDoo = await firmaService.create(sampleFirmaData);
      const empty = await firmaService.create({
        ...sampleFirmaData,
        tip_firme: "",
      });
      const deleted = await firmaService.create({
        ...sampleFirmaData,
        tip_firme: deletedId,
      });

      const nema = await TipFirme.findOne({ tip_firme: "nema" });
      expect(withDoo.tip_firme).toEqual(dooId);
      expect(empty.tip_firme).toEqual(nema?._id);
      expect(deleted.tip_firme).toEqual(nema?._id);
    });

    it("stores the 'nema' delatnost when it is empty or no longer exists", async () => {
      const withIt = await firmaService.create(sampleFirmaData);
      const empty = await firmaService.create({
        ...sampleFirmaData,
        delatnost: "",
      });
      const deleted = await firmaService.create({
        ...sampleFirmaData,
        delatnost: new mongoose.Types.ObjectId().toString(),
      });

      const nema = await Delatnost.findOne({ delatnost: "nema" });
      expect(withIt.delatnost).toEqual(itId);
      expect(empty.delatnost).toEqual(nema?._id);
      expect(deleted.delatnost).toEqual(nema?._id);
    });
  });

  describe("findById", () => {
    it("should find firma by id", async () => {
      const created = await firmaService.create(sampleFirmaData);
      const found = await firmaService.findFirmaById(created._id.toString());

      expect(found).toBeDefined();
      expect(found?.naziv_firme).toBe(sampleFirmaData.naziv_firme);
    });

    it("returns the mesto id, not the populated row", async () => {
      const created = await firmaService.create(sampleFirmaData);
      const found = await firmaService.findFirmaById(created._id.toString());

      expect(found?.mesto).toEqual(mestoId);
    });

    it("should throw a 404 for non-existent id", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(firmaService.findFirmaById(fakeId)).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe("updateById", () => {
    it("should update firma fields", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const updated = await firmaService.updateFirmaById(
        created._id.toString(),
        {
          naziv_firme: "Updated Firma Name",
          telefon: "011-999-999",
        },
      );

      expect(updated).toBeDefined();
      expect(updated?.naziv_firme).toBe("Updated Firma Name");
      expect(updated?.telefon).toBe("011-999-999");
      // Other fields should remain unchanged
      expect(updated?.e_mail).toBe(sampleFirmaData.e_mail);
      expect(updated?.tip_firme).toEqual(dooId);
      expect(updated?.delatnost).toEqual(itId);
      expect(updated?.mesto).toEqual(mestoId);
    });

    it("changes nothing when no field is sent", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const updated = await firmaService.updateFirmaById(
        created._id.toString(),
        {},
      );

      expect(updated?.naziv_firme).toBe(sampleFirmaData.naziv_firme);
      expect(updated?.mailing_status).toBe(created.mailing_status);
    });

    it("clears mesto when it is sent empty", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const updated = await firmaService.updateFirmaById(
        created._id.toString(),
        { mesto: "" },
      );

      expect(updated?.mesto).toBeNull();
    });

    it("stores the 'nema' tip firme for a tip firme that no longer exists", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const updated = await firmaService.updateFirmaById(
        created._id.toString(),
        { tip_firme: new mongoose.Types.ObjectId().toString() },
      );

      const nema = await TipFirme.findOne({ tip_firme: "nema" });
      expect(updated?.tip_firme).toEqual(nema?._id);
    });

    it("stores the 'nema' delatnost for a delatnost that no longer exists", async () => {
      const created = await firmaService.create(sampleFirmaData);

      const updated = await firmaService.updateFirmaById(
        created._id.toString(),
        { delatnost: new mongoose.Types.ObjectId().toString() },
      );

      const nema = await Delatnost.findOne({ delatnost: "nema" });
      expect(updated?.delatnost).toEqual(nema?._id);
    });

    it("should throw a 404 for non-existent id", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(
        firmaService.updateFirmaById(fakeId, { naziv_firme: "Updated" }),
      ).rejects.toMatchObject({ status: 404 });
    });

    it("rejects Mongo operators sent in the body and leaves the firma unchanged", async () => {
      const created = await firmaService.create(sampleFirmaData);

      await expect(
        firmaService.updateFirmaById(created._id.toString(), {
          $unset: { telefon: 1 },
        } as never),
      ).rejects.toThrow();

      const found = await firmaService.findFirmaById(created._id.toString());
      expect(found?.telefon).toBe(sampleFirmaData.telefon);
    });
  });

  describe("deleteById", () => {
    it("should delete firma by id", async () => {
      const created = await firmaService.create(sampleFirmaData);
      const deleted = await firmaService.deleteFirmaById(
        created._id.toString(),
      );

      expect(deleted).toBeDefined();
      expect(deleted?._id.toString()).toBe(created._id.toString());

      // Verify it's actually deleted
      expect(await Firma.findById(created._id)).toBeNull();
    });

    it("should throw a 404 for non-existent id", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(firmaService.deleteFirmaById(fakeId)).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe("createZaposleni", () => {
    it("should add zaposleni to firma", async () => {
      const firma = await firmaService.create(sampleFirmaData);

      const zaposleniData = {
        ime: "Petar",
        prezime: "Petrovic",
        radno_mesto: developerId.toString(),
        telefon: "064-123-456",
        e_mail: "petar@firma.rs",
      };

      const updated = await firmaService.createZaposleni(
        firma._id.toString(),
        zaposleniData as any,
      );

      expect(updated).toBeDefined();
      expect(updated?.zaposleni).toHaveLength(1);
      expect(updated?.zaposleni[0]?.ime).toBe("Petar");
      expect(updated?.zaposleni[0]?.prezime).toBe("Petrovic");
    });

    it("should set radno_mesto to the 'nema' row if empty string", async () => {
      const firma = await firmaService.create(sampleFirmaData);

      const zaposleniData = {
        ime: "Marko",
        prezime: "Markovic",
        radno_mesto: "",
        telefon: "064-111-222",
        e_mail: "marko@firma.rs",
      };

      const updated = await firmaService.createZaposleni(
        firma._id.toString(),
        zaposleniData as any,
      );

      const nema = await RadnoMesto.findOne({ radno_mesto: "nema" });
      expect(updated?.zaposleni[0]?.radno_mesto).toEqual(nema?._id);
    });
  });

  describe("updateZaposleni", () => {
    const withTwoZaposleni = () =>
      firmaService.create({
        ...sampleFirmaData,
        komentar: "stari komentar",
        zaposleni: [
          {
            ime: "Ana",
            prezime: "Anić",
            radno_mesto: developerId.toString(),
            e_mail: "ana@firma.rs",
          },
          {
            ime: "Bora",
            prezime: "Borić",
            radno_mesto: direktorId.toString(),
            e_mail: "bora@firma.rs",
          },
        ],
      } as never);

    it("changing only the email keeps the other fields, the _id and the other zaposleni", async () => {
      const firma = await withTwoZaposleni();
      const ana = firma.zaposleni[0]!;

      const updated = await firmaService.updateZaposleni(
        firma._id.toString(),
        ana._id.toString(),
        { e_mail: "nova@firma.rs" },
      );

      expect(updated?.zaposleni[0]).toMatchObject({
        _id: ana._id,
        ime: "Ana",
        prezime: "Anić",
        radno_mesto: developerId,
        e_mail: "nova@firma.rs",
      });
      expect(updated?.zaposleni[1]).toMatchObject({
        _id: firma.zaposleni[1]!._id,
        ime: "Bora",
        e_mail: "bora@firma.rs",
      });
    });
  });

  it("throws a 404 when the zaposleni to update or delete is missing", async () => {
    const firma = await firmaService.create({ naziv_firme: "Bez zaposlenih" });
    const ids = [
      firma._id.toString(),
      new mongoose.Types.ObjectId().toString(),
    ] as const;

    await expect(
      firmaService.updateZaposleni(...ids, { ime: "Ana" }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(firmaService.deleteZaposleni(...ids)).rejects.toMatchObject({
      status: 404,
    });
  });

  describe("updateLastContact", () => {
    const today = formatToLocalDate(new Date());
    const withKomentari = () =>
      Firma.create({
        naziv_firme: "Alfa",
        komentar: "traže popust",
        zaposleni: [
          { ime: "Ana", komentar: "zvati ujutru" },
          { ime: "Bora", komentar: "na odmoru" },
        ],
      });
    const contact = (firmaId: string) => ({
      firmaId,
      userEmail: "prodaja@example.com",
      contactType: ContactTypes.informativni_poziv,
    });

    it("adds the line to the firma and only the chosen zaposleni, and records the contact", async () => {
      const firma = await withKomentari();

      const updated = await firmaService.updateLastContact({
        ...contact(firma._id.toString()),
        komentar: "$cena je visoka",
        zaposleni_id: firma.zaposleni[0]!._id.toString(),
      });

      const line = `\n${today} - $cena je visoka`;
      expect(updated?.komentar).toBe(`traže popust${line}`);
      expect(updated?.zaposleni.map((z) => z.komentar)).toEqual([
        `zvati ujutru${line}`,
        "na odmoru",
      ]);
      expect(updated?.last_contacted).toHaveLength(1);
    });

    it("adds only the date for an empty komentar and nothing without one", async () => {
      const id = (await withKomentari())._id.toString();

      await firmaService.updateLastContact(contact(id));
      const updated = await firmaService.updateLastContact({
        ...contact(id),
        komentar: "",
      });

      expect(updated?.komentar).toBe(`traže popust\n${today}`);
      expect(updated?.last_contacted).toHaveLength(2);
    });

    it("saves nothing when the zaposleni was deleted meanwhile", async () => {
      const firma = await withKomentari();

      await expect(
        firmaService.updateLastContact({
          ...contact(firma._id.toString()),
          komentar: "zvala",
          zaposleni_id: new mongoose.Types.ObjectId().toString(),
        }),
      ).rejects.toMatchObject({ status: 404 });
      const stored = await Firma.findById(firma._id).lean();
      expect(stored?.komentar).toBe("traže popust");
      expect(stored?.last_contacted).toHaveLength(0);
    });
  });

  describe("deleteZaposleni", () => {
    it("should remove zaposleni from firma", async () => {
      const firma = await firmaService.create(sampleFirmaData);

      const zaposleniData = {
        ime: "Jovan",
        prezime: "Jovanovic",
        radno_mesto: direktorId.toString(),
        telefon: "064-333-444",
        e_mail: "jovan@firma.rs",
      };

      const withZaposleni = await firmaService.createZaposleni(
        firma._id.toString(),
        zaposleniData as any,
      );

      const zaposleniId = withZaposleni?.zaposleni[0]?._id.toString();

      const afterDelete = await firmaService.deleteZaposleni(
        firma._id.toString(),
        zaposleniId!,
      );

      expect(afterDelete?.zaposleni).toHaveLength(0);
    });
  });
});
