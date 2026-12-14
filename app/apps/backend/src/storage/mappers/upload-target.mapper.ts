import type { UploadTarget } from '../types/storage.types.js';

export function toUploadTargetResponse(target: UploadTarget) {
  return {
    expires_at: target.expiresAt,
    headers: target.headers,
    method: target.method,
    upload_intent_id: target.uploadIntentId,
    url: target.url,
  };
}
