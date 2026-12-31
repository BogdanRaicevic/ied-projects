import {
  RADNO_MESTO_FALLBACK,
  type RadnoMestoFromDBType,
  type RadnoMestoType,
  type RadnoMestoUpdateType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";
import {
  RadnoMesto,
  type RadnoMestoType as RadnoMestoDoc,
} from "../models/radno_mesto.model";
import { ExpectedError } from "../utils/expectedError";
import { hasChildren, parentFits } from "../utils/hierarchy";

const notFound = () => new ExpectedError(404, "Radno mesto nije pronađeno");
const protectedRow = () =>
  new ExpectedError(409, "Ovo radno mesto ne može da se menja ni briše");
const invalidParent = () =>
  new ExpectedError(
    400,
    "Nadređeno radno mesto mora postojati i ne sme biti ono samo ili njegovo podređeno",
  );
const duplicate = () =>
  new ExpectedError(409, "Radno mesto sa tim nazivom već postoji");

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
): Promise<RadnoMestoFromDBType> => {
  if (!(await parentFits(RadnoMesto, undefined, data.parent)))
    throw invalidParent();
  if (await isTaken(data.radno_mesto)) throw duplicate();
  return toDTO(await RadnoMesto.create(data));
};

export const renameRadnoMesto = async (
  id: string,
  data: RadnoMestoUpdateType,
): Promise<RadnoMestoFromDBType> => {
  const doc = await RadnoMesto.findById(id).orFail(notFound);
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) throw protectedRow();
  if (!(await parentFits(RadnoMesto, id, data.parent))) throw invalidParent();
  if (await isTaken(data.radno_mesto ?? doc.radno_mesto, id)) throw duplicate();

  doc.set(data);
  return toDTO(await doc.save());
};

// No zamena: records fall back to RADNO_MESTO_FALLBACK.
export const deleteRadnoMesto = async (
  id: string,
  zamenaId?: string,
): Promise<void> => {
  const doc = await RadnoMesto.findById(id).orFail(notFound).lean();
  if (doc.radno_mesto === RADNO_MESTO_FALLBACK) throw protectedRow();
  if (await hasChildren(RadnoMesto, doc._id))
    throw new ExpectedError(
      409,
      "Radno mesto ima podređena; prvo njih premestite ili obrišite",
    );

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc = await RadnoMesto.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id))
      throw new ExpectedError(
        400,
        "Zamena mora biti drugo postojeće radno mesto",
      );
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackRadnoMestoId();
  }

  await replaceEverywhere(doc._id, zamena);
  await RadnoMesto.deleteOne({ _id: id });
};
