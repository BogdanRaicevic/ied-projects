import { MAILING_STATUS, type MailingStatus } from "ied-shared";
import { model, Schema, type Types } from "mongoose";
import {
  type LastContactedType,
  lastContactedSchema,
} from "./last_contacted.model";
import { type Zaposleni, zaposleniSchema } from "./zaposleni.model";

type FirmaType = {
  _id: Types.ObjectId;
  naziv_firme: string;
  adresa?: string;
  PIB?: string;
  telefon?: string;
  e_mail?: string;
  tip_firme?: Types.ObjectId;
  delatnost?: Types.ObjectId;
  komentar?: string;
  created_at: Date | null;
  updated_at: Date;
  stanje_firme?: string;
  zaposleni: Zaposleni[];
  velicina_firme?: string;
  jbkjs?: string;
  maticni_broj?: string;
  mailing_status: MailingStatus;
  mesto?: Types.ObjectId;
  last_contacted: LastContactedType[];
};

const firmaSchema = new Schema<FirmaType>(
  {
    naziv_firme: { type: String, required: true },
    adresa: String,
    PIB: String,
    telefon: String,
    e_mail: String,
    velicina_firme: String,
    tip_firme: { type: Schema.Types.ObjectId, ref: "TipFirme" },
    delatnost: { type: Schema.Types.ObjectId, ref: "Delatnost" },
    komentar: String,
    stanje_firme: String,
    zaposleni: { type: [zaposleniSchema], default: [] },
    jbkjs: String,
    maticni_broj: String,
    mailing_status: {
      type: String,
      enum: Object.values(MAILING_STATUS),
      default: MAILING_STATUS.SUBSCRIBED,
    },
    mesto: { type: Schema.Types.ObjectId, ref: "Mesto" },
    last_contacted: { type: [lastContactedSchema], default: [] },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

const Firma = model<FirmaType>("Firma", firmaSchema);

export { Firma, type FirmaType };
