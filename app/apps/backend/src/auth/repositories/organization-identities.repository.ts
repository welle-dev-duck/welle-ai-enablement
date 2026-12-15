import type { OrganizationActor } from '../types/organization-actor.types.js';
import { repositoryQuery } from '../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { eq, and, gt } from 'drizzle-orm';
import {
  RepositoryConflictError,
  RepositoryNotFoundError,
} from '../../common/errors/repository.error.js';
import { postgresError } from '../../database/utils/repository-query.js';
import { organization, member, session } from '../models/auth.schema.js';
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
  // Bind the billing lock to exactly the selection and role validated by the guard.
  // Concurrent changes must either invalidate this lock or wait for fulfillment.
  async lockBilling(
    tx: AppTransaction,
    actor: OrganizationActor,
    sessionId: string,
  ) {
    const [identity] = await repositoryQuery(
      tx
        .select(fields)
        .from(organization)
        .innerJoin(
          member,
          and(
            eq(member.organizationId, organization.id),
            eq(member.userId, actor.userId),
            eq(member.role, actor.role),
          ),
        )
        .innerJoin(
          session,
          and(
            eq(session.activeOrganizationId, organization.id),
            eq(session.userId, member.userId),
            eq(session.id, sessionId),
            gt(session.expiresAt, new Date()),
          ),
        )
        .where(eq(organization.id, actor.organizationId))
        .for('update'),
    );
    return identity;
  }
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
