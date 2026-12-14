import type { UserSession } from '@thallesp/nestjs-better-auth';
import type { Request } from 'express';
import type { OrganizationActor } from '../types/organization-actor.types.js';

export interface AuthenticatedRequest extends Request {
  session?: UserSession | null;
  organizationActor?: OrganizationActor;
}
