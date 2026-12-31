import {
  TIP_SEMINARA_FALLBACK,
  type TipSeminaraFromDB,
  type TipSeminara as TipSeminaraType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Pretrage } from "../models/pretrage.model";
import { Seminar } from "../models/seminar.model";
import { TipSeminara } from "../models/tip_seminara.model";
import { ExpectedError } from "../utils/expectedError";

const notFound = () => new ExpectedError(404, "Tip seminara nije pronađen");
const protectedRow = () =>
  new ExpectedError(409, "Ovaj tip seminara ne može da se menja ni briše");
const duplicate = () =>
  new ExpectedError(409, "Tip seminara sa tim nazivom već postoji");

export const getAllTipSeminara = async (): Promise<TipSeminaraFromDB[]> => {
  const result = await TipSeminara.find({}).sort({ tipSeminara: 1 }).lean();
  return result.map((item) => ({
    _id: item._id.toString(),
    tipSeminara: item.tipSeminara,
  }));
};

const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const toDTO = (doc: { _id: Types.ObjectId; tipSeminara: string }) => ({
  _id: doc._id.toString(),
  tipSeminara: doc.tipSeminara,
});

const isTaken = async (tipSeminara: string, exceptId?: string) =>
  Boolean(
    await TipSeminara.exists({
      tipSeminara,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// Records first, lookup last: a run that fails halfway is safe to repeat.
const replaceEverywhere = async (from: Types.ObjectId, to: Types.ObjectId) => {
  await Seminar.updateMany(
    { tipSeminara: from },
    { $set: { tipSeminara: to } },
  );
  await Pretrage.updateMany(
    { tipoviSeminara: from },
    { $addToSet: { tipoviSeminara: to } },
  );
  await Pretrage.updateMany(
    { tipoviSeminara: from },
    { $pull: { tipoviSeminara: from } },
  );
};

export const getFallbackTipSeminaraId = async (): Promise<Types.ObjectId> =>
  (
    await TipSeminara.findOneAndUpdate(
      { tipSeminara: TIP_SEMINARA_FALLBACK },
      {},
      { upsert: true, returnDocument: "after" },
    )
  )._id;

// A form opened before its tip seminara was deleted can still send the old id.
export const resolveTipSeminaraId = async (
  id?: string | null,
): Promise<string> =>
  id && (await TipSeminara.exists({ _id: id }))
    ? id
    : (await getFallbackTipSeminaraId()).toString();

export const createTipSeminara = async (
  data: TipSeminaraType,
): Promise<TipSeminaraFromDB> => {
  if (await isTaken(data.tipSeminara)) throw duplicate();
  return toDTO(await TipSeminara.create(data));
};

export const renameTipSeminara = async (
  id: string,
  data: TipSeminaraType,
): Promise<TipSeminaraFromDB> => {
  const doc = await TipSeminara.findById(id).orFail(notFound);
  if (doc.tipSeminara === TIP_SEMINARA_FALLBACK) throw protectedRow();
  if (await isTaken(data.tipSeminara, id)) throw duplicate();

  doc.tipSeminara = data.tipSeminara;
  return toDTO(await doc.save());
};

// No zamena: seminari and saved pretrage fall back to TIP_SEMINARA_FALLBACK.
export const deleteTipSeminara = async (
  id: string,
  zamenaId?: string,
): Promise<void> => {
  const doc = await TipSeminara.findById(id).orFail(notFound).lean();
  if (doc.tipSeminara === TIP_SEMINARA_FALLBACK) throw protectedRow();

  let zamena: Types.ObjectId;
  if (zamenaId) {
    const zamenaDoc = await TipSeminara.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id))
      throw new ExpectedError(
        400,
        "Zamena mora biti drugi postojeći tip seminara",
      );
    zamena = zamenaDoc._id;
  } else {
    zamena = await getFallbackTipSeminaraId();
  }

  await replaceEverywhere(doc._id, zamena);
  await TipSeminara.deleteOne({ _id: id });
};
