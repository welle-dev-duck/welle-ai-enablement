import type { AppTransaction } from '../../database/types/database.types.js';
import type { OrganizationIdentity } from '../types/organization-identity.types.js';

export interface OrganizationIdentities {
  lock(
    tx: AppTransaction,
    organizationId: string,
  ): Promise<OrganizationIdentity>;
  update(
    tx: AppTransaction,
    organizationId: string,
    patch: Partial<OrganizationIdentity>,
  ): Promise<OrganizationIdentity>;
}
