import {
  ServiceConflictError,
  ServiceValidationError,
} from '../../../common/errors/service.error.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { OrganizationProfilesRepository } from '../repositories/organization-profiles.repository.js';
import { Inject, Injectable } from '@nestjs/common';
import {
  countryCodeSchema,
  DefaultOrganizationCountry,
} from '../../../common/types/country.types.js';
import { ORGANIZATION_IDENTITIES } from '../../../auth/auth.tokens.js';
import type { OrganizationIdentities } from '../../../auth/interfaces/organization-identities.interface.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { PatchOrganizationProfileDto } from '../dtos/organization-profile.request.dto.js';
import type { DocumentBusinessProfileReader } from '../interfaces/document-business-profile.interface.js';

@Injectable()
export class OrganizationProfileService implements DocumentBusinessProfileReader {
  constructor(
    private readonly repository: OrganizationProfilesRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(ORGANIZATION_IDENTITIES)
    private readonly identities: OrganizationIdentities,
  ) {}

  async profile(transaction: AppTransaction, organizationId: string) {
    const business = await this.identities.lock(transaction, organizationId);
    const profile = await this.repository.ensure(
      transaction,
      organizationId,
      business.defaultVatRate === null ? 19 : business.defaultVatRate / 100,
    );
    return {
      ...profile,
      name: business.name,
      slug: business.slug,
      country: business.country || DefaultOrganizationCountry,
      defaultVatRate:
        business.defaultVatRate === null ? 19 : business.defaultVatRate / 100,
      configuredVatRate:
        business.defaultVatRate === null ? null : business.defaultVatRate / 100,
    };
  }

  get(organizationId: string) {
    return this.unitOfWork.run((transaction) =>
      this.profile(transaction, organizationId),
    );
  }

  async preferredLanguageForNewQuote(
    tx: AppTransaction,
    organizationId: string,
  ) {
    return (await this.profile(tx, organizationId)).preferredLanguage;
  }

  update(organizationId: string, patch: PatchOrganizationProfileDto) {
    if (
      patch.country !== undefined &&
      !countryCodeSchema.safeParse(patch.country).success
    )
      throw new ServiceValidationError('Choose a valid country.');
    return this.unitOfWork.run(async (transaction) => {
      const current = await this.profile(transaction, organizationId);
      if (
        current.version !== patch.version ||
        (patch.profileId !== undefined && patch.profileId !== current.id)
      )
        throw new ServiceConflictError('The business settings have changed.');
      const input = Object.assign({}, current, patch);
      const configuredVatRate =
        patch.defaultVatRate === undefined
          ? current.configuredVatRate
          : patch.defaultVatRate;
      const identity = await this.identities.update(
        transaction,
        organizationId,
        {
          name: input.name.trim(),
          slug: input.slug,
          country: input.country,
          defaultVatRate:
            configuredVatRate === null
              ? null
              : Math.round(configuredVatRate * 100),
        },
      );
      const saved = await this.repository.update(transaction, organizationId, {
        address: input.address.trim(),
        postalCode: input.postalCode.trim(),
        city: input.city.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        preferredLanguage: input.preferredLanguage,
        defaultVatRate: configuredVatRate ?? 19,
        version: current.version + 1,
      });
      return {
        ...saved,
        name: identity.name,
        slug: identity.slug,
        country: input.country,
        configuredVatRate,
      };
    });
  }
}
