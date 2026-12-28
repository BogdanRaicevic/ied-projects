import { model, Schema, type Types } from "mongoose";

export type DelatnostType = {
  _id: Types.ObjectId;
  delatnost: string;
  parent: Types.ObjectId | null;
};

const delatnostSchema = new Schema<DelatnostType>(
  {
    delatnost: { type: String, required: true },
    parent: { type: Schema.Types.ObjectId, ref: "Delatnost", default: null },
  },
  { collection: "delatnosti" },
);

export const Delatnost = model<DelatnostType>("Delatnost", delatnostSchema);
