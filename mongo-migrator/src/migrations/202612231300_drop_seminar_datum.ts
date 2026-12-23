import type { Connection } from "mongoose";

// Replaced by datumi. A seminar without datumi keeps its datum, so no date is lost.
export const up = async (db: Connection) => {
  const seminari = db.collection("seminari");
  const { modifiedCount } = await seminari.updateMany(
    { datum: { $exists: true }, "datumi.0": { $exists: true } },
    { $unset: { datum: "" } },
  );
  const kept = await seminari.countDocuments({ datum: { $exists: true } });
  console.log(
    `[MIGRATION] Removed datum from ${modifiedCount} seminari, kept on ${kept} without datumi.`,
  );
};
