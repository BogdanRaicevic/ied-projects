import { TIP_FIRME_FALLBACK, type TipFirmeFromDBType } from "ied-shared";
import type { Types } from "mongoose";
import { TipFirme } from "../models/tip_firme.model";

export const getAllTipoviFirme = async (): Promise<TipFirmeFromDBType[]> => {
  try {
    const result = await TipFirme.find({}).sort({ tip_firme: 1 }).lean();
    return result.map((item) => ({
      _id: item._id.toString(),
      tip_firme: item.tip_firme,
    }));
  } catch (error) {
    console.error("Error finding tip_firme", error);
    throw error;
  }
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
