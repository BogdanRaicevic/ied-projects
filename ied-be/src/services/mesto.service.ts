import type { MestoFromDBType } from "ied-shared";
import { Mesto } from "../models/mesto.model";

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

// "" or a row deleted while the form was open → no mesto.
export const resolveMestoId = async (id?: string | null) =>
  id && (await Mesto.exists({ _id: id })) ? id : null;
