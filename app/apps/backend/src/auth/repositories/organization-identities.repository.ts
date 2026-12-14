import { repositoryQuery } from '../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  RepositoryConflictError,
  RepositoryNotFoundError,
} from '../../common/errors/repository.error.js';
import { postgresError } from '../../database/utils/repository-query.js';
import { organization } from '../models/auth.schema.js';
import type { AppTransaction } from '../../database/types/database.types.js';
import type { OrganizationIdentities } from '../interfaces/organization-identities.interface.js';
import type { OrganizationIdentity } from '../types/organization-identity.types.js';

const fields = {
  name: organization.name,
  slug: organization.slug,
  country: organization.country,
  defaultVatRate: organization.defaultVatRate,
};

@Injectable()
export class OrganizationIdentitiesRepository implements OrganizationIdentities {
  async lock(tx: AppTransaction, organizationId: string) {
    const [identity] = await repositoryQuery(
      tx
        .select(fields)
        .from(organization)
        .where(eq(organization.id, organizationId))
        .for('update'),
    );
    if (!identity) throw new RepositoryNotFoundError('Organization not found.');
    return identity;
  }

  async update(
    tx: AppTransaction,
    organizationId: string,
    patch: Partial<OrganizationIdentity>,
  ) {
    try {
      const [identity] = await repositoryQuery(
        tx
          .update(organization)
          .set(patch)
          .where(eq(organization.id, organizationId))
          .returning(fields),
      );
      if (!identity)
        throw new RepositoryNotFoundError('Organization not found.');
      return identity;
    } catch (error) {
      if (postgresError(error)?.code === '23505') {
        throw new RepositoryConflictError(
          'This organization slug is already in use.',
          { cause: error },
        );
      }
      throw error;
    }
  }
}
