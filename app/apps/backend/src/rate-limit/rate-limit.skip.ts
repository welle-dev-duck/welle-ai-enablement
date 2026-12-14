import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

const unthrottledPathPrefixes = [
  '/api/auth',
  '/api/docs',
  '/api/health',
] as const;

export function shouldSkipNestRateLimit(context: ExecutionContext): boolean {
  if (context.getType() !== 'http') {
    return true;
  }

  const request = context.switchToHttp().getRequest<Request>();
  const path = request.path || request.url.split('?')[0] || '';

  return unthrottledPathPrefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}
