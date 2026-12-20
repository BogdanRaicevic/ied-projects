import type { Connection } from "mongoose";

// seminari.tipSeminara: missing, null, "", "  " or a deleted id → "nema".
// Re-run safe: the row is upserted, seminari already on an existing id stay.
const FALLBACK = "nema";

export const up = async (db: Connection) => {
  try {
    const tipoviSeminara = db.collection("tipovi_seminara");

    await tipoviSeminara.updateOne(
      { tipSeminara: FALLBACK },
      { $setOnInsert: { tipSeminara: FALLBACK } },
      { upsert: true },
    );
    const ids = await tipoviSeminara.distinct("_id");
    const fallback = await tipoviSeminara.findOne({ tipSeminara: FALLBACK });

    // $nin also matches seminari without the field.
    const { modifiedCount } = await db
      .collection("seminari")
      .updateMany(
        { tipSeminara: { $nin: ids } },
        { $set: { tipSeminara: fallback!._id } },
      );
    console.log(`[MIGRATION] ${modifiedCount} seminari → tip seminara "nema".`);
  } catch (error) {
    console.error("Error moving seminari without tip seminara to nema:", error);
    throw error;
  }
};
