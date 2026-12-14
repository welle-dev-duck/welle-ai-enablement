export const apiErrorKeys = {
  REQUEST_INVALID: "errors.api.invalid",
  AUTH_REQUIRED: "errors.api.unauthenticated",
  ACCESS_DENIED: "errors.api.forbidden",
  RESOURCE_NOT_FOUND: "errors.api.missing",
  RESOURCE_GONE: "errors.api.missing",
  RESOURCE_CONFLICT: "errors.api.conflict",
  UPLOAD_TOO_LARGE: "errors.api.tooLarge",
  RATE_LIMITED: "errors.api.rateLimited",
  SERVICE_UNAVAILABLE: "errors.api.unavailable",
  INTERNAL_ERROR: "errors.api.internal",
} as const;
