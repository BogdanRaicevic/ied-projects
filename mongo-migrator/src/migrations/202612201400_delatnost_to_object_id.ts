import type { Connection, Types } from "mongoose";

// firmas.delatnost and pretrage.delatnosti: name → delatnosti _id.
// Names match trimmed and case-insensitive; duplicate lookup rows merge into
// the oldest. A name with no row gets one (most common spelling wins). Empty
// or missing → "nema". Re-run safe: values that are ObjectIds are skipped.
const FALLBACK = "nema";
const keyOf = (name: string) => name.trim().toLowerCase();

export const up = async (db: Connection) => {
  try {
    const delatnostiRows = db.collection("delatnosti");
    const firme = db.collection("firmas");
    const pretrage = db.collection("pretrage");

    const idByKey = new Map<string, Types.ObjectId>();
    const duplicateRowIds: Types.ObjectId[] = [];
    for (const row of await delatnostiRows.find().sort({ _id: 1 }).toArray()) {
      const key = keyOf(row.delatnost);
      // A blank row would capture firme without a delatnost instead of "nema".
      if (key === "" || idByKey.has(key)) {
        duplicateRowIds.push(row._id);
        continue;
      }
      idByKey.set(key, row._id);
      if (row.delatnost !== row.delatnost.trim()) {
        await delatnostiRows.updateOne(
          { _id: row._id },
          { $set: { delatnost: row.delatnost.trim() } },
        );
      }
    }

    const used = await firme
      .aggregate<{ _id: string }>([
        { $match: { delatnost: { $type: "string" } } },
        { $group: { _id: "$delatnost", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray();
    const usedNames = used.map((u) => u._id);
    const searchedNames = (await pretrage.distinct("delatnosti")).filter(
      (v): v is string => typeof v === "string",
    );

    for (const name of [FALLBACK, ...usedNames, ...searchedNames]) {
      const key = keyOf(name);
      if (key === "" || idByKey.has(key)) continue;
      const { insertedId } = await delatnostiRows.insertOne({
        delatnost: name.trim(),
      });
      idByKey.set(key, insertedId);
      console.log(`[MIGRATION] Created delatnost "${name.trim()}".`);
    }
    const fallbackId = idByKey.get(FALLBACK)!;
    // The backend finds the fallback by its exact name.
    await delatnostiRows.updateOne(
      { _id: fallbackId },
      { $set: { delatnost: FALLBACK } },
    );
    const idOf = (name: string) => idByKey.get(keyOf(name)) ?? fallbackId;

    for (const name of usedNames) {
      await firme.updateMany(
        { delatnost: name },
        { $set: { delatnost: idOf(name) } },
      );
    }
    // Missing, null, "" and anything else left over.
    await firme.updateMany(
      { delatnost: { $not: { $type: "objectId" } } },
      { $set: { delatnost: fallbackId } },
    );

    for await (const p of pretrage.find({ delatnosti: { $type: "string" } })) {
      const ids = new Map<string, Types.ObjectId>();
      for (const v of p.delatnosti as (string | Types.ObjectId)[]) {
        if (typeof v === "string" && keyOf(v) === "") continue;
        const id = typeof v === "string" ? idOf(v) : v;
        ids.set(id.toString(), id);
      }
      await pretrage.updateOne(
        { _id: p._id },
        { $set: { delatnosti: [...ids.values()] } },
      );
    }

    await delatnostiRows.deleteMany({ _id: { $in: duplicateRowIds } });
  } catch (error) {
    console.error("Error moving delatnost to ObjectId:", error);
    throw error;
  }
};
