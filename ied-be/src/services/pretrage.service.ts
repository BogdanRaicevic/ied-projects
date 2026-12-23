import type { ParametriPretrage } from "ied-shared";
import { Types } from "mongoose";
import { Pretrage } from "../models/pretrage.model";

export const getAllPretrage = () => Pretrage.find({}).exec();

export const savePretraga = async (
  queryParameters: ParametriPretrage,
  { id, naziv }: { id?: string; naziv: string },
) => {
  // Replace, not $set: a filter missing from the request must not stay saved.
  await Pretrage.findOneAndReplace(
    { _id: id ?? new Types.ObjectId() },
    { ...queryParameters, nazivPretrage: naziv || "pretraga bez imena" },
    { upsert: true, runValidators: true },
  );
};

export const deletePretraga = async (id: string) => {
  await Pretrage.findByIdAndDelete(id);
};
