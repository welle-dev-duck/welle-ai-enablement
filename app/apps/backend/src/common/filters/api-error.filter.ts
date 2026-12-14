import {
  Catch,
  HttpException,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { RepositoryError } from '../errors/repository.error.js';
import { ServiceError } from '../errors/service.error.js';
import { ApplicationErrorKind } from '../types/application-error.types.js';
import { ApiErrorCode, statusErrorCodes } from '../types/api-error.types.js';

const errorStatuses: Record<ApplicationErrorKind, number> = {
  [ApplicationErrorKind.INVALID]: 400,
  [ApplicationErrorKind.NOT_FOUND]: 404,
  [ApplicationErrorKind.CONFLICT]: 409,
  [ApplicationErrorKind.FORBIDDEN]: 403,
  [ApplicationErrorKind.GONE]: 410,
  [ApplicationErrorKind.UNAVAILABLE]: 503,
  [ApplicationErrorKind.INTERNAL]: 500,
};

@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (response.headersSent) {
      response.end();
      return;
    }
    const applicationError =
      error instanceof ServiceError || error instanceof RepositoryError
        ? error
        : null;
    const status =
      error instanceof HttpException
        ? error.getStatus()
        : applicationError
          ? errorStatuses[applicationError.kind]
          : 500;
    const body =
      error instanceof HttpException
        ? error.getResponse()
        : {
            ...(applicationError instanceof ServiceError
              ? applicationError.details
              : undefined),
            message:
              applicationError &&
              (status < 500 ||
                (applicationError instanceof ServiceError && status === 503))
                ? applicationError.message
                : 'The request could not be completed.',
          };
    response.status(status).json({
      ...(typeof body === 'string' ? { message: body } : body),
      statusCode: status,
      code: statusErrorCodes[status] ?? ApiErrorCode.INTERNAL,
    });
  }
}
