import { Types } from "mongoose";
import { describe, expect, it, vi } from "vitest";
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

    expect(updated).toMatchObject({ prijave: [] });
    const firma = await Firma.findById(firmaId).lean();
    expect(firma?.komentar).toBe("pozvati ponovo ");
    expect(firma?.zaposleni[0]?.komentar).toBe("");
  });

  it("keeps a line a colleague adds at the same moment", async () => {
    const linija = "05.03.2026 - Ana Anić - Excel obuka - PRIJAVA";
    const firma = await Firma.create({
      naziv_firme: "Firma",
      komentar: `zvati ${linija}`,
      zaposleni: [{ ime: "Ana", prezime: "Anić", komentar: `\n${linija}` }],
    });
    const zaposleniId = String(firma.zaposleni[0]?._id);
    const seminar = await Seminar.create({
      naziv: "Excel obuka",
      prijave: [
        {
          firma_id: firma._id,
          firma_naziv: "Firma",
          zaposleni_id: zaposleniId,
          zaposleni_ime: "Ana",
          zaposleni_prezime: "Anić",
        },
      ],
    });
    const updateOne = Firma.updateOne.bind(Firma);
    vi.spyOn(Firma, "updateOne").mockImplementationOnce(((
      ...args: Parameters<typeof updateOne>
    ) =>
      Firma.collection
        .updateOne({ _id: firma._id }, [
          { $set: { komentar: { $concat: ["$komentar", "\nkolega"] } } },
        ])
        .then(() => updateOne(...args))) as never);

    await deletePrijava(zaposleniId, String(seminar._id));

    const posle = await Firma.findById(firma._id).lean();
    expect(posle?.komentar).toBe("zvati \nkolega");
    expect(posle?.zaposleni[0]?.komentar).toBe("");
  });
});
