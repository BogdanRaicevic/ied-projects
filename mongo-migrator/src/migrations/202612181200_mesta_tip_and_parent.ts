import type { Connection } from "mongoose";

// "Novi Sad, Petrovaradin" → parent "Novi Sad" (tip grad), created if missing.
// Every other mesto gets tip "mesto" and parent null. Names stay unchanged.
// Re-run safe: parents are found by name, tip/parent set only where missing.
export const up = async (db: Connection) => {
  try {
    const mesta = db.collection("mesta");
    const all = await mesta
      .find({}, { projection: { naziv_mesto: 1 } })
      .toArray();
    const byName = new Map(all.map((m) => [m.naziv_mesto.trim(), m._id]));

    for (const child of all.filter((m) => m.naziv_mesto.includes(","))) {
      const parentName = child.naziv_mesto.split(",")[0].trim();
      let parentId = byName.get(parentName);
      if (!parentId) {
        ({ insertedId: parentId } = await mesta.insertOne({
          naziv_mesto: parentName,
          tip: "grad",
          parent: null,
        }));
        byName.set(parentName, parentId);
        console.log(`[MIGRATION] Created mesto "${parentName}".`);
      }
      await mesta.updateOne({ _id: parentId }, { $set: { tip: "grad" } });
      await mesta.updateOne(
        { _id: child._id, parent: { $exists: false } },
        { $set: { parent: parentId } },
      );
    }

    await mesta.updateMany(
      { tip: { $exists: false } },
      { $set: { tip: "mesto" } },
    );
    await mesta.updateMany(
      { parent: { $exists: false } },
      { $set: { parent: null } },
    );
  } catch (error) {
    console.error("Error setting tip and parent on mesta:", error);
    throw error;
  }
};
