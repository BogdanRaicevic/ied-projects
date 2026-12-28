import {
  RADNO_MESTO_FALLBACK,
  type RadnoMestoFromDBType,
  type RadnoMestoType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";
import {
  RadnoMesto,
  type RadnoMestoType as RadnoMestoDoc,
} from "../models/radno_mesto.model";

const toDTO = (doc: RadnoMestoDoc): RadnoMestoFromDBType => ({
  _id: doc._id.toString(),
  radno_mesto: doc.radno_mesto,
  parent: doc.parent?.toString() ?? null,
});

export const getAllRadnaMesta = async (): Promise<RadnoMestoFromDBType[]> => {
  const result = await RadnoMesto.find({}).sort({ radno_mesto: 1 }).lean();
  return result.map(toDTO);
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const isTaken = async (radno_mesto: string, exceptId?: string) =>
  Boolean(
    await RadnoMesto.exists({
      radno_mesto,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// The parent must exist, and must not be the row or sit under it: that would
// make a loop. Lookup tables are small, so the whole chain is read at once.
const parentFits = async (id: string | undefined, parent: string | null) => {
  if (!parent) return true;
  const parents = new Map(
    (await RadnoMesto.find({}, { parent: 1 }).lean()).map((r) => [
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

export const getFallbackRadnoMestoId = async (): Promise<Types.ObjectId> =>
  (
    await RadnoMesto.findOneAndUpdate(
      { radno_mesto: RADNO_MESTO_FALLBACK },
      {},
      { upsert: true, returnDocument: "after" },
    )
  )._id;

// A form opened before its radno mesto was deleted can still send the old id.
export const resolveRadnoMestoId = async (id?: string): Promise<string> =>
  id && (await RadnoMesto.exists({ _id: id }))
    ? id
    : (await getFallbackRadnoMestoId()).toString();

export const createRadnoMesto = async (
  data: RadnoMestoType,
): Promise<RadnoMestoFromDBType | "invalid_parent" | "duplicate"> => {
  if (!(await parentFits(undefined, data.parent))) return "invalid_parent";
  if (await isTaken(data.radno_mesto)) return "duplicate";
  return toDTO(await RadnoMesto.create(data));
};

export const renameRadnoMesto = async (
  id: string,
  data: RadnoMestoType,
): Promise<
  | RadnoMestoFromDBType
  | "not_found"
  | "protected"
  | "invalid_parent"
  | "duplicate"
> => {
  const doc = await RadnoMesto.findById(id);
  if (!doc) return "not_found";
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) return "protected";
  if (!(await parentFits(id, data.parent))) return "invalid_parent";
  if (await isTaken(data.radno_mesto, id)) return "duplicate";

  doc.set(data);
  return toDTO(await doc.save());
};

// No zamena: records fall back to RADNO_MESTO_FALLBACK.
export const deleteRadnoMesto = async (
  id: string,
  zamenaId?: string,
): Promise<
  "deleted" | "not_found" | "protected" | "has_children" | "invalid_zamena"
> => {
  const doc = await RadnoMesto.findById(id).lean();
  if (!doc) return "not_found";
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) return "protected";
  if (await RadnoMesto.exists({ parent: doc._id })) return "has_children";

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc =
      zamenaId === id ? null : await RadnoMesto.findById(zamenaId).lean();
    if (!zamenaDoc) return "invalid_zamena";
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackRadnoMestoId();
  }

  await replaceEverywhere(doc._id, zamena);
  await RadnoMesto.deleteOne({ _id: id });
  return "deleted";
};
