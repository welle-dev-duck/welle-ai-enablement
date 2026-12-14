import type { ArgumentsHost } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  RepositoryError,
  RepositoryNotFoundError,
} from '../errors/repository.error.js';
import {
  ServiceConflictError,
  ServiceGoneError,
} from '../errors/service.error.js';
import { ApiErrorFilter } from './api-error.filter.js';

function respond(error: Error) {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  const host = { switchToHttp: () => ({ getResponse: () => ({ status }) }) };
  new ApiErrorFilter().catch(error, host as unknown as ArgumentsHost);
  return { status, json };
}

describe(ApiErrorFilter.name, () => {
  it('maps expected repository and service failures to the existing HTTP envelope', () => {
    const missing = respond(new RepositoryNotFoundError());
    expect(missing.status).toHaveBeenCalledWith(404);
    expect(missing.json).toHaveBeenCalledWith({
      message: 'Not Found',
      statusCode: 404,
      code: 'RESOURCE_NOT_FOUND',
    });

    const conflict = respond(
      new ServiceConflictError('The quote has changed.'),
    );
    expect(conflict.json).toHaveBeenCalledWith({
      message: 'The quote has changed.',
      statusCode: 409,
      code: 'RESOURCE_CONFLICT',
    });

    const gone = respond(
      new ServiceGoneError({ message: 'Link revoked.', language: 'de' }),
    );
    expect(gone.json).toHaveBeenCalledWith({
      message: 'Link revoked.',
      statusCode: 410,
      code: 'RESOURCE_GONE',
      language: 'de',
    });
  });

  it('conceals driver failures and causes from HTTP clients', () => {
    const failed = respond(
      new RepositoryError('private query', {
        cause: new Error('private data'),
      }),
    );
    expect(failed.json).toHaveBeenCalledWith({
      message: 'The request could not be completed.',
      statusCode: 500,
      code: 'INTERNAL_ERROR',
    });
  });
});
