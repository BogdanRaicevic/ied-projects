import { z } from "zod";
import { zObjectId } from "./objectId.zod";

export const TipFirmeSchema = z.object({
  tip_firme: z
    .string()
    .trim()
    .min(1, "Tip firme je obavezan")
    .max(100, "Tip firme ne može biti duži od 100 karaktera"),
});

export const TipFirmeFromDBSchema = TipFirmeSchema.extend({
  _id: z.string(),
});

export type TipFirmeType = z.infer<typeof TipFirmeSchema>;
export type TipFirmeFromDBType = z.infer<typeof TipFirmeFromDBSchema>;

// Strict: an unknown key must not be read as "no zamena" and fall back.
export const DeleteTipFirmeQuerySchema = z.strictObject({
  zamenaId: zObjectId.optional(),
});
