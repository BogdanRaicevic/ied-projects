import type { Brend, BrendType } from "ied-shared";
import { BrendModel } from "../models/brend.model";

export const getBrendovi = (): Promise<BrendType[]> =>
  BrendModel.find().sort({ _id: 1 }).lean();

export const getBrend = async (sifra: Brend): Promise<BrendType> => {
  const brend = await BrendModel.findOne({ sifra: { $eq: sifra } }).lean();
  if (!brend) {
    throw new Error(
      `Brend "${sifra}" is missing from the brendovi collection.`,
    );
  }
  return brend;
};
