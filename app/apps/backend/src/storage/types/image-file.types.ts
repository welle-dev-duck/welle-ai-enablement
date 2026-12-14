export const imageContentTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export type ImageContentType = (typeof imageContentTypes)[number];
export const imageExtensions: Record<ImageContentType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;
export const maxImageBytes = 2_000_000;
export const imageSignatureBytes = 12;
