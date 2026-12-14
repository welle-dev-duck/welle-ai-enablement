import { SetMetadata } from '@nestjs/common';
import {
  OrganizationAuthorization,
  type OrgRole,
} from '../types/auth-role.types.js';

/** ActiveOrganizationGuard enforces these roles using its existing membership read. */
export const OrganizationRoles = (...roles: OrgRole[]) =>
  SetMetadata(OrganizationAuthorization.ROLES_METADATA, roles);
