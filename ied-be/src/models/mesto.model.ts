import { MESTO_TIP, type MestoTip } from "ied-shared";
import { model, Schema, type Types } from "mongoose";

export type MestoType = {
  _id: Types.ObjectId;
  naziv_mesto: string;
  ID_mesto: number;
  postanski_broj?: string;
  tip: MestoTip;
  parent: Types.ObjectId | null;
};

const mestoSchema = new Schema<MestoType>(
  {
    naziv_mesto: { type: String, required: true },
    postanski_broj: { type: String, required: false },
    ID_mesto: { type: Number, required: false },
    tip: {
      type: String,
      enum: Object.values(MESTO_TIP),
      required: true,
      default: MESTO_TIP.mesto,
    },
    parent: { type: Schema.Types.ObjectId, ref: "Mesto", default: null },
  },
  { collection: "mesta" },
);

export const Mesto = model<MestoType>("Mesto", mestoSchema);
