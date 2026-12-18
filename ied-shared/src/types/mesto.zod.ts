import { z } from "zod";
import { MESTO_TIP } from "../constants/mesto";

export const MestoSchema = z.object({
  naziv_mesto: z.string(),
  postanski_broj: z.string().optional(),
  tip: z.enum(MESTO_TIP),
  parent: z.string().nullable(),
});

export const MestoFromDBSchema = MestoSchema.extend({
  _id: z.string(),
});

export type MestoType = z.infer<typeof MestoSchema>;
export type MestoFromDBType = z.infer<typeof MestoFromDBSchema>;
