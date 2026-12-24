import z from "zod";
import { SUPPRESSION_REASONS } from "../constants/email";
import { MAILING_STATUS } from "../constants/mailingStatus";
import { LastContactedFromDB } from "./last_contacted.zod";
import { zObjectId } from "./objectId.zod";

export const EmailSchema = z
  .string()
  .trim()
  .pipe(z.email("Neispravna email adresa").max(100, "Predugacka email adresa"));

export const ExportZaposlenihSchema = z.array(
  z.object({
    imePrezime: z.string().optional(),
    e_mail: EmailSchema.or(z.literal("")).optional(),
    firma_naziv: z.string().optional(),
  }),
);

export const ExportFirmaSchema = z.array(
  z.object({
    naziv_firme: z.string().optional(),
    e_mail: EmailSchema.or(z.literal("")).optional(),
  }),
);

export const ZaposleniSchema = z.object({
  _id: z.string().optional(),
  ime: z.string().optional(),
  prezime: z.string().optional(),
  e_mail: EmailSchema.or(z.literal("")).optional(),
  telefon: z.string().optional(),
  komentar: z.string().max(10000).optional(),
  // "" = none; the backend stores the fallback.
  radno_mesto: zObjectId.or(z.literal("")).optional(),
  mailing_status: z.enum(MAILING_STATUS).default(MAILING_STATUS.SUBSCRIBED),
});

export const FirmaSchema = z.object({
  _id: z.string().optional(),
  naziv_firme: z.string().max(100).optional(),
  adresa: z.string().max(150).optional(),
  PIB: z.string().or(z.literal("")).optional(),
  telefon: z.string().optional(),
  e_mail: EmailSchema.or(z.literal("")).optional(),
  // "" = none; the backend stores the fallback.
  tip_firme: zObjectId.or(z.literal("")).optional(),
  delatnost: zObjectId.or(z.literal("")).optional(),
  komentar: z.string().max(10000).optional(),
  stanje_firme: z.string().max(50).optional(),
  velicina_firme: z.string().optional(),
  zaposleni: z.array(ZaposleniSchema).optional(),
  jbkjs: z
    .string()
    .regex(/^\d{5}$/, "JBKJS moze da se sastoji samo od 5 brojeva")
    .or(z.literal(""))
    .optional(),
  maticni_broj: z.string().or(z.literal("")).optional(),
  // New contacts are subscribed (they asked us to); the BE still derives it
  // from the email (suppression list) and ignores the client's value.
  mailing_status: z.enum(MAILING_STATUS).default(MAILING_STATUS.SUBSCRIBED),
  // "" or null = none.
  mesto: zObjectId.or(z.literal("")).nullish(),
  last_contacted: z.array(LastContactedFromDB).optional(),
});

// The firma's own fields. zaposleni and last_contacted are saved on their own.
export const FirmaFormSchema = FirmaSchema.omit({
  _id: true,
  zaposleni: true,
  last_contacted: true,
});

export type ZaposleniType = z.infer<typeof ZaposleniSchema>;
export type FirmaType = z.infer<typeof FirmaSchema>;

export type ExportZaposlenih = z.infer<typeof ExportZaposlenihSchema>;
export type ExportFirma = z.infer<typeof ExportFirmaSchema>;

export const SuppressedEmailSchema = z.object({
  email: z.email("Neispravna email adresa"),
  reason: z.enum(SUPPRESSION_REASONS),
});

export type SuppressedEmail = z.infer<typeof SuppressedEmailSchema>;

// What staff can set by hand: spam comes only from imports.
export const SetSuppressedEmailSchema = SuppressedEmailSchema.extend({
  reason: z
    .enum(SUPPRESSION_REASONS)
    .exclude([SUPPRESSION_REASONS.SPAM_COMPLAINT]),
});

export type SetSuppressedEmail = z.infer<typeof SetSuppressedEmailSchema>;
