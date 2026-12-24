import { MAILING_STATUS } from "ied-shared";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { search, searchZaposleni } from "../../src/services/firma.service";

const { SUBSCRIBED, UNSUBSCRIBED, HARD_BOUNCE } = MAILING_STATUS;
const defaultFilters = {
  firmaMailingStatus: [SUBSCRIBED],
  zaposleniMailingStatus: [SUBSCRIBED],
};

describe("firma.service searchZaposleni", () => {
  beforeAll(() =>
    Firma.create([
      {
        naziv_firme: "Beta",
        e_mail: "beta@example.com",
        telefon: "011111",
        zaposleni: [
          { ime: "Bogdan", prezime: "Zorić", e_mail: "zoric@example.com" },
          { ime: "Ana", prezime: "Anić", e_mail: "ana@example.com" },
          { ime: "Bogdan", prezime: "Babić" },
          {
            ime: "Bogdan",
            prezime: "Odjavljen",
            e_mail: "odjavljen@example.com",
            mailing_status: UNSUBSCRIBED,
          },
        ],
      },
      {
        naziv_firme: "Alfa",
        zaposleni: [{ ime: "Mira", prezime: "Bogdanović" }],
      },
      {
        naziv_firme: "Alfa",
        zaposleni: [
          { ime: "Bogdan", prezime: "Alić" },
          { ime: "Bogdan", prezime: "Perić" },
        ],
      },
      {
        naziv_firme: "Bounced",
        e_mail: "bounced@example.com",
        mailing_status: HARD_BOUNCE,
        zaposleni: [
          { ime: "Bogdan", prezime: "Bora", e_mail: "bora@example.com" },
        ],
      },
      { naziv_firme: "Prazna" },
    ]),
  );

  const prezimena = async (...args: Parameters<typeof searchZaposleni>) =>
    (await searchZaposleni(...args)).zaposleni.map((z) => z.prezime);

  it("a name search lists the same firme as the firma search", async () => {
    const params = { ...defaultFilters, imePrezime: "Bogdan" };
    const { firmas } = await search(params);
    const { zaposleni, totalDocuments } = await searchZaposleni(params);

    expect(firmas).toHaveLength(3);
    expect(new Set(zaposleni.map((z) => String(z.firma_id)))).toEqual(
      new Set(firmas.map((f) => String(f._id))),
    );
    expect(totalDocuments).toBe(5);
  });

  it("lists only the matching people, not their colleagues", async () => {
    expect(
      await prezimena({
        ...defaultFilters,
        imePrezime: "Bogdan",
        imeFirme: "Beta",
      }),
    ).toEqual(["Babić", "Zorić"]);
  });

  it("returns the firma contact next to the person's own", async () => {
    const { zaposleni } = await searchZaposleni({ imePrezime: "Zorić" });

    expect(zaposleni).toMatchObject([
      {
        e_mail: "zoric@example.com",
        firma_naziv: "Beta",
        firma_email: "beta@example.com",
        firma_telefon: "011111",
      },
    ]);
  });

  it("hides people of a firma that the firma status filter hides", async () => {
    expect(await prezimena(defaultFilters)).not.toContain("Bora");
    expect(
      await prezimena({ ...defaultFilters, firmaMailingStatus: [] }),
    ).toContain("Bora");
  });

  it("keeps colleagues together when two firme share a name", async () => {
    const { zaposleni } = await searchZaposleni({ imeFirme: "Alfa" });
    const ids = zaposleni.map((z) => String(z.firma_id));

    expect(ids).toHaveLength(3);
    expect(ids.filter((id, i) => id !== ids[i - 1])).toHaveLength(2);
  });

  it("pages through everyone once, in the same order", async () => {
    const all = await prezimena({});
    const pages = await Promise.all(
      [0, 1, 2, 3].map((page) => prezimena({}, page, 3)),
    );

    expect(all).toHaveLength(8);
    expect(pages.flat()).toEqual(all);
    expect(pages.map((p) => p.length)).toEqual([3, 3, 2, 0]);
  });

  it("a seminar filter lists only the people registered for it", async () => {
    const firma = await Firma.findOne({ naziv_firme: "Beta" }).orFail();
    const ana = firma.zaposleni.find((z) => z.ime === "Ana")!;
    const seminar = await Seminar.create({
      naziv: "PDV",
      datumi: [new Date()],
      prijave: [
        {
          firma_id: firma._id,
          firma_naziv: "Beta",
          zaposleni_id: ana._id,
          prisustvo: "online",
        },
      ],
    });

    expect(await prezimena({ seminari: [String(seminar._id)] })).toEqual([
      "Anić",
    ]);
  });

  it("returns an empty page when nothing matches", async () => {
    expect(await searchZaposleni({ imePrezime: "Nepostojeći" })).toEqual({
      zaposleni: [],
      totalDocuments: 0,
    });
  });
});
