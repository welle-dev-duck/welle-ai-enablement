export const AuthStep = { EMAIL: "email", CODE: "code" } as const;
export type AuthStep = (typeof AuthStep)[keyof typeof AuthStep];
export const EmailChangeStep = {
  EMAIL: "email",
  CURRENT: "current",
  NEW: "new",
} as const;
export type EmailChangeStep =
  (typeof EmailChangeStep)[keyof typeof EmailChangeStep];
export const AuthProvider = { GOOGLE: "google", APPLE: "apple" } as const;
export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];
export const OtpPurpose = {
  SIGN_IN: "sign-in",
  VERIFY_EMAIL: "email-verification",
  CHANGE_EMAIL: "change-email",
} as const;
export const OtpPolicy = {
  LENGTH: 6,
  RESEND_SECONDS: 60,
  COUNTDOWN_EVENT: "welle:otp-countdown",
} as const;
