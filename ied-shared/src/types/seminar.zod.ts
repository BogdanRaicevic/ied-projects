import { z } from "zod";
import { zDate, zOptionalDate, zTypedDate } from "./date.zod";
import { zObjectId } from "./objectId.zod";
import { Brend } from "./racuni.zod";

// A copy, so it stays readable after that seminar is deleted.
const TransferSchema = z.object({
  seminar_id: z.string(),
  naziv: z.string(),
  firstDateOfSeminar: zOptionalDate(),
});

export const PrijavaSchema = z.object({
  _id: z.string().optional(),
  firma_id: z.string(),
  firma_naziv: z.string(),
  firma_email: z.string().optional(),
  firma_telefon: z.string().optional(),
  zaposleni_id: z.string(),
  zaposleni_ime: z.string().optional(),
  zaposleni_prezime: z.string().optional(),
  zaposleni_email: z.string().optional(),
  zaposleni_telefon: z.string().optional(),
  prisustvo: z.enum(["online", "offline"]).default("offline"),
  vrsta_prijave: z
    .enum(["telefon", "email", "drustvene_mreze"])
    .default("email"),
  komercijalista: z.string().optional(),
  createdAt: zOptionalDate(),
  noShow: z.boolean().optional(),
  transferredTo: TransferSchema.optional(),
  transferredFrom: TransferSchema.optional(),
});

// The backend copies the name, email and phone from the firma.
export const CreatePrijavaSchema = PrijavaSchema.pick({
  prisustvo: true,
  vrsta_prijave: true,
  komercijalista: true,
}).extend({ zaposleni_id: zObjectId });

export type CreatePrijavaType = z.infer<typeof CreatePrijavaSchema>;

export const NoShowSchema = PrijavaSchema.pick({ noShow: true }).required();

export const TransferPrijavaSchema = z.object({
  seminar_id: zObjectId,
  prisustvo: z.enum(["online", "offline"]),
});

const zCena = z
  .number("Cena je obavezna")
  .nonnegative("Cena ne može biti negativna");

const zBrend = z.enum(Brend, "Izaberite brend");

// The seminar's own fields. prijave are saved on their own.
export const SeminarFormSchema = z.object({
  naziv: z.string().min(1, "Naziv seminara je obavezan"),
  predavac: z.string().optional(),
  lokacija: z.string().optional(),
  offlineCena: zCena,
  onlineCena: zCena,
  datumi: z.array(zTypedDate()),
  detalji: z.string().optional(),
  tipSeminara: zObjectId.or(z.literal("")).nullable().optional(),
  brend: zBrend,
});

// Built from the schema without defaults: partial() would fill them in, so
// renaming a seminar would set its prices to 0.
export const UpdateSeminarSchema = SeminarFormSchema.partial();

export const SeminarSchema = SeminarFormSchema.extend({
  _id: z.string().optional(),
  offlineCena: zCena.default(0),
  onlineCena: zCena.default(0),
  datumi: z.array(zDate()).default(() => [new Date()]),
  prijave: z.array(PrijavaSchema).default([]),
  brend: zBrend.optional(), // missing on older seminari until someone picks it
});

export const SeminarSearchResultsSchema = z.object({
  seminari: z.array(SeminarSchema),
  totalDocuments: z.number(),
  totalPages: z.number(),
});

export type SeminarSearchResults = z.infer<typeof SeminarSearchResultsSchema>;

// Filter only: finds the older seminari without a brend.
export const BEZ_BRENDA = "bez_brenda";

export const SeminarQueryParamsSchema = z.object({
  naziv: z.string().default(""),
  lokacija: z.string().default(""),
  predavac: z.string().default(""),
  datumOd: zOptionalDate(),
  datumDo: zOptionalDate(),
  tipSeminara: z.array(zObjectId).default([]),
  brend: z.enum(Brend).or(z.literal(BEZ_BRENDA)).optional(),
});

export type PrijavaZodType = z.infer<typeof PrijavaSchema>;
export type SeminarZodType = z.infer<typeof SeminarSchema>;
export type SeminarFormType = z.infer<typeof SeminarFormSchema>;
export type UpdateSeminarType = z.infer<typeof UpdateSeminarSchema>;
export type SeminarQueryParams = z.infer<typeof SeminarQueryParamsSchema>;

export const ExtendedSearchSeminarZod = SeminarQueryParamsSchema.extend({
  pageIndex: z.number().int().min(0).default(0),
  pageSize: z.number().int().min(1).max(100).default(50),
});

export type ExtendedSearchSeminarType = z.infer<
  typeof ExtendedSearchSeminarZod
>;

export const FirmaSeminarSearchParamsSchema = z.object({
  nazivFirme: z.string().default(""),
  nazivSeminara: z.string().default(""),
  tipFirme: z.array(zObjectId).default([]),
  delatnost: z.array(zObjectId).default([]),
  radnaMesta: z.array(zObjectId).default([]),
  velicineFirme: z.array(z.string()).default([]),
  predavac: z.string().default(""),
  datumOd: zOptionalDate(),
  datumDo: zOptionalDate(),
  tipSeminara: z.array(zObjectId).default([]),
});

export type FirmaSeminarSearchParams = z.infer<
  typeof FirmaSeminarSearchParamsSchema
>;

export const SeminarDetailSchema = z.object({
  seminar_id: z.string(),
  naziv: z.string(),
  predavac: z.string(),
  datumi: z.array(zDate()),
  offlineCena: z.number(),
  onlineCena: z.number(),
  totalUcesnici: z.number(),
  onlineUcesnici: z.number(),
  offlineUcesnici: z.number(),
});
export type SeminarDetail = z.infer<typeof SeminarDetailSchema>;

export const FirmaSeminarSchema = z.object({
  firmaId: z.string(),
  naziv: z.string(),
  email: z.string(),
  mesto: z.string(),
  tipFirme: z.string(),
  delatnost: z.string(),
  brojSeminara: z.number(),
  totalUcesnici: z.number(),
  onlineUcesnici: z.number(),
  offlineUcesnici: z.number(),
  seminars: z.array(SeminarDetailSchema),
});
export type FirmaSeminar = z.infer<typeof FirmaSeminarSchema>;

export const FirmaSeminarResultSchema = z.object({
  firmas: z.array(FirmaSeminarSchema),
  totalDocuments: z.number(),
  totalPages: z.number(),
});
export type FirmaSeminarResult = z.infer<typeof FirmaSeminarResultSchema>;
