import { NEGACIJA, type ParametriPretrage } from "ied-shared";
import { Types } from "mongoose";
import { beforeAll, describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Mesto } from "../../src/models/mesto.model";
import { search } from "../../src/services/firma.service";

const BEOGRAD = new Types.ObjectId();
const MLADENOVAC = new Types.ObjectId();
const VELIKA_KRSNA = new Types.ObjectId();
const NOVI_SAD = new Types.ObjectId();

const nazivi = async (params: ParametriPretrage) =>
  (await search(params)).firmas.map((f) => f.naziv_firme).sort();

describe("firma.service mesta filter", () => {
  beforeAll(async () => {
    await Mesto.create([
      { _id: BEOGRAD, naziv_mesto: "Beograd", tip: "grad" },
      { _id: MLADENOVAC, naziv_mesto: "Mladenovac", parent: BEOGRAD },
      { _id: VELIKA_KRSNA, naziv_mesto: "Velika Krsna", parent: MLADENOVAC },
      { _id: NOVI_SAD, naziv_mesto: "Novi Sad", tip: "grad" },
    ]);
    await Firma.create([
      { naziv_firme: "U Beogradu", mesto: BEOGRAD },
      { naziv_firme: "U Mladenovcu", mesto: MLADENOVAC },
      { naziv_firme: "U Velikoj Krsni", mesto: VELIKA_KRSNA },
      { naziv_firme: "U Novom Sadu", mesto: NOVI_SAD },
    ]);
  });

  it("includes firme in every mesto under the selected one", async () => {
    expect(await nazivi({ mesta: [BEOGRAD.toString()] })).toEqual([
      "U Beogradu",
      "U Mladenovcu",
      "U Velikoj Krsni",
    ]);
  });

  it("does not include the parent of the selected mesto", async () => {
    expect(await nazivi({ mesta: [MLADENOVAC.toString()] })).toEqual([
      "U Mladenovcu",
      "U Velikoj Krsni",
    ]);
  });

  it("with NOT excludes the whole subtree", async () => {
    expect(
      await nazivi({
        mesta: [BEOGRAD.toString()],
        negacije: [NEGACIJA.mesto],
      }),
    ).toEqual(["U Novom Sadu"]);
  });
});
