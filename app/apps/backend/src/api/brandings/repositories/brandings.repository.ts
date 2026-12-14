import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import * as schema from '../models/organization-branding.schema.js';
import type { AppDatabase } from '../../../database/types/database.types.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { BrandingChanges } from '../types/branding.types.js';
const brandingFields = {
  documentLayout: schema.organizationBranding.documentLayout,
  primaryColor: schema.organizationBranding.primaryColor,
  accentColor: schema.organizationBranding.accentColor,
  textColor: schema.organizationBranding.textColor,
  companyDetails: schema.organizationBranding.companyDetails,
  footerText: schema.organizationBranding.footerText,
  logoKey: schema.organizationBranding.logoKey,
  documentLocale: schema.organizationBranding.documentLocale,
  defaultTerms: schema.organizationBranding.defaultTerms,
  defaultVatRate: schema.organizationBranding.defaultVatRate,
};

@Injectable()
export class BrandingsRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}
  async find(organizationId: string, tx?: AppTransaction) {
    const [branding] = await repositoryQuery(
      (tx ?? this.db)
        .select(brandingFields)
        .from(schema.organizationBranding)
        .where(eq(schema.organizationBranding.organizationId, organizationId))
        .limit(1),
    );

    return branding;
  }

  async upsert(
    tx: AppTransaction,
    organizationId: string,
    values: BrandingChanges,
  ) {
    const [branding] = await repositoryQuery(
      tx
        .insert(schema.organizationBranding)
        .values({ id: randomUUIDv7(), organizationId, ...values })
        .onConflictDoUpdate({
          target: schema.organizationBranding.organizationId,
          set: values,
        })
        .returning(brandingFields),
    );

    return branding;
  }
}
