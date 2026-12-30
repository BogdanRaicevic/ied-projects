import { Brend } from "ied-shared";
import { model, Schema, Types } from "mongoose";

export type SeminarType = {
  _id: Types.ObjectId;
  naziv: string;
  predavac?: string;
  lokacija?: string;
  offlineCena?: number;
  onlineCena?: number;
  datumi?: Date[];
  detalji?: string;
  prijave: PrijavaType[];
  tipSeminara?: Types.ObjectId;
  brend?: Brend;
};

type TransferType = {
  seminar_id: Types.ObjectId;
  naziv: string;
  firstDateOfSeminar?: Date;
};

export type PrijavaType = {
  _id?: Types.ObjectId;
  firma_id: Types.ObjectId;
  firma_naziv: string;
  firma_email?: string;
  firma_telefon?: string;

  zaposleni_id: Types.ObjectId;
  zaposleni_ime?: string;
  zaposleni_prezime?: string;
  zaposleni_email?: string;
  zaposleni_telefon?: string;
  prisustvo: "online" | "offline";
  vrsta_prijave: "telefon" | "email" | "drustvene_mreze";
  komercijalista?: string;
  createdAt?: Date;
  noShow?: boolean;
  transferredTo?: TransferType;
  transferredFrom?: TransferType;
};

const transferSchema = new Schema<TransferType>(
  {
    seminar_id: { type: Schema.Types.ObjectId, required: true },
    naziv: { type: String, required: true },
    firstDateOfSeminar: Date,
  },
  { _id: false },
);

const prijavaSchema = new Schema<PrijavaType>({
  _id: { type: Schema.Types.ObjectId, default: () => new Types.ObjectId() },
  firma_id: { type: Schema.Types.ObjectId, required: true },
  zaposleni_id: { type: Schema.Types.ObjectId, required: true },
  firma_naziv: { type: String, required: true },
  firma_email: String,
  firma_telefon: String,
  zaposleni_ime: String,
  zaposleni_prezime: String,
  zaposleni_email: String,
  zaposleni_telefon: String,
  prisustvo: { type: String, enum: ["online", "offline"] },
  vrsta_prijave: {
    type: String,
    enum: ["telefon", "email", "drustvene_mreze"],
  },
  komercijalista: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
  noShow: Boolean,
  transferredTo: transferSchema,
  transferredFrom: transferSchema,
});

const seminarSchema = new Schema<SeminarType>(
  {
    naziv: { type: String, required: true },
    predavac: { type: String, required: false },
    lokacija: { type: String, required: false },
    offlineCena: { type: Number, required: false },
    onlineCena: { type: Number, required: false },
    datumi: { type: [Date], default: [] },
    detalji: { type: String, required: false },
    prijave: [prijavaSchema],
    tipSeminara: {
      type: Schema.Types.ObjectId,
      ref: "TipSeminara",
      required: false,
    },
    brend: { type: String, enum: Object.values(Brend) },
  },
  { collection: "seminari" },
);

export const Seminar = model<SeminarType>("Seminar", seminarSchema);
