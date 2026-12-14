import { ApplicationErrorKind } from '../types/application-error.types.js';

export class RepositoryError extends Error {
  constructor(
    message = 'Persistence operation failed.',
    options?: ErrorOptions,
    readonly kind: ApplicationErrorKind = ApplicationErrorKind.INTERNAL,
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class RepositoryNotFoundError extends RepositoryError {
  constructor(message = 'Not Found') {
    super(message, undefined, ApplicationErrorKind.NOT_FOUND);
  }
}

export class RepositoryConflictError extends RepositoryError {
  constructor(message = 'Conflict', options?: ErrorOptions) {
    super(message, options, ApplicationErrorKind.CONFLICT);
  }
}
