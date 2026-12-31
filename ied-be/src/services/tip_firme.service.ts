import {
  TIP_FIRME_FALLBACK,
  type TipFirmeFromDBType,
  type TipFirmeType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { Pretrage } from "../models/pretrage.model";
import { TipFirme } from "../models/tip_firme.model";
import { ExpectedError } from "../utils/expectedError";

const notFound = () => new ExpectedError(404, "Tip firme nije pronađen");
const protectedRow = () =>
  new ExpectedError(409, "Ovaj tip firme ne može da se menja ni briše");
const duplicate = () =>
  new ExpectedError(409, "Tip firme sa tim nazivom već postoji");

export const getAllTipoviFirme = async (): Promise<TipFirmeFromDBType[]> => {
  const result = await TipFirme.find({}).sort({ tip_firme: 1 }).lean();
  return result.map((item) => ({
    _id: item._id.toString(),
    tip_firme: item.tip_firme,
  }));
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const toDTO = (doc: { _id: Types.ObjectId; tip_firme: string }) => ({
  _id: doc._id.toString(),
  tip_firme: doc.tip_firme,
});

const isTaken = async (tip_firme: string, exceptId?: string) =>
  Boolean(
    await TipFirme.exists({
      tip_firme,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// Records first, lookup last: a run that fails halfway is safe to repeat.
const replaceEverywhere = async (from: Types.ObjectId, to: Types.ObjectId) => {
  await Firma.updateMany({ tip_firme: from }, { $set: { tip_firme: to } });
  await Pretrage.updateMany(
    { tipoviFirme: from },
    { $addToSet: { tipoviFirme: to } },
  );
  await Pretrage.updateMany(
    { tipoviFirme: from },
    { $pull: { tipoviFirme: from } },
  );
};

export const getFallbackTipFirmeId = async (): Promise<Types.ObjectId> =>
  (
    await TipFirme.findOneAndUpdate(
      { tip_firme: TIP_FIRME_FALLBACK },
      {},
      { upsert: true, returnDocument: "after" },
    )
  )._id;

// A form opened before its tip firme was deleted can still send the old id.
export const resolveTipFirmeId = async (id?: string): Promise<string> =>
  id && (await TipFirme.exists({ _id: id }))
    ? id
    : (await getFallbackTipFirmeId()).toString();

export const createTipFirme = async (
  data: TipFirmeType,
): Promise<TipFirmeFromDBType> => {
  if (await isTaken(data.tip_firme)) throw duplicate();
  return toDTO(await TipFirme.create(data));
};

export const renameTipFirme = async (
  id: string,
  data: TipFirmeType,
): Promise<TipFirmeFromDBType> => {
  const doc = await TipFirme.findById(id).orFail(notFound);
  if (doc.tip_firme === TIP_FIRME_FALLBACK) throw protectedRow();
  if (await isTaken(data.tip_firme, id)) throw duplicate();

  doc.tip_firme = data.tip_firme;
  return toDTO(await doc.save());
};

// No zamena: firme and saved pretrage fall back to TIP_FIRME_FALLBACK.
export const deleteTipFirme = async (
  id: string,
  zamenaId?: string,
): Promise<void> => {
  const doc = await TipFirme.findById(id).orFail(notFound).lean();
  if (doc.tip_firme === TIP_FIRME_FALLBACK) throw protectedRow();

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc = await TipFirme.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id))
      throw new ExpectedError(
        400,
        "Zamena mora biti drugi postojeći tip firme",
      );
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackTipFirmeId();
  }

  await replaceEverywhere(doc._id, zamena);
  await TipFirme.deleteOne({ _id: id });
};
