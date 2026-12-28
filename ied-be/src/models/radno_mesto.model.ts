import { model, Schema, type Types } from "mongoose";

export type RadnoMestoType = {
  _id: Types.ObjectId;
  radno_mesto: string;
  parent: Types.ObjectId | null;
};

const radnoMestoSchema = new Schema<RadnoMestoType>(
  {
    radno_mesto: { type: String, required: true },
    parent: { type: Schema.Types.ObjectId, ref: "RadnoMesto", default: null },
  },
  { collection: "radna_mesta" },
);

export const RadnoMesto = model<RadnoMestoType>("RadnoMesto", radnoMestoSchema);
