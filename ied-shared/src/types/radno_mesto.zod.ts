import { z } from "zod";
import { zObjectId } from "./objectId.zod";

export const RadnoMestoSchema = z.object({
  radno_mesto: z
    .string()
    .trim()
    .min(1, "Radno mesto je obavezno")
    .max(100, "Radno mesto ne može biti duže od 100 karaktera"),
  parent: zObjectId.nullable(),
});

export const RadnoMestoFromDBSchema = RadnoMestoSchema.extend({
  _id: z.string(),
});

export type RadnoMestoType = z.infer<typeof RadnoMestoSchema>;
// An edit sends only the changed fields; a missing field keeps its stored value.
export const RadnoMestoUpdateSchema = RadnoMestoSchema.partial();
export type RadnoMestoUpdateType = z.infer<typeof RadnoMestoUpdateSchema>;
export type RadnoMestoFromDBType = z.infer<typeof RadnoMestoFromDBSchema>;

// Strict: an unknown key must not be read as "no zamena" and fall back.
export const DeleteRadnoMestoQuerySchema = z.strictObject({
  zamenaId: z.string().optional(),
});
