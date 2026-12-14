import { ApplicationErrorKind } from '../types/application-error.types.js';

export class ServiceError extends Error {
  constructor(
    readonly kind: ApplicationErrorKind,
    message: string,
    options?: ErrorOptions,
    readonly details?: Record<string, unknown>,
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class ServiceNotFoundError extends ServiceError {
  constructor(message = 'Not Found', options?: ErrorOptions) {
    super(ApplicationErrorKind.NOT_FOUND, message, options);
  }
}

export class ServiceConflictError extends ServiceError {
  constructor(message = 'Conflict', options?: ErrorOptions) {
    super(ApplicationErrorKind.CONFLICT, message, options);
  }
}

export class ServiceValidationError extends ServiceError {
  constructor(message = 'Bad Request') {
    super(ApplicationErrorKind.INVALID, message);
  }
}

export class ServiceForbiddenError extends ServiceError {
  constructor(message = 'Forbidden') {
    super(ApplicationErrorKind.FORBIDDEN, message);
  }
}

export class ServiceGoneError extends ServiceError {
  constructor(
    response: string | ({ message: string } & Record<string, unknown>),
  ) {
    super(
      ApplicationErrorKind.GONE,
      typeof response === 'string' ? response : response.message,
      undefined,
      typeof response === 'string' ? undefined : response,
    );
  }
}

export class ServiceUnavailableError extends ServiceError {
  constructor(message = 'Service Unavailable') {
    super(ApplicationErrorKind.UNAVAILABLE, message);
  }
}
