import type { Connection, Types } from "mongoose";

// Rows with the same parent and the same name (trimmed, case-insensitive)
// merge into the oldest: children, firmas.mesto and pretrage.mesta move to it,
// it keeps the highest tip and a poštanski broj. Names are trimmed. Blank rows
// are deleted and their references cleared. Re-run safe: a second run finds nothing to merge.
const TIP_RANK = ["drzava", "region", "grad", "mesto"];

export const up = async (db: Connection) => {
  try {
    const mesta = db.collection("mesta");
    const firme = db.collection("firmas");
    const pretrage = db.collection("pretrage");

    // Points every reference to `from` at `to`; null clears it.
    const repoint = async (
      from: Types.ObjectId[],
      to: Types.ObjectId | null,
    ) => {
      await mesta.updateMany(
        { parent: { $in: from } },
        { $set: { parent: to } },
      );
      await firme.updateMany({ mesto: { $in: from } }, { $set: { mesto: to } });
      for await (const p of pretrage.find({ mesta: { $in: from } })) {
        const ids = new Map<string, Types.ObjectId>();
        for (const id of p.mesta as Types.ObjectId[]) {
          const target = from.some((f) => f.equals(id)) ? to : id;
          if (target) ids.set(target.toString(), target);
        }
        await pretrage.updateOne(
          { _id: p._id },
          { $set: { mesta: [...ids.values()] } },
        );
      }
      await mesta.deleteMany({ _id: { $in: from } });
    };

    const blank = await mesta
      .find({ naziv_mesto: { $regex: /^\s*$/ } })
      .toArray();
    if (blank.length > 0) {
      await repoint(
        blank.map((m) => m._id),
        null,
      );
      console.log(`[MIGRATION] Deleted ${blank.length} blank mesta.`);
    }

    // The app compares names as stored, so " Beograd " would not match "Beograd".
    await mesta.updateMany({ naziv_mesto: { $regex: /^\s|\s$/ } }, [
      { $set: { naziv_mesto: { $trim: { input: "$naziv_mesto" } } } },
    ]);

    // Merging two parents can make their children duplicates: repeat until stable.
    for (;;) {
      const rows = await mesta.find().sort({ _id: 1 }).toArray();
      const duplicates = [
        ...Map.groupBy(
          rows,
          (m) => `${m.parent ?? ""}|${m.naziv_mesto.trim().toLowerCase()}`,
        ).values(),
      ].filter((g) => g.length > 1);
      if (duplicates.length === 0) break;

      for (const [keep, ...rest] of duplicates) {
        if (!keep) continue;
        const all = [keep, ...rest];
        const tip = TIP_RANK.find((t) => all.some((m) => m.tip === t));
        const postanski_broj = all.find(
          (m) => m.postanski_broj,
        )?.postanski_broj;
        await mesta.updateOne(
          { _id: keep._id },
          { $set: { tip, ...(postanski_broj && { postanski_broj }) } },
        );
        await repoint(
          rest.map((m) => m._id),
          keep._id,
        );
        console.log(
          `[MIGRATION] Merged ${rest.length} duplicate(s) into mesto "${keep.naziv_mesto}".`,
        );
      }
    }
  } catch (error) {
    console.error("Error merging duplicate mesta:", error);
    throw error;
  }
};
