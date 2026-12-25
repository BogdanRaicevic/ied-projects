import type { ParametriPretrage } from "ied-shared";
import { Pretrage } from "../models/pretrage.model";
import { ExpectedError } from "../utils/expectedError";

export const getAllPretrage = () => Pretrage.find({}).exec();

export const savePretraga = async (
  queryParameters: ParametriPretrage,
  { id, naziv }: { id?: string; naziv: string },
) => {
  const data = {
    ...queryParameters,
    nazivPretrage: naziv || "pretraga bez imena",
  };
  const replaced =
    id &&
    (await Pretrage.findOneAndReplace({ _id: id }, data, {
      runValidators: true,
    }));
  if (!replaced) await Pretrage.create(data);
};

export const deletePretraga = async (id: string) => {
  await Pretrage.findByIdAndDelete(id).orFail(
    () => new ExpectedError(404, "Pretraga nije pronađena."),
  );
};
