import { DELATNOST_FALLBACK, type DelatnostFromDBType } from "ied-shared";
import type { Types } from "mongoose";
import { Delatnost } from "../models/delatnosti.model";

export const getAllDelatnosti = async (): Promise<DelatnostFromDBType[]> => {
  try {
    const result = await Delatnost.find({}).sort({ delatnost: 1 }).lean();
    return result.map((item) => ({
      _id: item._id.toString(),
      delatnost: item.delatnost,
    }));
  } catch (error) {
    console.error("Error finding delatnosti", error);
    throw error;
  }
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
