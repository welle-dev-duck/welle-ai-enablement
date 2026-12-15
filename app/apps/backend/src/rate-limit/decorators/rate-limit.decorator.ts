import { applyDecorators } from '@nestjs/common';
import { ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { RateLimitPolicy } from '../types/rate-limit.types.js';

const tooManyRequestsResponse = () =>
  ApiTooManyRequestsResponse({
    description: 'Rate limit exceeded. Retry after the response delay.',
  });

export function RateLimitMutation(
  policy: 'MUTATION' | 'READING_AUTOSAVE' = 'MUTATION',
) {
  return applyDecorators(
    Throttle({ default: RateLimitPolicy[policy] }),
    tooManyRequestsResponse(),
  );
}

export function RateLimitUploadTarget() {
  return applyDecorators(
    Throttle({ default: RateLimitPolicy.UPLOAD_TARGET }),
    tooManyRequestsResponse(),
  );
}

export function RateLimitFileUpload() {
  return applyDecorators(
    Throttle({ default: RateLimitPolicy.FILE_UPLOAD }),
    tooManyRequestsResponse(),
  );
}
