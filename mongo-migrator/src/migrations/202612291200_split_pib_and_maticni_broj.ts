import type { Connection } from "mongoose";

// Finishes 202409291905_migrate_maticni_broj, which split only "PIB mb:MB" and
// left "PIB  MB 12345678". Text after the PIB without a number is dropped.
// Safe to re-run: a split PIB is only digits.
const PIB_AND_MB = /^\D*(\d{9})(?:\D+(\d{7,8}))?\D*$/;

// A matični broj has 8 digits; some were saved without the leading zero.
const pad = (mb: string) => mb.trim().padStart(8, "0");

export const up = async (db: Connection) => {
  const firme = db.collection("firmas");
  const operations = [];
  const conflicts = [];
  let unreadable = 0;

  const cursor = firme.find(
    { PIB: { $type: "string", $nin: [/^\d{9}$/, /^\s*$/] } },
    { projection: { PIB: 1, maticni_broj: 1 } },
  );
  for await (const { _id, PIB, maticni_broj } of cursor) {
    const [, pib, mb] = PIB_AND_MB.exec(PIB) ?? [];
    if (!pib) {
      unreadable++;
    } else if (mb && maticni_broj?.trim() && pad(maticni_broj) !== pad(mb)) {
      conflicts.push(_id.toString());
    } else {
      const $set = { PIB: pib, ...(mb && { maticni_broj: pad(mb) }) };
      operations.push({ updateOne: { filter: { _id }, update: { $set } } });
    }
  }

  if (operations.length > 0) await firme.bulkWrite(operations);
  console.log(
    `[MIGRATION] Cleaned PIB on ${operations.length} firme. Left as is: ${unreadable} without one clear PIB, ${conflicts.length} with another maticni_broj.`,
    conflicts,
  );
};
