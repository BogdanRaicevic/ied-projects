import { model, Schema, type Types } from "mongoose";

export type VelicineFirmiType = {
  _id: Types.ObjectId;
  velicina_firme: string;
};

const velicineFirmeSchema = new Schema<VelicineFirmiType>(
  {
    velicina_firme: { type: String, required: true },
  },
  { collection: "velicine_firmi" },
);

export const VelicineFirmi = model<VelicineFirmiType>(
  "VelicineFirmi",
  velicineFirmeSchema,
);
