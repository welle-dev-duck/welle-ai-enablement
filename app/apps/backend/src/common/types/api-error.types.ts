export const ApiErrorCode = {
  INVALID: 'REQUEST_INVALID',
  UNAUTHENTICATED: 'AUTH_REQUIRED',
  FORBIDDEN: 'ACCESS_DENIED',
  MISSING: 'RESOURCE_NOT_FOUND',
  GONE: 'RESOURCE_GONE',
  CONFLICT: 'RESOURCE_CONFLICT',
  TOO_LARGE: 'UPLOAD_TOO_LARGE',
  RATE_LIMITED: 'RATE_LIMITED',
  UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  INTERNAL: 'INTERNAL_ERROR',
} as const;
export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];
export const statusErrorCodes: Record<number, ApiErrorCode> = {
  400: ApiErrorCode.INVALID,
  401: ApiErrorCode.UNAUTHENTICATED,
  403: ApiErrorCode.FORBIDDEN,
  404: ApiErrorCode.MISSING,
  409: ApiErrorCode.CONFLICT,
  410: ApiErrorCode.GONE,
  413: ApiErrorCode.TOO_LARGE,
  429: ApiErrorCode.RATE_LIMITED,
  503: ApiErrorCode.UNAVAILABLE,
};
