import type { MestoFromDBType } from "ied-shared";
import type { Types } from "mongoose";
import { Mesto } from "../models/mesto.model";

export const getMestaNames = async (): Promise<string[]> => {
  try {
    const result = await Mesto.find({}).sort({ naziv_mesto: 1 }).lean();
    return result.map((item) => item.naziv_mesto);
  } catch (error) {
    console.error("Error finding mesta", error);
    throw error;
  }
};

export const getMesta = async (): Promise<MestoFromDBType[]> => {
  try {
    const result = await Mesto.find({}).sort({ naziv_mesto: 1 }).lean();
    return result.map((item) => ({
      _id: item._id.toString(),
      naziv_mesto: item.naziv_mesto,
      postanski_broj: item.postanski_broj,
      tip: item.tip,
      parent: item.parent?.toString() ?? null,
    }));
  } catch (error) {
    console.error("Error finding mesta", error);
    throw error;
  }
};

// The selected mesta plus every mesto under them: Beograd → Mladenovac → …
export const expandMesta = async (
  ids: Types.ObjectId[],
): Promise<Types.ObjectId[]> => {
  const result = await Mesto.aggregate<{ deca: Types.ObjectId[] }>([
    { $match: { _id: { $in: ids } } },
    {
      $graphLookup: {
        from: "mesta",
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "parent",
        as: "deca",
      },
    },
    { $project: { _id: 0, deca: "$deca._id" } },
  ]);
  return [...ids, ...result.flatMap((m) => m.deca)];
};
