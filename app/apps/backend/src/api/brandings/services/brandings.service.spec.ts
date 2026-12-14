import { randomUUIDv7 } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { SaveBrandingDto } from '../dtos/branding.request.dto.js';
import {
  BrandingCache,
  BrandingDefaults,
  type Branding,
} from '../types/branding.types.js';
import { BrandingsService } from './brandings.service.js';
import { BrandingsRepository } from '../repositories/brandings.repository.js';
import { DrizzleUnitOfWork } from '../../../database/repositories/drizzle-unit-of-work.js';
import type { AppDatabase } from '../../../database/types/database.types.js';

function setup(records: Branding[] = []) {
  const entries = new Map<string, Branding>();
  const cache = {
    get: vi.fn(async (key: string) => entries.get(key)),
    set: vi.fn(async (key: string, value: Branding) => {
      entries.set(key, value);
    }),
    del: vi.fn(async (key: string) => {
      entries.delete(key);
    }),
  };
  const limit = vi.fn().mockResolvedValue(records);
  const db = {
    select: vi.fn(() => ({
      from: vi.fn(() => ({ where: vi.fn(() => ({ limit })) })),
    })),
    transaction: vi.fn(),
  };
  const storage = {
    createDownloadUrl: vi.fn().mockResolvedValue({
      url: 'fresh-signed-url',
      expiresAt: new Date('2026-10-16T12:00:00Z'),
    }),
    delete: vi.fn(),
  };
  const service = new BrandingsService(
    new BrandingsRepository(db as unknown as AppDatabase),
    new DrizzleUnitOfWork(db as unknown as AppDatabase),
    storage as unknown as ConstructorParameters<typeof BrandingsService>[2],
    cache as unknown as ConstructorParameters<typeof BrandingsService>[3],
    { read: vi.fn() },
    { lock: vi.fn(), update: vi.fn() },
  );
  const commitBranding = (_organizationId: string, saved: Branding) => {
    db.transaction.mockImplementationOnce(async (callback) => {
      const tx = {
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () =>
                saved.logoKey ? [{ logoKey: saved.logoKey }] : [],
            }),
          }),
        }),
        insert: () => ({
          values: () => ({
            onConflictDoUpdate: () => ({ returning: async () => [saved] }),
          }),
        }),
      };
      const result = await callback(tx);
      expect(cache.del).not.toHaveBeenCalled();
      limit.mockResolvedValue([saved]);
      return result;
    });
  };
  return { service, db, cache, storage, commitBranding };
}

describe('organization branding cache', () => {
  it('caches branding for 24 hours under an organization-specific key', async () => {
    const organizationId = randomUUIDv7();
    const branding = { ...BrandingDefaults, logoKey: null };
    const { service, db, cache } = setup([branding]);
    expect(await service.get(organizationId)).toEqual(branding);
    expect(await service.get(organizationId)).toEqual(branding);
    expect(db.select).toHaveBeenCalledTimes(1);
    expect(cache.set).toHaveBeenCalledWith(
      `${BrandingCache.KEY_PREFIX}:${organizationId}`,
      branding,
      86_400_000,
    );
    await service.get(randomUUIDv7());
    expect(db.select).toHaveBeenCalledTimes(2);
  });

  it('also caches defaults for organizations without saved settings', async () => {
    const { service, db } = setup();
    const organizationId = randomUUIDv7();
    expect(await service.get(organizationId)).toEqual({
      ...BrandingDefaults,
      logoKey: null,
    });
    await service.get(organizationId);
    expect(db.select).toHaveBeenCalledOnce();
  });

  it('generates fresh signed URLs from cached settings', async () => {
    const { service, db, storage, cache } = setup([
      { ...BrandingDefaults, logoKey: 'private-logo-key' },
    ]);
    const organizationId = randomUUIDv7();
    await service.view(organizationId);
    await service.view(organizationId);
    expect(db.select).toHaveBeenCalledOnce();
    expect(storage.createDownloadUrl).toHaveBeenCalledTimes(2);
    expect(cache.set.mock.calls[0][1]).not.toHaveProperty('logoUrl');
  });

  it('returns the committed settings and invalidates after commit', async () => {
    const organizationId = randomUUIDv7();
    const { service, db, cache, commitBranding } = setup([
      { ...BrandingDefaults, logoKey: null },
    ]);
    await service.get(organizationId);
    commitBranding(organizationId, {
      ...BrandingDefaults,
      primaryColor: '#166534',
      logoKey: null,
    });
    const result = await service.save(
      organizationId,
      Object.assign(new SaveBrandingDto(), {
        primary_color: '#166534',
        accent_color: '#f5f5f5',
        text_color: '#0a0a0a',
        company_details: '',
        footer_text: '',
      }),
    );
    expect(cache.del).toHaveBeenCalledWith(
      `${BrandingCache.KEY_PREFIX}:${organizationId}`,
    );
    expect(db.select).toHaveBeenCalledTimes(1);
    expect(result.primaryColor).toBe('#166534');
    expect((await service.get(organizationId)).primaryColor).toBe('#166534');
  });

  it('returns fresh saved settings when cache invalidation fails', async () => {
    const organizationId = randomUUIDv7();
    const { service, cache, commitBranding } = setup([
      { ...BrandingDefaults, logoKey: null },
    ]);
    await service.get(organizationId);
    commitBranding(organizationId, {
      ...BrandingDefaults,
      primaryColor: '#166534',
      logoKey: null,
    });
    cache.del.mockRejectedValueOnce(new Error('Cache unavailable'));

    await expect(
      service.save(organizationId, new SaveBrandingDto()),
    ).resolves.toMatchObject({
      primaryColor: '#166534',
      logoUrl: null,
    });
  });

  it('returns the committed branding when the logo URL cannot be signed', async () => {
    const organizationId = randomUUIDv7();
    const { service, storage, commitBranding } = setup();
    commitBranding(organizationId, {
      ...BrandingDefaults,
      primaryColor: '#166534',
      logoKey: 'existing-logo',
    });
    storage.createDownloadUrl.mockRejectedValueOnce(
      new Error('Signing unavailable'),
    );

    await expect(
      service.save(organizationId, new SaveBrandingDto()),
    ).resolves.toMatchObject({
      primaryColor: '#166534',
      logoUrl: null,
      logoUrlExpiresAt: null,
    });
    expect(storage.delete).not.toHaveBeenCalled();
    expect((await service.view(organizationId)).logoUrl).toBe(
      'fresh-signed-url',
    );
  });

  it('keeps cached settings when the database transaction fails', async () => {
    const { service, db, cache } = setup();
    db.transaction.mockRejectedValue(new Error('Write failed'));
    await expect(
      service.save(randomUUIDv7(), new SaveBrandingDto()),
    ).rejects.toThrow('Write failed');
    expect(cache.del).not.toHaveBeenCalled();
  });
});
