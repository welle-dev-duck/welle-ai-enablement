export const ApplicationErrorKind = {
  INVALID: 'invalid',
  NOT_FOUND: 'not_found',
  CONFLICT: 'conflict',
  FORBIDDEN: 'forbidden',
  GONE: 'gone',
  UNAVAILABLE: 'unavailable',
  INTERNAL: 'internal',
} as const;

export type ApplicationErrorKind =
  (typeof ApplicationErrorKind)[keyof typeof ApplicationErrorKind];
