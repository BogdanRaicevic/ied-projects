import {
  DELATNOST_FALLBACK,
  type DelatnostFromDBType,
  type DelatnostType,
  type DelatnostUpdateType,
} from "ied-shared";
import type { Types } from "mongoose";
import {
  Delatnost,
  type DelatnostType as DelatnostDoc,
} from "../models/delatnosti.model";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";
import { ExpectedError } from "../utils/expectedError";
import { hasChildren, parentFits } from "../utils/hierarchy";

const notFound = () => new ExpectedError(404, "Delatnost nije pronađena");
const protectedRow = () =>
  new ExpectedError(409, "Ova delatnost ne može da se menja ni briše");
const invalidParent = () =>
  new ExpectedError(
    400,
    "Nadređena delatnost mora postojati i ne sme biti ona sama ili njena podređena",
  );
const duplicate = () =>
  new ExpectedError(409, "Delatnost sa tim nazivom već postoji");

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
): Promise<DelatnostFromDBType> => {
  if (!(await parentFits(Delatnost, undefined, data.parent)))
    throw invalidParent();
  if (await isTaken(data.delatnost)) throw duplicate();
  return toDTO(await Delatnost.create(data));
};

export const renameDelatnost = async (
  id: string,
  data: DelatnostUpdateType,
): Promise<DelatnostFromDBType> => {
  const doc = await Delatnost.findById(id).orFail(notFound);
  if (doc.delatnost === DELATNOST_FALLBACK) throw protectedRow();
  if (!(await parentFits(Delatnost, id, data.parent))) throw invalidParent();
  if (await isTaken(data.delatnost ?? doc.delatnost, id)) throw duplicate();

  doc.set(data);
  return toDTO(await doc.save());
};

// No zamena: firme and saved pretrage fall back to DELATNOST_FALLBACK.
export const deleteDelatnost = async (
  id: string,
  zamenaId?: string,
): Promise<void> => {
  const doc = await Delatnost.findById(id).orFail(notFound).lean();
  if (doc.delatnost === DELATNOST_FALLBACK) throw protectedRow();
  if (await hasChildren(Delatnost, doc._id))
    throw new ExpectedError(
      409,
      "Delatnost ima podređene; prvo njih premestite ili obrišite",
    );

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc = await Delatnost.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id))
      throw new ExpectedError(
        400,
        "Zamena mora biti druga postojeća delatnost",
      );
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackDelatnostId();
  }

  await replaceEverywhere(doc._id, zamena);
  await Delatnost.deleteOne({ _id: id });
};
