import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { randomUUIDv7 } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BrandingDefaults } from '../types/branding.types.js';
import { SaveBrandingDto } from './branding.request.dto.js';
import { BrandingResponseDto } from './branding.response.dto.js';

function input() {
  return {
    primary_color: '#171717',
    accent_color: '#f5f5f5',
    text_color: '#0a0a0a',
    company_details: '',
    footer_text: '',
  };
}

describe('branding DTOs', () => {
  it('allows a logo to be kept, removed or replaced by a UUIDv7 upload', async () => {
    for (const logo of [undefined, null, randomUUIDv7()]) {
      const dto = plainToInstance(SaveBrandingDto, {
        ...input(),
        logo_upload_intent_id: logo,
      });
      expect(await validate(dto)).toEqual([]);
    }
  });

  it('rejects invalid colors and arbitrary logo keys', async () => {
    const dto = plainToInstance(SaveBrandingDto, {
      ...input(),
      primary_color: 'red; background:url(https://example.invalid)',
      logo_upload_intent_id: 'branding-logo/another-org/file.png',
    });
    expect((await validate(dto)).map((error) => error.property)).toEqual(
      expect.arrayContaining(['primary_color', 'logo_upload_intent_id']),
    );
  });

  it('maps only public fields to the response', () => {
    const view = {
      ...BrandingDefaults,
      logoKey: 'private-key',
      logoUrl: 'signed-url',
      logoUrlExpiresAt: new Date('2026-10-16T12:00:00Z'),
    };
    const result = BrandingResponseDto.toResponse(view);
    expect(result.logo_url).toBe('signed-url');
    expect(result.logo_url_expires_at).toBe('2026-10-16T12:00:00.000Z');
    expect(result).not.toHaveProperty('logoKey');
  });
});
