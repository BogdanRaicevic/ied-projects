import {
  DELATNOST_FALLBACK,
  type DelatnostFromDBType,
  type DelatnostType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Delatnost } from "../models/delatnosti.model";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";

export const getAllDelatnosti = async (): Promise<DelatnostFromDBType[]> => {
  try {
    const result = await Delatnost.find({}).sort({ delatnost: 1 }).lean();
    return result.map((item) => ({
      _id: item._id.toString(),
      delatnost: item.delatnost,
    }));
  } catch (error) {
    console.error("Error finding delatnost", error);
    throw error;
  }
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const toDTO = (doc: { _id: Types.ObjectId; delatnost: string }) => ({
  _id: doc._id.toString(),
  delatnost: doc.delatnost,
});

const isTaken = async (delatnost: string, exceptId?: string) =>
  Boolean(
    await Delatnost.exists({
      delatnost,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// Records first, lookup last: a run that fails halfway is safe to repeat.
const replaceEverywhere = async (from: Types.ObjectId, to: Types.ObjectId) => {
  await Firma.updateMany({ delatnost: from }, { $set: { delatnost: to } });
  await Pretrage.updateMany(
    { delatnosti: from },
    { $addToSet: { delatnosti: to } },
  );
  await Pretrage.updateMany(
    { delatnosti: from },
    { $pull: { delatnosti: from } },
  );
};

export const getFallbackDelatnostId = async (): Promise<Types.ObjectId> =>
  (
    await Delatnost.findOneAndUpdate(
      { delatnost: DELATNOST_FALLBACK },
      {},
      { upsert: true, returnDocument: "after" },
    )
  )._id;

// A form opened before its delatnost was deleted can still send the old id.
export const resolveDelatnostId = async (id?: string): Promise<string> =>
  id && (await Delatnost.exists({ _id: id }))
    ? id
    : (await getFallbackDelatnostId()).toString();

export const createDelatnost = async (
  data: DelatnostType,
): Promise<DelatnostFromDBType | "duplicate"> => {
  if (await isTaken(data.delatnost)) return "duplicate";
  return toDTO(await Delatnost.create(data));
};

export const renameDelatnost = async (
  id: string,
  data: DelatnostType,
): Promise<DelatnostFromDBType | "not_found" | "protected" | "duplicate"> => {
  const doc = await Delatnost.findById(id);
  if (!doc) return "not_found";
  if (doc.delatnost === DELATNOST_FALLBACK) return "protected";
  if (await isTaken(data.delatnost, id)) return "duplicate";

  doc.delatnost = data.delatnost;
  return toDTO(await doc.save());
};

// No zamena: firme and saved pretrage fall back to DELATNOST_FALLBACK.
export const deleteDelatnost = async (
  id: string,
  zamenaId?: string,
): Promise<"deleted" | "not_found" | "protected" | "invalid_zamena"> => {
  const doc = await Delatnost.findById(id).lean();
  if (!doc) return "not_found";
  if (doc.delatnost === DELATNOST_FALLBACK) return "protected";

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc = await Delatnost.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id)) return "invalid_zamena";
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackDelatnostId();
  }

  await replaceEverywhere(doc._id, zamena);
  await Delatnost.deleteOne({ _id: id });
  return "deleted";
};
