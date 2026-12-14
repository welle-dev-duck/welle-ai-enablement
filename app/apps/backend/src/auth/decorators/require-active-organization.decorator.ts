import { UseGuards } from '@nestjs/common';
import { ActiveOrganizationGuard } from '../guards/active-organization.guard.js';

/** Requires authentication, an organization selection and current membership. */
export const RequireActiveOrganization = () =>
  UseGuards(ActiveOrganizationGuard);
