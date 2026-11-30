import { z } from "zod";
import { optionalText } from "./common.js";

export const serviceBody = z.object({
  professionalId: z.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  price: z.number().positive(),
  duration: z.number().int().positive(),
  description: optionalText,
  isActive: z.boolean().default(true)
});
