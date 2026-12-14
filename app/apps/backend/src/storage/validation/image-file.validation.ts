import { BadRequestException } from '@nestjs/common';

import {
  imageContentTypes,
  imageExtensions,
  maxImageBytes,
  type ImageContentType,
} from '../types/image-file.types.js';
import type { FileMetadata } from '../types/storage.types.js';

export function imageExtension(contentType: ImageContentType) {
  return imageExtensions[contentType];
}

export function assertValidImageFile(
  metadata: FileMetadata,
  contents: Uint8Array,
) {
  if (
    !metadata.contentType ||
    !imageContentTypes.includes(metadata.contentType as ImageContentType)
  ) {
    throw new BadRequestException(
      'The uploaded file must be a JPEG, PNG, or WebP image.',
    );
  }

  if (
    metadata.contentLength === undefined ||
    metadata.contentLength > maxImageBytes
  ) {
    throw new BadRequestException('Image must be 2 MB or smaller.');
  }

  if (detectImageContentType(contents) !== metadata.contentType) {
    throw new BadRequestException(
      'The uploaded file contents do not match its image type.',
    );
  }
}

export function detectImageContentType(
  contents: Uint8Array,
): ImageContentType | null {
  if (startsWith(contents, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }

  if (startsWith(contents, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }

  if (
    startsWith(contents, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(contents.subarray(8), [0x57, 0x45, 0x42, 0x50])
  ) {
    return 'image/webp';
  }

  return null;
}

function startsWith(contents: Uint8Array, signature: number[]) {
  return signature.every((value, index) => contents[index] === value);
}
