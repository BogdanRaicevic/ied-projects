import { NEGACIJA, type ParametriPretrage } from "ied-shared";
import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import {
  exportSearchedZaposleniData,
  search,
} from "../../src/services/firma.service";

const T1 = new Types.ObjectId();
const T2 = new Types.ObjectId();
const S1 = new Types.ObjectId();
const S2 = new Types.ObjectId();
const ALFA = new Types.ObjectId();
const BETA = new Types.ObjectId();
const GAMA = new Types.ObjectId();
const ANA = new Types.ObjectId();
const BOJAN = new Types.ObjectId();
const GOCA = new Types.ObjectId();

const nazivi = async (params: ParametriPretrage) =>
  (await search(params)).firmas.map((f) => f.naziv_firme);
const imena = async (params: ParametriPretrage) =>
  (await exportSearchedZaposleniData(params)).map((z) => z.imePrezime).sort();

const DEVELOPER = new Types.ObjectId().toString();
const DIREKTOR = new Types.ObjectId().toString();

describe("firma.service seminar and negation filters", () => {
  beforeAll(async () => {
    await Firma.create([
      {
        _id: ALFA,
        naziv_firme: "Alfa",
        zaposleni: [
          {
            _id: ANA,
            ime: "Ana",
            prezime: "A",
            radno_mesto: DEVELOPER,
            e_mail: "ana@x.rs",
          },
          {
            ime: "Aca",
            prezime: "A",
            radno_mesto: DIREKTOR,
            e_mail: "aca@x.rs",
          },
        ],
      },
      {
        _id: BETA,
        naziv_firme: "Beta",
        zaposleni: [
          {
            _id: BOJAN,
            ime: "Bojan",
            prezime: "B",
            radno_mesto: DEVELOPER,
            e_mail: "bojan@x.rs",
          },
        ],
      },
      {
        _id: GAMA,
        naziv_firme: "Gama",
        zaposleni: [
          {
            _id: GOCA,
            ime: "Goca",
            prezime: "G",
            radno_mesto: DIREKTOR,
            e_mail: "goca@x.rs",
          },
          { ime: "Gaga", radno_mesto: DIREKTOR, e_mail: "gaga@x.rs" },
        ],
      },
    ]);
    const prijava = (
      firma_id: Types.ObjectId,
      firma_naziv: string,
      zaposleni_id: Types.ObjectId,
    ) => ({ firma_id, firma_naziv, zaposleni_id });
    await Seminar.create([
      {
        _id: S1,
        naziv: "S1",
        tipSeminara: T1,
        prijave: [prijava(ALFA, "Alfa", ANA)],
      },
      {
        _id: S2,
        naziv: "S2",
        tipSeminara: T2,
        prijave: [prijava(BETA, "Beta", BOJAN), prijava(GAMA, "Gama", GOCA)],
      },
    ]);
  });

  describe("search", () => {
    it("returns only firme matching both the seminar and the seminar type", async () => {
      expect(
        await nazivi({
          seminari: [S2.toString()],
          tipoviSeminara: [T2.toString()],
        }),
      ).toEqual(["Beta", "Gama"]);
      expect(
        await nazivi({
          seminari: [S2.toString()],
          tipoviSeminara: [T1.toString()],
        }),
      ).toEqual([]);
    });

    it("with NOT Developer returns firme that have at least one non-Developer", async () => {
      expect(
        await nazivi({
          radnaMesta: [DEVELOPER],
          negacije: [NEGACIJA.radnoMesto],
        }),
      ).toEqual(["Alfa", "Gama"]);
    });
  });

  describe("zaposleni export", () => {
    it("with a seminar exports only zaposleni registered for it", async () => {
      expect(await imena({ seminari: [S2.toString()] })).toEqual([
        "Bojan B",
        "Goca G",
      ]);
    });

    it("with NOT seminar exports zaposleni of firme that didn't attend it", async () => {
      expect(
        await imena({
          seminari: [S2.toString()],
          negacije: [NEGACIJA.seminar],
        }),
      ).toEqual(["Aca A", "Ana A"]);
    });

    it("exports a zaposleni without prezime under the first name alone", async () => {
      expect(await imena({ radnaMesta: [DIREKTOR] })).toEqual([
        "Aca A",
        "Gaga",
        "Goca G",
      ]);
    });

    it("with NOT Developer exports no Developer, even from firme that also have other zaposleni", async () => {
      expect(
        await imena({
          radnaMesta: [DEVELOPER],
          negacije: [NEGACIJA.radnoMesto],
        }),
      ).toEqual(["Aca A", "Gaga", "Goca G"]);
    });
  });
});
