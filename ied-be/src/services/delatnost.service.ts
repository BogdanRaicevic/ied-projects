import {
  DELATNOST_FALLBACK,
  type DelatnostFromDBType,
  type DelatnostType,
} from "ied-shared";
import type { Types } from "mongoose";
import {
  Delatnost,
  type DelatnostType as DelatnostDoc,
} from "../models/delatnosti.model";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";

const toDTO = (doc: DelatnostDoc): DelatnostFromDBType => ({
  _id: doc._id.toString(),
  delatnost: doc.delatnost,
  parent: doc.parent?.toString() ?? null,
});

export const getAllDelatnosti = async (): Promise<DelatnostFromDBType[]> => {
  const result = await Delatnost.find({}).sort({ delatnost: 1 }).lean();
  return result.map(toDTO);
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const isTaken = async (delatnost: string, exceptId?: string) =>
  Boolean(
    await Delatnost.exists({
      delatnost,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// The parent must exist, and must not be the row or sit under it: that would
// make a loop. Lookup tables are small, so the whole chain is read at once.
const parentFits = async (id: string | undefined, parent: string | null) => {
  if (!parent) return true;
  const parents = new Map(
    (await Delatnost.find({}, { parent: 1 }).lean()).map((r) => [
      r._id.toString(),
      r.parent?.toString() ?? null,
    ]),
  );
  const start = parent.toLowerCase();
  if (!parents.has(start)) return false;
  const seen = new Set<string>();
  for (let cur: string | null = start; cur && !seen.has(cur); ) {
    if (cur === id?.toLowerCase()) return false;
    seen.add(cur);
    cur = parents.get(cur) ?? null;
  }
  return true;
};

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
): Promise<DelatnostFromDBType | "invalid_parent" | "duplicate"> => {
  if (!(await parentFits(undefined, data.parent))) return "invalid_parent";
  if (await isTaken(data.delatnost)) return "duplicate";
  return toDTO(await Delatnost.create(data));
};

export const renameDelatnost = async (
  id: string,
  data: DelatnostType,
): Promise<
  | DelatnostFromDBType
  | "not_found"
  | "protected"
  | "invalid_parent"
  | "duplicate"
> => {
  const doc = await Delatnost.findById(id);
  if (!doc) return "not_found";
  if (doc.delatnost === DELATNOST_FALLBACK) return "protected";
  if (!(await parentFits(id, data.parent))) return "invalid_parent";
  if (await isTaken(data.delatnost, id)) return "duplicate";

  doc.set(data);
  return toDTO(await doc.save());
};

// No zamena: firme and saved pretrage fall back to DELATNOST_FALLBACK.
export const deleteDelatnost = async (
  id: string,
  zamenaId?: string,
): Promise<
  "deleted" | "not_found" | "protected" | "has_children" | "invalid_zamena"
> => {
  const doc = await Delatnost.findById(id).lean();
  if (!doc) return "not_found";
  if (doc.delatnost === DELATNOST_FALLBACK) return "protected";
  if (await Delatnost.exists({ parent: doc._id })) return "has_children";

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
