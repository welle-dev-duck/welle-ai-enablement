import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import { organizationProfile } from '../models/organization.schema.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { OrganizationProfileChanges } from '../types/organization-profile.types.js';
@Injectable()
export class OrganizationProfilesRepository {
  async ensure(
    transaction: AppTransaction,
    organizationId: string,
    defaultVatRate: number,
  ) {
    await repositoryQuery(
      transaction
        .insert(organizationProfile)
        .values({
          id: randomUUIDv7(),
          organizationId,
          defaultVatRate,
        })
        .onConflictDoNothing({ target: organizationProfile.organizationId }),
    );
    const [profile] = await repositoryQuery(
      transaction
        .select()
        .from(organizationProfile)
        .where(eq(organizationProfile.organizationId, organizationId)),
    );

    return profile;
  }

  async update(
    transaction: AppTransaction,
    organizationId: string,
    changes: OrganizationProfileChanges,
  ) {
    const [saved] = await repositoryQuery(
      transaction
        .update(organizationProfile)
        .set(changes)
        .where(eq(organizationProfile.organizationId, organizationId))
        .returning(),
    );

    return saved;
  }
}
