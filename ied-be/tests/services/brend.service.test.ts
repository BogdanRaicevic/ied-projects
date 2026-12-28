import { Brend } from "ied-shared";
import { afterEach, describe, expect, it } from "vitest";
import { BrendModel } from "../../src/models/brend.model";
import { getBrend, getBrendovi } from "../../src/services/brend.service";

const brend = (sifra: Brend, pdvObveznik = true) => ({
  sifra,
  naziv: sifra,
  kontaktTelefoni: [],
  pib: 100000000,
  maticniBroj: 10000000,
  tekuciRacuni: [`${sifra}-racun`],
  pdvObveznik,
});

describe("brend.service", () => {
  afterEach(async () => {
    await BrendModel.deleteMany({});
  });

  it("lists brendovi in the order they were added", async () => {
    await BrendModel.create(brend(Brend.BS));
    await BrendModel.create(brend(Brend.IED));

    const sifre = (await getBrendovi()).map(({ sifra }) => sifra);

    expect(sifre).toEqual([Brend.BS, Brend.IED]);
  });

  it("returns one brend by sifra", async () => {
    await BrendModel.create(brend(Brend.PERMANENT, false));

    expect(await getBrend(Brend.PERMANENT)).toMatchObject({
      sifra: Brend.PERMANENT,
      pdvObveznik: false,
      tekuciRacuni: ["permanent-racun"],
    });
  });

  it("throws when the brend is not in the database", async () => {
    await expect(getBrend(Brend.IED)).rejects.toThrow('Brend "ied" is missing');
  });
});
