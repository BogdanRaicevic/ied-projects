import type { Connection } from "mongoose";

// racuni.izdavacRacuna → brend, izdavaci → brendovi. Safe to re-run.
export const up = async (db: Connection) => {
  const collections = (await db.listCollections()).map(({ name }) => name);

  if (collections.includes("racuni")) {
    const racuni = db.collection("racuni");
    // First: without the field, the old unique index sees two brands' invoices
    // with the same number as duplicates. Mongoose creates the new index.
    for (const { name, key } of await racuni.indexes()) {
      if (name && "izdavacRacuna" in key) await racuni.dropIndex(name);
    }
    const { modifiedCount } = await racuni.updateMany(
      { izdavacRacuna: { $exists: true } },
      { $rename: { izdavacRacuna: "brend" } },
    );
    console.log(
      `[MIGRATION] izdavacRacuna → brend on ${modifiedCount} racuni.`,
    );
  }

  if (collections.includes("izdavaci")) {
    // Mongoose creates an empty brendovi if the new app starts first.
    if ((await db.collection("brendovi").countDocuments()) > 0) {
      throw new Error(
        "Both izdavaci and brendovi have data, merge them first.",
      );
    }
    await db.collection("izdavaci").rename("brendovi", { dropTarget: true });
    console.log("[MIGRATION] izdavaci → brendovi.");
  }
};
