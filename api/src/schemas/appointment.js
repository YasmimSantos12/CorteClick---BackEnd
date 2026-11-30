import { z } from "zod";
import { optionalText } from "./common.js";

export const appointmentBody = z.object({
  clientId: z.number().int().positive(),
  professionalId: z.number().int().positive(),
  serviceId: z.number().int().positive(),
  appointmentDate: z.string().datetime().transform((value) => new Date(value)),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).default("PENDING"),
  notes: optionalText
});
