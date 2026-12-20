import { z } from "zod";
import { MESTO_TIP } from "../constants/mesto";
import { zObjectId } from "./objectId.zod";

export const MestoSchema = z.object({
  naziv_mesto: z
    .string()
    .trim()
    .min(1, "Naziv mesta je obavezan")
    .max(100, "Naziv mesta ne može biti duži od 100 karaktera"),
  postanski_broj: z
    .string()
    .trim()
    .max(20, "Poštanski broj ne može biti duži od 20 karaktera")
    .optional(),
  tip: z.enum(MESTO_TIP),
  parent: zObjectId.nullable(),
});

export const MestoFromDBSchema = MestoSchema.extend({
  _id: z.string(),
});

export type MestoType = z.infer<typeof MestoSchema>;
export type MestoFromDBType = z.infer<typeof MestoFromDBSchema>;

// Strict: an unknown key must not be read as "no zamena" and clear firme.
export const DeleteMestoQuerySchema = z.strictObject({
  zamenaId: zObjectId.optional(),
});
