import { StanjeFirme } from "../models/stanje_firme.model";

export const getAllStanjaFirmi = async () => {
  const result = await StanjeFirme.find({}, { _id: 0 }).exec();
  return result.map((item) => item.stanje_firme);
};
