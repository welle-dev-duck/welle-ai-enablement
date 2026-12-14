import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { readTrustedProxies } from './config/environment.js';
import { ProcessRole } from './config/types/process-role.types.js';
import { createOpenApiConfig } from './openapi/openapi.config.js';
import { parseQuery } from './common/utils/parse-query.js';

export async function startApplication() {
  const app = await NestFactory.create(
    AppModule,
    new NodeAdapter({
      querystringParser: parseQuery,
      trustProxy: readTrustedProxies(process.env.AUTH_TRUSTED_PROXIES),
    }),
    {
      bodyParser: false,
    },
  );
  app.enableCsrfProtection({
    trustedOrigins: [
      new URL(app.get(ConfigService).getOrThrow<string>('WEB_URL')).origin,
      ...(app.get(ConfigService).get<string>('APPLE_CLIENT_ID')
        ? ['https://appleid.apple.com']
        : []),
    ],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.enableShutdownHooks();

  const config = app.get(ConfigService);
  const role = config.get<ProcessRole>('PROCESS_ROLE');
  if (role === ProcessRole.DISPATCHER || role === ProcessRole.WORKER) {
    await app.init();
    return app;
  }

  const swaggerConfig = createOpenApiConfig();
  SwaggerModule.setup(
    'api/docs',
    app,
    () => SwaggerModule.createDocument(app, swaggerConfig),
    {
      jsonDocumentUrl: 'api/docs/openapi.json',
    },
  );

  await app.listen(Number(config.get<string>('PORT') ?? 3000));
  return app;
}
