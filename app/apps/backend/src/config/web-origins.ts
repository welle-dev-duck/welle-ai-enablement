import type { ConfigService } from '@nestjs/config';

export function pilotEnabled(config: ConfigService) {
  return (
    config.get('WELLE_PILOT') === 'true' &&
    process.env.NODE_ENV !== 'production'
  );
}

export function webOrigins(config: ConfigService) {
  const webUrl = config.getOrThrow<string>('WEB_URL');
  const base = new URL(webUrl);
  if (!pilotEnabled(config)) return [base.origin];
  const root = base.hostname === '127.0.0.1' ? 'localhost' : base.hostname;
  return [
    base.origin,
    ...['auth', 'courses'].map(
      (label) =>
        `${base.protocol}//${label}.${root}${base.port ? ':' + base.port : ''}`,
    ),
  ];
}
