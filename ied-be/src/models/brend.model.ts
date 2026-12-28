import { Brend, type BrendType } from "ied-shared";
import { model, Schema } from "mongoose";

const brendSchema = new Schema<BrendType>(
  {
    sifra: {
      type: String,
      enum: Object.values(Brend),
      required: true,
      unique: true,
    },
    naziv: { type: String, required: true },
    kontaktTelefoni: { type: [String], default: [] },
    pib: { type: Number, required: true },
    maticniBroj: { type: Number, required: true },
    brojResenjaOEvidencijiZaPDV: { type: String },
    tekuciRacuni: { type: [String], default: [] },
    pdvObveznik: { type: Boolean, required: true },
  },
  // No `id` virtual: the business key is `sifra`, Mongo's key is `_id`.
  { collection: "brendovi", id: false },
);

export const BrendModel = model<BrendType>("Brend", brendSchema);
