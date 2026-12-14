import { BadRequestException } from '@nestjs/common';

import {
  assertValidImageFile,
  detectImageContentType,
} from './image-file.validation.js';

describe('image file validation', () => {
  it.each([
    ['image/jpeg', new Uint8Array([0xff, 0xd8, 0xff, 0xe0])],
    [
      'image/png',
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    ],
    [
      'image/webp',
      new Uint8Array([
        0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
      ]),
    ],
  ] as const)('detects %s signatures', (contentType, bytes) => {
    expect(detectImageContentType(bytes)).toBe(contentType);
    expect(() =>
      assertValidImageFile({ contentType, contentLength: bytes.length }, bytes),
    ).not.toThrow();
  });

  it('rejects a MIME type that does not match the bytes', () => {
    expect(() =>
      assertValidImageFile(
        { contentType: 'image/png', contentLength: 4 },
        new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects files larger than 2 MB', () => {
    expect(() =>
      assertValidImageFile(
        { contentType: 'image/jpeg', contentLength: 2_000_001 },
        new Uint8Array([0xff, 0xd8, 0xff]),
      ),
    ).toThrow('Image must be 2 MB or smaller.');
  });

  it('rejects unknown file signatures', () => {
    expect(
      detectImageContentType(new Uint8Array([0x25, 0x50, 0x44, 0x46])),
    ).toBeNull();
  });
});
