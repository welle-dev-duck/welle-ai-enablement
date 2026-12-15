import { ServiceValidationError } from '../../../common/errors/service.error.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { BrandingsRepository } from '../repositories/brandings.repository.js';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { ORGANIZATION_IDENTITIES } from '../../../auth/auth.tokens.js';
import type { OrganizationIdentities } from '../../../auth/interfaces/organization-identities.interface.js';
import type { BoundedAssetReader } from '../../../storage/interfaces/bounded-asset-reader.interface.js';
import type { Storage } from '../../../storage/interfaces/storage.interface.js';
import { toUploadTargetResponse } from '../../../storage/mappers/upload-target.mapper.js';
import {
  BOUNDED_ASSET_READER,
  STORAGE,
} from '../../../storage/storage.tokens.js';
import type { ImageContentType } from '../../../storage/types/image-file.types.js';
import {
  imageSignatureBytes,
  maxImageBytes,
} from '../../../storage/types/image-file.types.js';
import { StoragePurpose } from '../../../storage/types/storage-purpose.types.js';
import type {
  ClaimedUpload,
  DownloadTarget,
} from '../../../storage/types/storage.types.js';
import {
  assertValidImageFile,
  detectImageContentType,
  imageExtension,
} from '../../../storage/validation/image-file.validation.js';
import {
  SaveBrandingDto,
  PatchBrandingDto,
} from '../dtos/branding.request.dto.js';
import type { DocumentBrandingReader } from '../interfaces/document-branding.interface.js';
import {
  BrandingCache,
  BrandingDefaults,
  type Branding,
  type BrandingView,
  type DocumentBranding,
} from '../types/branding.types.js';

@Injectable()
export class BrandingsService implements DocumentBrandingReader {
  private readonly reads = new Map<string, Promise<Branding>>();
  private readonly logger = new Logger(BrandingsService.name);

  constructor(
    private readonly repository: BrandingsRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(STORAGE) private readonly storage: Storage,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @Inject(BOUNDED_ASSET_READER) private readonly assets: BoundedAssetReader,
    @Inject(ORGANIZATION_IDENTITIES)
    private readonly identities: Pick<OrganizationIdentities, 'lock'>,
  ) {}

  async get(organizationId: string): Promise<Branding> {
    const pending = this.reads.get(organizationId);
    if (pending) return pending;
    const read = this.load(organizationId);
    this.reads.set(organizationId, read);
    try {
      return await read;
    } finally {
      if (this.reads.get(organizationId) === read)
        this.reads.delete(organizationId);
    }
  }

  private async load(organizationId: string): Promise<Branding> {
    const key = this.cacheKey(organizationId);
    const cached = await this.cache.get<Branding>(key);
    if (cached) return cached;
    const branding = await this.repository.find(organizationId);
    const settings = branding ?? { ...BrandingDefaults, logoKey: null };
    await this.cache.set(key, settings, BrandingCache.TTL_MS);
    return settings;
  }

  async view(organizationId: string): Promise<BrandingView> {
    return this.toView(await this.get(organizationId));
  }

  private async toView(
    { logoKey, ...branding }: Branding,
    allowUnavailableLogo = false,
  ): Promise<BrandingView> {
    let logo: DownloadTarget | null = null;
    try {
      if (logoKey) logo = await this.storage.createDownloadUrl(logoKey);
    } catch (error) {
      if (!allowUnavailableLogo) throw error;
      this.logger.warn('Branding was saved but the logo URL is unavailable.');
    }
    return {
      ...branding,
      logoUrl: logo?.url ?? null,
      logoUrlExpiresAt: logo?.expiresAt ?? null,
    };
  }

  async uploadLogo(organizationId: string, contentType: ImageContentType) {
    return toUploadTargetResponse(
      await this.storage.createUpload({
        purpose: StoragePurpose.BRANDING_LOGO,
        ownerId: organizationId,
        extension: imageExtension(contentType),
        contentType,
      }),
    );
  }

  async save(organizationId: string, input: PatchBrandingDto) {
    let uploadedKey: string | undefined;
    let claimedUpload: ClaimedUpload | undefined;
    if (input.logo_upload_intent_id) {
      const upload = await this.storage.claimUpload({
        uploadIntentId: input.logo_upload_intent_id,
        purpose: StoragePurpose.BRANDING_LOGO,
        ownerId: organizationId,
        maximumBytes: imageSignatureBytes,
      });
      uploadedKey = upload.key;
      claimedUpload = upload;
      assertValidImageFile(upload.metadata, upload.contents);
    }
    const saved = await this.unitOfWork.run(async (tx) => {
      if (claimedUpload)
        await this.storage.consumeAttachment(tx, claimedUpload);
      await this.identities.lock(tx, organizationId);
      const previous = await this.repository.find(organizationId, tx);
      const logoKey =
        uploadedKey ??
        (input.logo_upload_intent_id === null
          ? null
          : (previous?.logoKey ?? null));
      const values = {
        ...SaveBrandingDto.toInput(input),
        logoKey,
        updatedAt: new Date(),
      };
      const branding = await this.repository.upsert(tx, organizationId, values);
      if (previous?.logoKey && previous.logoKey !== logoKey) {
        // Durable cleanup: failures are retried by the storage cleanup worker.
        await this.storage.scheduleDeletion(tx, {
          key: previous.logoKey,
          ownerId: organizationId,
          purpose: StoragePurpose.BRANDING_LOGO,
        });
      }
      return branding;
    });

    // Let an existing cache fill finish so it cannot overwrite the invalidation.
    await this.reads.get(organizationId)?.catch(() => undefined);
    try {
      await this.cache.del(this.cacheKey(organizationId));
    } catch {
      this.logger.warn('Branding was saved but cache invalidation failed.');
    }
    return this.toView(saved, true);
  }

  private cacheKey(organizationId: string) {
    return `${BrandingCache.KEY_PREFIX}:${organizationId}`;
  }

  async documentBranding(
    organizationId: string,
    logoIntentId?: string | null,
  ): Promise<DocumentBranding> {
    const branding = await this.get(organizationId);
    let logoKey = logoIntentId === null ? null : branding.logoKey;
    if (logoIntentId) {
      const stagedKey = await this.storage.stagedKey({
        uploadIntentId: logoIntentId,
        ownerId: organizationId,
        purpose: StoragePurpose.BRANDING_LOGO,
      });
      if (!stagedKey)
        throw new ServiceValidationError(
          'The logo upload expired. Upload the logo again.',
        );
      logoKey = stagedKey;
    }
    const data = logoKey
      ? await this.assets.read(logoKey, maxImageBytes)
      : null;
    const contentType = data && detectImageContentType(data);
    const logoDataUrl =
      data && contentType
        ? `data:${contentType};base64,${Buffer.from(data).toString('base64')}`
        : null;
    const {
      documentLayout,
      primaryColor,
      accentColor,
      textColor,
      footerText,
      defaultTerms,
      companyDetails,
    } = branding;
    return {
      documentLayout,
      primaryColor,
      accentColor,
      textColor,
      footerText,
      defaultTerms,
      companyDetails,
      logoDataUrl,
    };
  }
}
