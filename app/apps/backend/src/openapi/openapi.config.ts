import { DocumentBuilder } from '@nestjs/swagger';

export function createOpenApiConfig() {
  return new DocumentBuilder()
    .setTitle('Welle API')
    .setDescription(
      'Welle backend endpoints. Better Auth uses its own typed client under /api/auth.',
    )
    .setVersion('1.0')
    .addCookieAuth(
      'better-auth.session_token',
      { type: 'apiKey', in: 'cookie' },
      'session',
    )
    .addSecurityRequirements('session')
    .build();
}
