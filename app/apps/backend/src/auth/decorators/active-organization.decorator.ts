import {
  createParamDecorator,
  type ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../interfaces/authenticated-request.interface.js';
import type { OrganizationActor } from '../types/organization-actor.types.js';

/** Reads the context already authorized by ActiveOrganizationGuard. */
export const ActiveOrganization = createParamDecorator(
  (_: unknown, context: ExecutionContext): OrganizationActor => {
    const actor = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>().organizationActor;
    if (!actor)
      throw new ForbiddenException(
        'An authorized organization context is required.',
      );
    return actor;
  },
);
