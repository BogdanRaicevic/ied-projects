import {
  MESTO_TIP,
  type MestoFromDBType,
  type MestoTip,
  type MestoType,
} from "ied-shared";
import type { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { Mesto, type MestoType as MestoDoc } from "../models/mesto.model";
import { Pretrage } from "../models/pretrage.model";

const toDTO = (item: MestoDoc): MestoFromDBType => ({
  _id: item._id.toString(),
  naziv_mesto: item.naziv_mesto,
  postanski_broj: item.postanski_broj,
  tip: item.tip,
  parent: item.parent?.toString() ?? null,
});

export const getMesta = async (): Promise<MestoFromDBType[]> => {
  try {
    const result = await Mesto.find({}).sort({ naziv_mesto: 1 }).lean();
    return result.map(toDTO);
  } catch (error) {
    console.error("Error finding mesta", error);
    throw error;
  }
};

// "" or a row deleted while the form was open → no mesto.
export const resolveMestoId = async (id?: string | null) =>
  id && (await Mesto.exists({ _id: id })) ? id : null;

const CASE_INSENSITIVE = { locale: "en", strength: 2 };
const TIP_RANK = Object.values(MESTO_TIP);
const tipsAbove = (tip: MestoTip) => TIP_RANK.slice(0, TIP_RANK.indexOf(tip));

// A name is taken only under the same parent: villages share names.
const isTaken = async (data: MestoType, exceptId?: string) =>
  Boolean(
    await Mesto.exists({
      naziv_mesto: data.naziv_mesto,
      parent: data.parent,
      ...(exceptId && { _id: { $ne: exceptId } }),
    }).collation(CASE_INSENSITIVE),
  );

// The parent must rank above the row. Ranks strictly fall down the tree, so
// this rules out its descendants; updateMesto rules out the row itself, whose
// stored tip may still rank above the new one.
const parentFits = async (data: MestoType) =>
  !data.parent ||
  Boolean(
    await Mesto.exists({ _id: data.parent, tip: { $in: tipsAbove(data.tip) } }),
  );

export const createMesto = async (
  data: MestoType,
): Promise<MestoFromDBType | "invalid_parent" | "duplicate"> => {
  if (!(await parentFits(data))) return "invalid_parent";
  if (await isTaken(data)) return "duplicate";
  return toDTO(await Mesto.create(data));
};

export const updateMesto = async (
  id: string,
  data: MestoType,
): Promise<
  | MestoFromDBType
  | "not_found"
  | "invalid_parent"
  | "children_rank"
  | "duplicate"
> => {
  const doc = await Mesto.findById(id);
  if (!doc) return "not_found";
  if (data.parent && doc._id.equals(data.parent)) return "invalid_parent";
  if (!(await parentFits(data))) return "invalid_parent";
  const childAtOrAbove = await Mesto.exists({
    parent: doc._id,
    tip: { $in: [...tipsAbove(data.tip), data.tip] },
  });
  if (childAtOrAbove) return "children_rank";
  if (await isTaken(data, id)) return "duplicate";

  doc.set(data);
  return toDTO(await doc.save());
};

// No zamena: firme lose their mesto and saved pretrage drop it.
export const deleteMesto = async (
  id: string,
  zamenaId?: string,
): Promise<"deleted" | "not_found" | "has_children" | "invalid_zamena"> => {
  const doc = await Mesto.findById(id).lean();
  if (!doc) return "not_found";
  if (await Mesto.exists({ parent: doc._id })) return "has_children";

  let zamena: Types.ObjectId | null = null;
  if (zamenaId) {
    const zamenaDoc = await Mesto.findById(zamenaId).lean();
    // Compare ids, not strings: the same id may arrive in another case.
    if (!zamenaDoc || zamenaDoc._id.equals(doc._id)) return "invalid_zamena";
    zamena = zamenaDoc._id;
  }

  // Records first, row last: a run that fails halfway is safe to repeat.
  await Firma.updateMany({ mesto: doc._id }, { $set: { mesto: zamena } });
  if (zamena) {
    await Pretrage.updateMany(
      { mesta: doc._id },
      { $addToSet: { mesta: zamena } },
    );
  }
  await Pretrage.updateMany({ mesta: doc._id }, { $pull: { mesta: doc._id } });
  await Mesto.deleteOne({ _id: doc._id });
  return "deleted";
};
