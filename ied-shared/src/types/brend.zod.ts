import { z } from "zod";
import { Brend } from "./racuni.zod";

// One document of the `brendovi` collection (GET /api/brendovi).
// `sifra` is the business code. `_id` is assigned by Mongo.
export const BrendZod = z.object({
  _id: z.string().optional(),
  sifra: z.enum(Brend),
  naziv: z.string(),
  kontaktTelefoni: z.array(z.string()),
  pib: z.number(),
  maticniBroj: z.number(),
  brojResenjaOEvidencijiZaPDV: z.string().optional(),
  tekuciRacuni: z.array(z.string()),
  pdvObveznik: z.boolean(),
});

export type BrendType = z.infer<typeof BrendZod>;
