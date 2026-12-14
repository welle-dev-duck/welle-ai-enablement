import { Inject, Injectable } from '@nestjs/common';
import { BeforeCreate, DatabaseHook } from '@thallesp/nestjs-better-auth';
import { ORGANIZATION_MEMBERSHIPS } from '../auth.tokens.js';
import type { OrganizationMemberships } from '../interfaces/organization-memberships.interface.js';
import type { SessionCreateData } from '../types/session-create.types.js';

@DatabaseHook()
@Injectable()
export class SessionCreateHook {
  constructor(
    @Inject(ORGANIZATION_MEMBERSHIPS)
    private readonly access: Pick<OrganizationMemberships, 'latestMembership'>,
  ) {}

  @BeforeCreate('session')
  async setInitialActiveOrganization(session: SessionCreateData) {
    const membership = await this.access.latestMembership(session.userId);

    return {
      data: {
        ...session,
        activeOrganizationId: membership?.organizationId,
      },
    };
  }
}
