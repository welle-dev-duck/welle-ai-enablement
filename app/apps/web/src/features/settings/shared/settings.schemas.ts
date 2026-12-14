import { z } from "zod";
export const ProfileInputSchema = z.object({
  firstName: z.string().trim().min(1).max(40),
  lastName: z.string().trim().min(1).max(40),
});
export const EmailInputSchema = z.object({
  email: z.string().trim().pipe(z.email().max(254)),
});

export const PreferencesInputSchema = z.object({
  language: z.enum(["hu"]),
  appearance: z.enum(["system", "light", "dark"]),
});
