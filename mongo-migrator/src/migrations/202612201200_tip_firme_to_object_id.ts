import type { Connection, Types } from "mongoose";

// firmas.tip_firme and pretrage.tipoviFirme: name → tipovi_firmi _id.
// Names match trimmed and case-insensitive; duplicate lookup rows merge into
// the oldest. A name with no row gets one (most common spelling wins). Empty
// or missing → "nema". Re-run safe: values that are ObjectIds are skipped.
const FALLBACK = "nema";
const keyOf = (name: string) => name.trim().toLowerCase();

export const up = async (db: Connection) => {
  try {
    const tipoviFirmi = db.collection("tipovi_firmi");
    const firme = db.collection("firmas");
    const pretrage = db.collection("pretrage");

    const idByKey = new Map<string, Types.ObjectId>();
    const duplicateRowIds: Types.ObjectId[] = [];
    for (const row of await tipoviFirmi.find().sort({ _id: 1 }).toArray()) {
      const key = keyOf(row.tip_firme);
      // A blank row would capture firme without a tip firme instead of "nema".
      if (key === "" || idByKey.has(key)) {
        duplicateRowIds.push(row._id);
        continue;
      }
      idByKey.set(key, row._id);
      if (row.tip_firme !== row.tip_firme.trim()) {
        await tipoviFirmi.updateOne(
          { _id: row._id },
          { $set: { tip_firme: row.tip_firme.trim() } },
        );
      }
    }

    const used = await firme
      .aggregate<{ _id: string }>([
        { $match: { tip_firme: { $type: "string" } } },
        { $group: { _id: "$tip_firme", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray();
    const usedNames = used.map((u) => u._id);
    const searchedNames = (await pretrage.distinct("tipoviFirme")).filter(
      (v): v is string => typeof v === "string",
    );

    for (const name of [FALLBACK, ...usedNames, ...searchedNames]) {
      const key = keyOf(name);
      if (key === "" || idByKey.has(key)) continue;
      const { insertedId } = await tipoviFirmi.insertOne({
        tip_firme: name.trim(),
      });
      idByKey.set(key, insertedId);
      console.log(`[MIGRATION] Created tip firme "${name.trim()}".`);
    }
    const fallbackId = idByKey.get(FALLBACK)!;
    // The backend finds the fallback by its exact name.
    await tipoviFirmi.updateOne(
      { _id: fallbackId },
      { $set: { tip_firme: FALLBACK } },
    );
    const idOf = (name: string) => idByKey.get(keyOf(name)) ?? fallbackId;

    for (const name of usedNames) {
      await firme.updateMany(
        { tip_firme: name },
        { $set: { tip_firme: idOf(name) } },
      );
    }
    // Missing, null, "" and anything else left over.
    await firme.updateMany(
      { tip_firme: { $not: { $type: "objectId" } } },
      { $set: { tip_firme: fallbackId } },
    );

    for await (const p of pretrage.find({ tipoviFirme: { $type: "string" } })) {
      const ids = new Map<string, Types.ObjectId>();
      for (const v of p.tipoviFirme as (string | Types.ObjectId)[]) {
        if (typeof v === "string" && keyOf(v) === "") continue;
        const id = typeof v === "string" ? idOf(v) : v;
        ids.set(id.toString(), id);
      }
      await pretrage.updateOne(
        { _id: p._id },
        { $set: { tipoviFirme: [...ids.values()] } },
      );
    }

    await tipoviFirmi.deleteMany({ _id: { $in: duplicateRowIds } });
  } catch (error) {
    console.error("Error moving tip firme to ObjectId:", error);
    throw error;
  }
};
