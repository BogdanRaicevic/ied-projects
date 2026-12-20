import { z } from "zod";

export const DelatnostFromDBSchema = z.object({
  _id: z.string(),
  delatnost: z.string(),
});

export type DelatnostFromDBType = z.infer<typeof DelatnostFromDBSchema>;
