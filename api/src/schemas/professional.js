import { z } from "zod";
import { optionalText } from "./common.js";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:mm.");

export const professionalBody = z.object({
  userId: z.number().int().positive(),
  specialty: z.string().trim().min(2).max(120),
  description: optionalText,
  phone: z.string().trim().max(20).nullable().optional(),
  startTime: time,
  endTime: time,
  availableDays: z.array(z.enum([
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
  ])).min(1)
}).refine((value) => value.endTime > value.startTime, {
  path: ["endTime"],
  message: "O horário final deve ser posterior ao horário inicial."
});
