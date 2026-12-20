import {
  MAILING_STATUS,
  type MailingStatus,
  NEGACIJA,
  type NegacijaType,
} from "ied-shared";
import { model, Schema, type Types } from "mongoose";

export type PretrageType = {
  _id: Types.ObjectId;
  nazivPretrage: string;
  mesta: Types.ObjectId[];
  delatnosti: Types.ObjectId[];
  tipoviFirme: Types.ObjectId[];
  radnaMesta: Types.ObjectId[];
  velicineFirme: string[];
  negacije: NegacijaType[];
  imeFirme: string;
  email: string;
  pib: string;
  stanjaFirme: string[];
  jbkjs: string;
  maticniBroj: string;
  komentar: string;
  imePrezime: string;
  emailZaposlenog: string;
  firmaMailingStatus: MailingStatus[];
  zaposleniMailingStatus: MailingStatus[];
  tipoviSeminara: Types.ObjectId[];
  seminari: string[];
};

const pretrageSchema = new Schema<PretrageType>(
  {
    nazivPretrage: { type: String, required: true },
    mesta: [{ type: Schema.Types.ObjectId, ref: "Mesto" }],
    delatnosti: [{ type: Schema.Types.ObjectId, ref: "Delatnost" }],
    tipoviFirme: [{ type: Schema.Types.ObjectId, ref: "TipFirme" }],
    radnaMesta: [{ type: Schema.Types.ObjectId, ref: "RadnoMesto" }],
    velicineFirme: [{ type: String, ref: "VelicineFirmi" }],
    negacije: [{ type: String, enum: Object.values(NEGACIJA) }],
    imeFirme: { type: String },
    email: { type: String },
    pib: { type: String },
    stanjaFirme: [{ type: String, ref: "StanjeFirme" }],
    jbkjs: { type: String },
    maticniBroj: { type: String },
    komentar: { type: String },
    imePrezime: { type: String },
    emailZaposlenog: { type: String },
    firmaMailingStatus: [{ type: String, enum: Object.values(MAILING_STATUS) }],
    zaposleniMailingStatus: [
      { type: String, enum: Object.values(MAILING_STATUS) },
    ],
    tipoviSeminara: [{ type: Schema.Types.ObjectId, ref: "TipSeminara" }],
    seminari: [{ type: String, ref: "Seminar" }],
  },
  { collection: "pretrage" },
);

export const Pretrage = model<PretrageType>("Pretrage", pretrageSchema);
