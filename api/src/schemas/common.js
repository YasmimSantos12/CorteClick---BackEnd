import { z } from "zod";

export const idParams = z.object({
  id: z.coerce.number().int().positive()
});

export const optionalText = z.string().trim().max(1000).nullable().optional();
