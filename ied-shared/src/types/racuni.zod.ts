import { z } from "zod";
import { zDate, zOptionalDate, zTypedDate } from "./date.zod";

export const PrimalacRacunaZod = z.object({
  firma_id: z.string(),
  naziv: z.string().min(1, { message: "Naziv primaoca je obavezan" }),
  adresa: z.string().optional(),
  pib: z.string().optional(),
  maticniBroj: z.string().optional(),
  mesto: z.string().optional(),
});

export const SeminarRacunZod = z.object({
  seminar_id: z.string(),
  naziv: z.string().min(1, { message: "Naziv seminara je obavezan" }),
  datum: zDate("Datum seminara je obavezan"),
  lokacija: z.string().optional(),
  jedinicaMere: z.string().optional(),
  brojUcesnikaOnline: z.number().min(0).default(0),
  brojUcesnikaOffline: z.number().min(0).default(0),
  onlineCena: z.coerce.number<number | string>().min(0).default(0),
  offlineCena: z.coerce.number<number | string>().min(0).default(0),
});

export const CalculationsRacunZod = z.object({
  onlineUkupnaNaknada: z.coerce.number<number | string>().min(0).default(0),
  offlineUkupnaNaknada: z.coerce.number<number | string>().min(0).default(0),
  onlinePoreskaOsnovica: z.coerce.number<number | string>().min(0).default(0),
  offlinePoreskaOsnovica: z.coerce.number<number | string>().min(0).default(0),
  popustOnline: z.coerce
    .number<number | string>()
    .min(0, { message: "Popust online mora biti između 0 i 100" })
    .max(100, { message: "Popust online mora biti između 0 i 100" })
    .default(0),
  popustOffline: z.coerce
    .number<number | string>()
    .min(0, { message: "Popust offline mora biti između 0 i 100" })
    .max(100, { message: "Popust offline mora biti između 0 i 100" })
    .default(0),
  pdvOnline: z.coerce.number<number | string>().min(0).default(0),
  pdvOffline: z.coerce.number<number | string>().min(0).default(0),
  avansPdv: z.coerce.number<number | string>().min(0).default(0),
  avans: z.coerce.number<number | string>().min(0).default(0),
  ukupnaNaknada: z.coerce.number<number | string>().min(0).default(0),
  ukupanPdv: z.coerce.number<number | string>().min(0).default(0),
  avansBezPdv: z.coerce.number<number | string>().min(0).default(0),
  placeno: z.coerce.number<number | string>().min(0).default(0),
});

export enum TipRacuna {
  PREDRACUN = "predracun",
  AVANSNI_RACUN = "avansniRacun",
  KONACNI_RACUN = "konacniRacun",
  RACUN = "racun",
}

export enum Brend {
  IED = "ied",
  PERMANENT = "permanent",
  BS = "bs",
}

export const RacunZod = z.object({
  brend: z.enum(Brend),
  tipRacuna: z.enum(TipRacuna),
  tekuciRacun: z.string().min(1, { message: "Tekući račun je obavezan" }),
  primalacRacuna: PrimalacRacunaZod,
  seminar: SeminarRacunZod,
  calculations: CalculationsRacunZod,
  rokZaUplatu: z.coerce.number<number | string>().default(0),
  datumUplateAvansa: z.coerce.date<Date | string>().nullable().optional(),
  pozivNaBroj: z.string().optional(),
  created_at: zOptionalDate(),
  updated_at: zOptionalDate(),
  stopaPdv: z.coerce.number<number | string>().default(20),
  linkedPozivNaBroj: z.string().optional(),
  _id: z.string().optional(),
});

// RacunZod also reads saved invoices, so only saving checks the year.
export const SaveRacunZod = RacunZod.extend({
  datumUplateAvansa: zTypedDate().nullable().optional(),
});

export const RacunQueryZod = z.object({
  pozivNaBroj: z.string().min(1, "pozivNaBroj is required"),
  brend: z.enum(Brend),
  tipRacuna: z.enum(TipRacuna).optional(),
});

export const PretrageRacunaZod = z.object({
  pozivNaBroj: z
    .string()
    .regex(/^\d*$/, "Poziv na broj mora sadržati samo cifre")
    .optional(),
  datumOd: zOptionalDate(),
  datumDo: zOptionalDate(),
  brend: z.array(z.enum(Brend)).optional(),
  tipRacuna: z.array(z.enum(TipRacuna)).optional(),
  imeFirme: z.string().optional(),
  pibFirme: z
    .string()
    .regex(/^\d*$/, "PIB mora sadržati samo cifre")
    .optional(),
  nazivSeminara: z.string().optional(),
});

export const ExtendedSearchRacunZod = PretrageRacunaZod.extend({
  pageIndex: z.number().int().min(0).default(0),
  pageSize: z.number().int().min(1).max(100).default(10),
});

// Inferred Types
export type RacunType = z.infer<typeof RacunZod>;
export type PrimalacRacunaType = z.infer<typeof PrimalacRacunaZod>;
export type SeminarRacunType = z.infer<typeof SeminarRacunZod>;
export type CalculationsRacunType = z.infer<typeof CalculationsRacunZod>;
export type RacunQueryType = z.infer<typeof RacunQueryZod>;
export type PretrageRacunaType = z.infer<typeof PretrageRacunaZod>;
export type ExtendedSearchRacunType = z.infer<typeof ExtendedSearchRacunZod>;
