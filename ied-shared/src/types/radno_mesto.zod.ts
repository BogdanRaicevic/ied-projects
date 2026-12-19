import { z } from "zod";

export const RadnoMestoSchema = z.object({
  radno_mesto: z
    .string()
    .trim()
    .min(1, "Radno mesto je obavezno")
    .max(100, "Radno mesto ne može biti duže od 100 karaktera"),
});

export const RadnoMestoFromDBSchema = RadnoMestoSchema.extend({
  _id: z.string(),
});

export type RadnoMestoType = z.infer<typeof RadnoMestoSchema>;
export type RadnoMestoFromDBType = z.infer<typeof RadnoMestoFromDBSchema>;

export const DeleteRadnoMestoQuerySchema = z.object({
  radnoMestoId: z.string().optional(),
});
