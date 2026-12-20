import {
  MAILING_STATUS,
  type MailingStatus,
  type ParametriPretrage,
} from "ied-shared";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Mesto } from "../../src/models/mesto.model";
import { Seminar } from "../../src/models/seminar.model";
import { TipSeminara } from "../../src/models/tip_seminara.model";
import * as firmaService from "../../src/services/firma.service";
import staticTestData from "../fixtures/staticTestData.json";

vi.mock("../../src/services/email_suppression.service", () => ({
  isEmailSuppressed: vi.fn().mockResolvedValue(null),
}));

const ALL_STATUSES: MailingStatus[] = [
  MAILING_STATUS.SUBSCRIBED,
  MAILING_STATUS.UNSUBSCRIBED,
  MAILING_STATUS.HARD_BOUNCE,
  MAILING_STATUS.SPAM_COMPLAINT,
];
const countFirme = (statusi: string[]) =>
  staticTestData.firme.filter((f) => statusi.includes(f.mailing_status)).length;
const countFirmeWithZaposleni = (statusi: string[]) =>
  staticTestData.firme.filter((f) =>
    f.zaposleni.some((z) => statusi.includes(z.mailing_status)),
  ).length;

const developerId = staticTestData.radnaMesta.find(
  (r) => r.radno_mesto === "Developer",
)!._id;

const delatnostId = (name: string) =>
  staticTestData.delatnosti.find((d) => d.delatnost === name)!._id;

const tipFirmeId = (name: string) =>
  staticTestData.tipoviFirme.find((t) => t.tip_firme === name)!._id;

describe("firma.service search", () => {
  const beogradMestoId = staticTestData.mesta.find(
    (m) => m.naziv_mesto === "Beograd",
  )!._id;

  beforeAll(async () => {
    await Mesto.insertMany(staticTestData.mesta);
    await TipSeminara.insertMany(staticTestData.tipoviSeminara);
    await Firma.insertMany(staticTestData.firme);
    await Seminar.insertMany(staticTestData.seminari);
  });

  describe("simple search over FIRMA", () => {
    it("should find ALL firmas, no filters", async () => {
      const result = await firmaService.search({});
      expect(result.totalDocuments).toBe(staticTestData.firme.length);
      expect(result.firmas).toHaveLength(
        Math.min(50, staticTestData.firme.length),
      );
    });

    it("should filter by MESTA", async () => {
      const queryParameters: ParametriPretrage = { mesta: [beogradMestoId] };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it("should filter by DELATNOSTI", async () => {
      const queryParameters: ParametriPretrage = {
        delatnosti: [delatnostId("IT")],
      };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it("should filter by TIPOVI FIRME", async () => {
      const queryParameters: ParametriPretrage = {
        tipoviFirme: [tipFirmeId("DOO")],
      };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it("should filter by VELICINE FIRMI", async () => {
      const queryParameters: ParametriPretrage = { velicineFirme: ["mala"] };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it("should filter by STANJA FIRME", async () => {
      const queryParameters: ParametriPretrage = { stanjaFirme: ["aktivna"] };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it.each<[string, MailingStatus[], number]>([
      [
        "one",
        [MAILING_STATUS.SUBSCRIBED],
        countFirme([MAILING_STATUS.SUBSCRIBED]),
      ],
      [
        "several",
        [MAILING_STATUS.UNSUBSCRIBED, MAILING_STATUS.HARD_BOUNCE],
        countFirme([MAILING_STATUS.UNSUBSCRIBED, MAILING_STATUS.HARD_BOUNCE]),
      ],
      ["none (no filter)", [], staticTestData.firme.length],
      ["all four (no filter)", ALL_STATUSES, staticTestData.firme.length],
    ])(
      "should filter by firma MAILING STATUS: %s",
      async (_, statusi, expected) => {
        const result = await firmaService.search({
          firmaMailingStatus: statusi,
        });

        expect(result.totalDocuments).toBe(expected);
      },
    );

    it("should search by text in NAZIV FIRME", async () => {
      const queryParameters: ParametriPretrage = { imeFirme: "as" };
      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });
  });

  describe("Zaposleni related search", () => {
    it.each<[string, MailingStatus[], number]>([
      [
        "one",
        [MAILING_STATUS.UNSUBSCRIBED],
        countFirmeWithZaposleni([MAILING_STATUS.UNSUBSCRIBED]),
      ],
      [
        "several",
        [MAILING_STATUS.SUBSCRIBED, MAILING_STATUS.SPAM_COMPLAINT],
        countFirmeWithZaposleni([
          MAILING_STATUS.SUBSCRIBED,
          MAILING_STATUS.SPAM_COMPLAINT,
        ]),
      ],
      ["none (no filter)", [], staticTestData.firme.length],
      ["all four (no filter)", ALL_STATUSES, staticTestData.firme.length],
    ])(
      "should filter by zaposleni MAILING STATUS: %s",
      async (_, statusi, expected) => {
        const result = await firmaService.search({
          zaposleniMailingStatus: statusi,
        });

        expect(result.totalDocuments).toBe(expected);
      },
    );

    it("should filter by RADNA MESTA", async () => {
      const queryParameters: ParametriPretrage = {
        radnaMesta: [developerId],
      };

      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
      expect(result.totalDocuments).toBeLessThan(staticTestData.firme.length);
    });

    it("should find firmas where zaposleni match criteria", async () => {
      const queryParameters: ParametriPretrage = {
        radnaMesta: [developerId],
        imePrezime: "Al",
      };

      const result = await firmaService.search(queryParameters);

      // Count expected results from static data
      const expectedCount = staticTestData.firme.filter((firma) =>
        firma.zaposleni?.some(
          (z) =>
            z.radno_mesto === developerId &&
            (z.ime.startsWith("Al") || z.prezime.startsWith("Al")),
        ),
      ).length;

      expect(result.totalDocuments).toBe(expectedCount);
    });
  });

  describe("complex combined filters", () => {
    it("should combine multiple filters", async () => {
      const queryParameters: ParametriPretrage = {
        mesta: [beogradMestoId],
        delatnosti: [delatnostId("IT")],
        tipoviFirme: [tipFirmeId("JP")],
      };

      const result = await firmaService.search(queryParameters);
      expect(result.totalDocuments).toBe(0);
    });

    it("should combine seminar filter with firma filters", async () => {
      const seminarId = staticTestData.seminari[0]!._id.toString();
      const queryParameters: ParametriPretrage = {
        seminari: [seminarId],
        tipoviFirme: [tipFirmeId("DOO"), tipFirmeId("AD")],
        stanjaFirme: ["aktivna"],
      };

      const result = await firmaService.search(queryParameters);
      expect(result.totalDocuments).toBe(1);
    });
  });

  describe("seminar-related search with seeded data", () => {
    const seminarId = staticTestData.seminari[0]!._id.toString();
    it("should filter by SEMINARI - firmas with prijave on specific seminar", async () => {
      const queryParameters: ParametriPretrage = {
        seminari: [seminarId],
      };

      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBe(15);
    });

    it("should filter by multiple SEMINARI", async () => {
      const seminarIds = staticTestData.seminari
        .slice(0, 3)
        .map((s) => s._id.toString());
      const queryParameters: ParametriPretrage = { seminari: seminarIds };

      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBeGreaterThan(0);
    });

    it("should filter by TIP_SEMINARA", async () => {
      const tipSeminaraId =
        staticTestData.tipoviSeminara[0]?._id.toString() || "";
      const queryParameters: ParametriPretrage = {
        tipoviSeminara: [tipSeminaraId],
      };

      const result = await firmaService.search(queryParameters);

      // Should find firmas that have prijave on seminars of this type
      expect(result.totalDocuments).toBeGreaterThan(0);
    });

    it("should return 0 results for non-existent seminar", async () => {
      const fakeId = "612e3c4f1c4ae5b6f0d9f999";
      const queryParameters: ParametriPretrage = { seminari: [fakeId] };

      const result = await firmaService.search(queryParameters);

      expect(result.totalDocuments).toBe(0);
    });

    it("should combine SEMINARI filter with other filters", async () => {
      const queryParameters: ParametriPretrage = {
        seminari: [seminarId],
        mesta: [beogradMestoId],
      };

      const result = await firmaService.search(queryParameters);

      // Result should be subset of seminar-only filter
      const seminarOnlyResult = await firmaService.search({
        seminari: [seminarId],
      });

      expect(result.totalDocuments).toBeLessThanOrEqual(
        seminarOnlyResult.totalDocuments,
      );
    });
  });
});
