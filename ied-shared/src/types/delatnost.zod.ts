import { z } from "zod";
import { zObjectId } from "./objectId.zod";

export const DelatnostSchema = z.object({
  delatnost: z
    .string()
    .trim()
    .min(1, "Delatnost je obavezna")
    .max(100, "Delatnost ne može biti duža od 100 karaktera"),
  parent: zObjectId.nullable(),
});

export const DelatnostFromDBSchema = DelatnostSchema.extend({
  _id: z.string(),
});

export type DelatnostType = z.infer<typeof DelatnostSchema>;
export type DelatnostFromDBType = z.infer<typeof DelatnostFromDBSchema>;

// Strict: an unknown key must not be read as "no zamena" and fall back.
export const DeleteDelatnostQuerySchema = z.strictObject({
  zamenaId: zObjectId.optional(),
});
