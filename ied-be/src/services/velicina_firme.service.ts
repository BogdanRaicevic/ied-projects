import { VelicineFirmi } from "../models/velicina_firme.model";

export const getAllVelicineFirmi = async () => {
  const result = await VelicineFirmi.find({}, { velicina_firme: 1, _id: 0 })
    .sort({ velicina_firme: 1 })
    .exec();
  return result.map((item) => item.velicina_firme);
};
