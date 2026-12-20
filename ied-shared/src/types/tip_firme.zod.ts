import { z } from "zod";

export const TipFirmeFromDBSchema = z.object({
  _id: z.string(),
  tip_firme: z.string(),
});

export type TipFirmeFromDBType = z.infer<typeof TipFirmeFromDBSchema>;
