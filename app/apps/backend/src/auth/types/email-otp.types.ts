export const EmailOtpPolicy = {
  LENGTH: 6,
  EXPIRES_IN_SECONDS: 300,
  ALLOWED_ATTEMPTS: 3,
} as const;

export const RetiredPasswordPaths = [
  '/sign-in/email',
  '/sign-up/email',
  '/change-password',
  '/set-password',
  '/request-password-reset',
  '/reset-password',
  '/change-email',
  '/send-verification-email',
  '/verify-email',
  '/email-otp/request-password-reset',
  '/email-otp/reset-password',
  '/forget-password/email-otp',
] as const;
