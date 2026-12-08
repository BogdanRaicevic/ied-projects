import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Firma } from "../../src/models/firma.model";
import { Seminar } from "../../src/models/seminar.model";
import { deletePrijava } from "../../src/services/seminar.service";

describe("seminar.service deletePrijava", () => {
  it("removes the prijava and its comment lines from a legacy firma without created_at", async () => {
    const firmaId = new Types.ObjectId();
    const zaposleniId = new Types.ObjectId();
    const linija = "05.03.2026 - Marko Marković - Excel obuka - PRIJAVA";
    await Firma.collection.insertOne({
      _id: firmaId,
      naziv_firme: "Stara firma",
      komentar: `pozvati ponovo ${linija}`,
      zaposleni: [
        {
          _id: zaposleniId,
          ime: "Marko",
          prezime: "Marković",
          komentar: linija,
        },
      ],
    });
    const seminar = await Seminar.create({
      naziv: "Excel obuka",
      prijave: [
        {
          firma_id: firmaId,
          firma_naziv: "Stara firma",
          zaposleni_id: zaposleniId,
          zaposleni_ime: "Marko",
          zaposleni_prezime: "Marković",
        },
      ],
    });

    const updated = await deletePrijava(
      zaposleniId.toString(),
      seminar._id.toString(),
    );

    expect(updated?.prijave).toEqual([]);
    const firma = await Firma.findById(firmaId).lean();
    expect(firma?.komentar).toBe("pozvati ponovo ");
    expect(firma?.zaposleni[0]?.komentar).toBe("");
  });
});
