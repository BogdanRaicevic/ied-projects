import z from "zod";

export const zObjectId = z.hex().length(24);
