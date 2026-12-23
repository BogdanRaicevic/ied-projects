import { faker } from "@faker-js/faker";
import { MAILING_STATUS } from "ied-shared";
import { Types } from "mongoose";
import {
  Delatnost,
  type DelatnostType,
} from "../../src/models/delatnosti.model";
import type { FirmaType } from "../../src/models/firma.model";
import { Mesto, type MestoType } from "../../src/models/mesto.model";
import { Pretrage, type PretrageType } from "../../src/models/pretrage.model";
import {
  RadnoMesto,
  type RadnoMestoType,
} from "../../src/models/radno_mesto.model";
import { Seminar, type SeminarType } from "../../src/models/seminar.model";
import {
  StanjeFirme,
  type StanjeFirmeType,
} from "../../src/models/stanje_firme.model";
import { TipFirme, type TipFirmeType } from "../../src/models/tip_firme.model";
import {
  TipSeminara,
  type TipSeminaraType,
} from "../../src/models/tip_seminara.model";
import {
  VelicineFirmi,
  type VelicineFirmiType,
} from "../../src/models/velicina_firme.model";
import type { Zaposleni } from "../../src/models/zaposleni.model";
import * as firmaService from "../../src/services/firma.service";

// Seed faker for reproducible tests (all data including ObjectIds is deterministic)
faker.seed(12345);

function deterministicObjectId(): Types.ObjectId {
  return new Types.ObjectId(faker.database.mongodbObjectId());
}

export const TEST_DATA_CONFIG = {
  FIRMAS_COUNT: 50,
  ZAPOSLENI_MIN: 1,
  ZAPOSLENI_MAX: 8,
  SEMINARS_COUNT: 10,
  PRIJAVE_PER_SEMINAR_MIN: 5,
  PRIJAVE_PER_SEMINAR_MAX: 20,
  MESTA: [
    "Beograd",
    "Novi Sad",
    "Niš",
    "Kragujevac",
    "Subotica",
    "Čačak",
    "Leskovac",
    "Kraljevo",
  ],
  DELATNOSTI: [
    "IT",
    "Trgovina",
    "Proizvodnja",
    "Usluge",
    "Građevinarstvo",
    "Saobraćaj",
    "Obrazovanje",
  ],
  TIP_FIRME: ["DOO", "AD", "Preduzetnik", "JP"],
  TIP_SEMINARA: ["BZR", "SKJ", "HR"],
  VELICINA_FIRME: ["mala", "mikro", "srednja", "velika"],
  STANJE_FIRME: ["aktivna", "blokada", "stecaj"],
  RADNA_MESTA: [
    "Developer",
    "Manager",
    "Designer",
    "HR",
    "Sales",
    "Support",
    "Direktor",
    "Administrator",
    "nema",
  ],
  PRISUSTVO: ["online", "offline"] as const,
  VRSTA_PRIJAVE: ["telefon", "email", "drustvene_mreze"] as const,
};

// Types for seeded data references

export type SeededData = {
  tipoviSeminara: TipSeminaraType[];
  seminari: SeminarType[];
  firme: FirmaType[];
  mesta: MestoType[];
  delatnosti: DelatnostType[];
  tipoviFirme: TipFirmeType[];
  velicineFirme: VelicineFirmiType[];
  stanjaFirme: StanjeFirmeType[];
  radnaMesta: RadnoMestoType[];
  pretrage: PretrageType[];
};

function generateZaposleni(overrides: any = {}) {
  return {
    _id: deterministicObjectId(),
    ime: faker.person.firstName(),
    prezime: faker.person.lastName(),
    telefon: faker.phone.number({ style: "human" }),
    e_mail: faker.internet.email().toLowerCase(),
    mailing_status: faker.datatype.boolean()
      ? MAILING_STATUS.SUBSCRIBED
      : MAILING_STATUS.UNSUBSCRIBED,
    ...overrides,
  };
}

function generateFirma(mesta: MestoType[], overrides: any = {}) {
  const naziv_firme = faker.company.name();
  const adresa = faker.location.streetAddress();
  const PIB = faker.string.numeric(9);
  const telefon = faker.phone.number({ style: "human" });
  const e_mail = faker.internet.email().toLowerCase();
  const selectedMesto = faker.helpers.arrayElement(mesta);

  return {
    _id: deterministicObjectId(),
    naziv_firme,
    adresa,
    PIB,
    telefon,
    e_mail,
    velicina_firme: faker.helpers.arrayElement(TEST_DATA_CONFIG.VELICINA_FIRME),
    stanje_firme: faker.helpers.arrayElement(TEST_DATA_CONFIG.STANJE_FIRME),
    mailing_status: faker.datatype.boolean()
      ? MAILING_STATUS.SUBSCRIBED
      : MAILING_STATUS.UNSUBSCRIBED,
    mesto: selectedMesto._id,
    ...overrides,
  };
}

function generateSeminar(tipSeminaraId: Types.ObjectId, overrides: any = {}) {
  return {
    _id: deterministicObjectId(),
    naziv: faker.company.catchPhrase(),
    predavac: faker.person.fullName(),
    lokacija: faker.location.city(),
    offlineCena: faker.number.int({ min: 5000, max: 50000 }),
    onlineCena: faker.number.int({ min: 3000, max: 30000 }),
    datum: faker.date.between({ from: "2024-01-01", to: "2026-12-31" }),
    detalji: faker.lorem.paragraph(),
    tipSeminara: tipSeminaraId,
    prijave: [],
    ...overrides,
  };
}

function generatePrijava(
  firma: FirmaType,
  zaposleni: Zaposleni,
): SeminarType["prijave"][0] {
  return {
    _id: deterministicObjectId(),
    firma_id: firma._id,
    firma_naziv: firma.naziv_firme,
    firma_email: firma.e_mail || "",
    firma_telefon: firma.telefon || "",
    zaposleni_id: zaposleni._id,
    zaposleni_ime: zaposleni.ime || "",
    zaposleni_prezime: zaposleni.prezime || "",
    zaposleni_email: zaposleni.e_mail || "",
    zaposleni_telefon: zaposleni.telefon || "",
    prisustvo: faker.helpers.arrayElement(TEST_DATA_CONFIG.PRISUSTVO),
    vrsta_prijave: faker.helpers.arrayElement(TEST_DATA_CONFIG.VRSTA_PRIJAVE),
  };
}

// Comprehensive seed function that creates interconnected data
export async function seedTestDatabase(): Promise<SeededData> {
  const seededData: SeededData = {
    tipoviSeminara: [],
    seminari: [],
    firme: [],
    mesta: [],
    delatnosti: [],
    tipoviFirme: [],
    velicineFirme: [],
    stanjaFirme: [],
    radnaMesta: [],
    pretrage: [],
  };

  // 0. Seed lookup tables first
  // Mesta
  const postanskiBrojevi = [
    "11000",
    "21000",
    "18000",
    "34000",
    "24000",
    "32000",
    "16000",
    "36000",
  ];
  for (let i = 0; i < TEST_DATA_CONFIG.MESTA.length; i++) {
    const mesto = await Mesto.create({
      _id: deterministicObjectId(),
      naziv_mesto: TEST_DATA_CONFIG.MESTA[i]!,
      postanski_broj: postanskiBrojevi[i] || `${10000 + i}`,
      ID_mesto: i + 1,
    });
    seededData.mesta.push(mesto.toObject());
  }

  // Delatnosti
  for (const delatnostName of TEST_DATA_CONFIG.DELATNOSTI) {
    const delatnost = await Delatnost.create({
      _id: deterministicObjectId(),
      delatnost: delatnostName,
    });
    seededData.delatnosti.push(delatnost.toObject());
  }

  // Tipovi Firme
  for (const tipName of TEST_DATA_CONFIG.TIP_FIRME) {
    const tip = await TipFirme.create({
      _id: deterministicObjectId(),
      tip_firme: tipName,
    });
    seededData.tipoviFirme.push(tip.toObject());
  }

  // Velicine Firme
  for (let i = 0; i < TEST_DATA_CONFIG.VELICINA_FIRME.length; i++) {
    const velicina = await VelicineFirmi.create({
      _id: deterministicObjectId(),
      ID_velicina_firme: i + 1,
      velicina_firme: TEST_DATA_CONFIG.VELICINA_FIRME[i]!,
    });
    seededData.velicineFirme.push(velicina.toObject());
  }

  // Stanja Firme
  for (const stanjeName of TEST_DATA_CONFIG.STANJE_FIRME) {
    const stanje = await StanjeFirme.create({
      _id: deterministicObjectId(),
      stanje_firme: stanjeName,
    });
    seededData.stanjaFirme.push(stanje.toObject());
  }

  // Radna Mesta
  for (const radnoMestoName of TEST_DATA_CONFIG.RADNA_MESTA) {
    const radnoMesto = await RadnoMesto.create({
      _id: deterministicObjectId(),
      radno_mesto: radnoMestoName,
    });
    seededData.radnaMesta.push(radnoMesto.toObject());
  }

  // 1. Create TipSeminara records
  for (const tipName of TEST_DATA_CONFIG.TIP_SEMINARA) {
    const tip = await TipSeminara.create({
      _id: deterministicObjectId(),
      tipSeminara: tipName,
    });
    seededData.tipoviSeminara.push(tip.toObject());
  }

  // 2. Create Firmas with Zaposleni
  for (let i = 0; i < TEST_DATA_CONFIG.FIRMAS_COUNT; i++) {
    const firmaData = generateFirma(seededData.mesta, {
      tip_firme: faker.helpers.arrayElement(seededData.tipoviFirme)._id,
      delatnost: faker.helpers.arrayElement(seededData.delatnosti)._id,
    });
    const firma = await firmaService.create(firmaData);

    // Add random number of zaposleni
    const zaposleniCount = faker.number.int({
      min: TEST_DATA_CONFIG.ZAPOSLENI_MIN,
      max: TEST_DATA_CONFIG.ZAPOSLENI_MAX,
    });

    let updatedFirma = firma;
    for (let j = 0; j < zaposleniCount; j++) {
      const zaposleniData = generateZaposleni({
        radno_mesto: faker.helpers.arrayElement(seededData.radnaMesta)._id,
      });
      updatedFirma = (await firmaService.createZaposleni(
        firma._id.toString(),
        zaposleniData as any,
      )) as FirmaType;
    }

    seededData.firme.push(updatedFirma);
  }

  // 3. Create Seminars with random tipSeminara
  for (let i = 0; i < TEST_DATA_CONFIG.SEMINARS_COUNT; i++) {
    const randomTip = faker.helpers.arrayElement(seededData.tipoviSeminara);
    const seminarData = generateSeminar(randomTip._id);
    const seminar = await Seminar.create(seminarData);

    seededData.seminari.push(seminar.toObject());
  }

  // 4. Create Prijave - link random zaposleni from random firmas to seminars
  for (const seminar of seededData.seminari) {
    const prijaveCount = faker.number.int({
      min: TEST_DATA_CONFIG.PRIJAVE_PER_SEMINAR_MIN,
      max: TEST_DATA_CONFIG.PRIJAVE_PER_SEMINAR_MAX,
    });

    const prijave: SeminarType["prijave"] = [];

    // Select random firmas for this seminar's prijave
    const selectedFirmas = faker.helpers.arrayElements(
      seededData.firme.filter((f) => f.zaposleni && f.zaposleni.length > 0),
      Math.min(prijaveCount, seededData.firme.length),
    );

    for (const firma of selectedFirmas) {
      if (!firma.zaposleni || firma.zaposleni.length === 0) continue;

      // Select a random zaposleni from this firma
      const zaposleni = faker.helpers.arrayElement(firma.zaposleni);

      const prijava = generatePrijava(firma, zaposleni);
      prijave.push(prijava);
    }

    // Update seminar with prijave
    await Seminar.findByIdAndUpdate(seminar._id, { prijave });
  }

  // Refresh seminari data after adding prijave
  seededData.seminari = await Seminar.find({}).lean();

  // 5. Create Pretrage
  for (let i = 0; i < 5; i++) {
    const pretraga = await Pretrage.create({
      _id: deterministicObjectId(),
      nazivPretrage: faker.word.words(3),
      mesta: faker.helpers.arrayElements(seededData.mesta, 2).map((m) => m._id),
      delatnosti: faker.helpers
        .arrayElements(seededData.delatnosti, 2)
        .map((d) => d._id),
      tipoviSeminara: faker.helpers
        .arrayElements(seededData.tipoviSeminara, 2)
        .map((t) => t._id),
    });
    seededData.pretrage.push(pretraga.toObject());
  }

  return seededData;
}
