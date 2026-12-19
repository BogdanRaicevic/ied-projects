import { MAILING_STATUS, type MailingStatus } from "ied-shared";
import { Schema, Types } from "mongoose";

export type Zaposleni = {
  _id: Types.ObjectId;
  ID_kontakt_osoba: number;
  ime: string;
  prezime: string;
  radno_mesto: Types.ObjectId;
  telefon: string;
  fax: string;
  e_mail: string;
  kontaktiran_puta: number;
  ucesce_na_seminarima: number;
  komentar: string;
  mailing_status: MailingStatus;
  created_at: Date;
  updated_at: Date;
};

export const zaposleniSchema = new Schema<Zaposleni>(
  {
    _id: { type: Schema.Types.ObjectId, default: () => new Types.ObjectId() },
    ID_kontakt_osoba: Number,
    ime: String,
    prezime: String,
    radno_mesto: { type: Schema.Types.ObjectId, ref: "RadnoMesto" },
    telefon: String,
    e_mail: String,
    komentar: String,
    mailing_status: {
      type: String,
      enum: Object.values(MAILING_STATUS),
      default: MAILING_STATUS.SUBSCRIBED,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);
