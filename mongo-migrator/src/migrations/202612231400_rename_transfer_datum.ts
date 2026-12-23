import type { Connection } from "mongoose";

// prijave.transferredTo/From: datum → firstDateOfSeminar. Safe to re-run.
export const up = async (db: Connection) => {
  const seminari = db.collection("seminari");
  let renamed = 0;
  for (const key of ["transferredTo", "transferredFrom"]) {
    const path = `prijave.${key}.datum`;
    for await (const seminar of seminari.find({ [path]: { $exists: true } })) {
      for (const prijava of seminar.prijave) {
        if (prijava[key]?.datum === undefined) continue;
        await seminari.updateOne(
          { _id: seminar._id, "prijave._id": prijava._id },
          {
            $set: {
              [`prijave.$.${key}.firstDateOfSeminar`]: prijava[key].datum,
            },
            $unset: { [`prijave.$.${key}.datum`]: "" },
          },
        );
        renamed++;
      }
    }
  }
  console.log(`[MIGRATION] Renamed datum on ${renamed} transfers.`);
};
