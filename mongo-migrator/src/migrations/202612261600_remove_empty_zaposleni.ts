import type { Connection } from "mongoose";

// Deletes zaposleni whose ime, prezime, telefon and e_mail are all missing,
// null, "" or spaces. No other field is checked.
const EMPTY = { $in: [null, /^\s*$/] };
const EMPTY_ZAPOSLENI = {
  ime: EMPTY,
  prezime: EMPTY,
  telefon: EMPTY,
  e_mail: EMPTY,
};

export const up = async (db: Connection) => {
  try {
    const { modifiedCount } = await db
      .collection<{ zaposleni: object[] }>("firmas")
      .updateMany(
        { zaposleni: { $elemMatch: EMPTY_ZAPOSLENI } },
        { $pull: { zaposleni: EMPTY_ZAPOSLENI } },
      );
    console.log(
      `[MIGRATION] Removed empty zaposleni from ${modifiedCount} firme.`,
    );
  } catch (error) {
    console.error("Error removing empty zaposleni:", error);
    throw error;
  }
};
