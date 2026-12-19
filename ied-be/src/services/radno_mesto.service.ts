import {
  RADNO_MESTO_FALLBACK,
  type RadnoMestoFromDBType,
  type RadnoMestoType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";
import { RadnoMesto } from "../models/radno_mesto.model";

export const getAllRadnaMestaNames = async (): Promise<string[]> => {
  try {
    const result = await RadnoMesto.find({}).sort({ radno_mesto: 1 }).lean();
    return result.map((item) => item.radno_mesto);
  } catch (error) {
    console.error("Error finding radna_mesta", error);
    throw error;
  }
};

export const getAllRadnaMesta = async (): Promise<RadnoMestoFromDBType[]> => {
  try {
    const result = await RadnoMesto.find({}).sort({ radno_mesto: 1 }).lean();
    return result.map((item) => ({
      _id: item._id.toString(),
      radno_mesto: item.radno_mesto,
    }));
  } catch (error) {
    console.error("Error finding radna_mesta", error);
    throw error;
  }
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const toDTO = (doc: { _id: Types.ObjectId; radno_mesto: string }) => ({
  _id: doc._id.toString(),
  radno_mesto: doc.radno_mesto,
});

const isTaken = async (radno_mesto: string, exceptId?: string) =>
  Boolean(
    await RadnoMesto.exists({
      radno_mesto,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// Records first, lookup last: a run that fails halfway is safe to repeat.
const replaceEverywhere = async (from: string, to: string) => {
  await Firma.updateMany(
    { "zaposleni.radno_mesto": from },
    { $set: { "zaposleni.$[z].radno_mesto": to } },
    { arrayFilters: [{ "z.radno_mesto": from }] },
  );
  await Pretrage.updateMany(
    { radnaMesta: from },
    { $addToSet: { radnaMesta: to } },
  );
  await Pretrage.updateMany(
    { radnaMesta: from },
    { $pull: { radnaMesta: from } },
  );
};

export const createRadnoMesto = async (
  data: RadnoMestoType,
): Promise<RadnoMestoFromDBType | "duplicate"> => {
  if (await isTaken(data.radno_mesto)) return "duplicate";
  return toDTO(await RadnoMesto.create(data));
};

export const renameRadnoMesto = async (
  id: string,
  data: RadnoMestoType,
): Promise<RadnoMestoFromDBType | "not_found" | "protected" | "duplicate"> => {
  const doc = await RadnoMesto.findById(id);
  if (!doc) return "not_found";
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) return "protected";
  // replaceEverywhere would $pull the name from saved pretrage.
  if (doc.radno_mesto === data.radno_mesto) return toDTO(doc);
  if (await isTaken(data.radno_mesto, id)) return "duplicate";

  await replaceEverywhere(doc.radno_mesto, data.radno_mesto);
  doc.radno_mesto = data.radno_mesto;
  return toDTO(await doc.save());
};

// No zamena: records fall back to RADNO_MESTO_FALLBACK.
export const deleteRadnoMesto = async (
  id: string,
  radnoMestoId?: string,
): Promise<"deleted" | "not_found" | "protected" | "invalid_zamena"> => {
  const doc = await RadnoMesto.findById(id).lean();
  if (!doc) return "not_found";
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) return "protected";

  let zamena = RADNO_MESTO_FALLBACK;
  if (radnoMestoId) {
    const zamenaDoc =
      radnoMestoId === id
        ? null
        : await RadnoMesto.findById(radnoMestoId).lean();
    if (!zamenaDoc) return "invalid_zamena";
    zamena = zamenaDoc.radno_mesto;
  } else {
    await RadnoMesto.updateOne(
      { radno_mesto: RADNO_MESTO_FALLBACK },
      { $setOnInsert: { radno_mesto: RADNO_MESTO_FALLBACK } },
      { upsert: true },
    );
  }

  await replaceEverywhere(doc.radno_mesto, zamena);
  await RadnoMesto.deleteOne({ _id: id });
  return "deleted";
};
