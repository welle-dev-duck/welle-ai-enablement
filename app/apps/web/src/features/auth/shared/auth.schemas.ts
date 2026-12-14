import { z } from "zod";
export const OnboardingNameSchema = z.object({
  name: z.string().trim().min(1).max(100),
});
export const AuthEmailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});
export const AuthCodeSchema = z.object({ otp: z.string().regex(/^\d{6}$/) });
