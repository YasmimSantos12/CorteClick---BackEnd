import { z } from "zod";

export const registerBody = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  phone: z.string().trim().max(20).optional(),
  role: z.enum(["CLIENT", "PROFESSIONAL"]).default("CLIENT")
});

export const loginBody = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

export const forgotPasswordBody = z.object({
  email: z.string().trim().email()
});

export const resetPasswordBody = z.object({
  token: z.string().min(32),
  password: z.string().min(8).max(72)
});
