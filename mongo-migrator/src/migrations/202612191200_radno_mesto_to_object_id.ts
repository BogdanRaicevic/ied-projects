import type { Connection, Types } from "mongoose";

// firmas.zaposleni[].radno_mesto and pretrage.radnaMesta: name → radna_mesta _id.
// Names match trimmed and case-insensitive; duplicate lookup rows merge into
// the oldest. A name with no row gets one (most common spelling wins). Empty
// or missing → "nema". Re-run safe: values that are ObjectIds are skipped.
const FALLBACK = "nema";
const keyOf = (name: string) => name.trim().toLowerCase();

export const up = async (db: Connection) => {
  try {
    const radnaMesta = db.collection("radna_mesta");
    const firme = db.collection("firmas");
    const pretrage = db.collection("pretrage");

    const idByKey = new Map<string, Types.ObjectId>();
    const duplicateRowIds: Types.ObjectId[] = [];
    for (const row of await radnaMesta.find().sort({ _id: 1 }).toArray()) {
      const key = keyOf(row.radno_mesto);
      if (idByKey.has(key)) {
        duplicateRowIds.push(row._id);
        continue;
      }
      idByKey.set(key, row._id);
      if (row.radno_mesto !== row.radno_mesto.trim()) {
        await radnaMesta.updateOne(
          { _id: row._id },
          { $set: { radno_mesto: row.radno_mesto.trim() } },
        );
      }
    }

    const used = await firme
      .aggregate<{ _id: string }>([
        { $unwind: "$zaposleni" },
        { $match: { "zaposleni.radno_mesto": { $type: "string" } } },
        { $group: { _id: "$zaposleni.radno_mesto", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray();
    const usedNames = used.map((u) => u._id);
    const searchedNames = (await pretrage.distinct("radnaMesta")).filter(
      (v): v is string => typeof v === "string",
    );

    for (const name of [FALLBACK, ...usedNames, ...searchedNames]) {
      const key = keyOf(name);
      if (key === "" || idByKey.has(key)) continue;
      const { insertedId } = await radnaMesta.insertOne({
        radno_mesto: name.trim(),
      });
      idByKey.set(key, insertedId);
      console.log(`[MIGRATION] Created radno mesto "${name.trim()}".`);
    }
    const fallbackId = idByKey.get(FALLBACK)!;
    // The backend finds the fallback by its exact name.
    await radnaMesta.updateOne(
      { _id: fallbackId },
      { $set: { radno_mesto: FALLBACK } },
    );
    const idOf = (name: string) => idByKey.get(keyOf(name)) ?? fallbackId;

    for (const name of usedNames) {
      await firme.updateMany(
        { "zaposleni.radno_mesto": name },
        { $set: { "zaposleni.$[z].radno_mesto": idOf(name) } },
        { arrayFilters: [{ "z.radno_mesto": name }] },
      );
    }
    const notAnId = { $not: { $type: "objectId" } };
    await firme.updateMany(
      { zaposleni: { $elemMatch: { radno_mesto: notAnId } } },
      { $set: { "zaposleni.$[z].radno_mesto": fallbackId } },
      { arrayFilters: [{ "z.radno_mesto": notAnId }] },
    );

    for await (const p of pretrage.find({ radnaMesta: { $type: "string" } })) {
      const ids = new Map<string, Types.ObjectId>();
      for (const v of p.radnaMesta as (string | Types.ObjectId)[]) {
        if (typeof v === "string" && keyOf(v) === "") continue;
        const id = typeof v === "string" ? idOf(v) : v;
        ids.set(id.toString(), id);
      }
      await pretrage.updateOne(
        { _id: p._id },
        { $set: { radnaMesta: [...ids.values()] } },
      );
    }

    await radnaMesta.deleteMany({ _id: { $in: duplicateRowIds } });
  } catch (error) {
    console.error("Error moving radno mesto to ObjectId:", error);
    throw error;
  }
};
