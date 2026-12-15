import type { ConfigService } from '@nestjs/config';

export function pilotEnabled(config: ConfigService) {
  return (
    config.get('WELLE_PILOT') === 'true' &&
    process.env.NODE_ENV !== 'production'
  );
}

function subdomain(base: URL, label: string) {
  const root = base.hostname === '127.0.0.1' ? 'localhost' : base.hostname;
  return `${base.protocol}//${label}.${root}${base.port ? ':' + base.port : ''}`;
}

export function signInOrigin(config: ConfigService) {
  const base = new URL(config.getOrThrow<string>('WEB_URL'));
  return pilotEnabled(config) ? subdomain(base, 'auth') : base.origin;
}

export function authBaseUrl(config: ConfigService) {
  if (!pilotEnabled(config)) return config.getOrThrow<string>('AUTH_BASE_URL');
  // Return OAuth callbacks through the same host that set the state cookie.
  return signInOrigin(config) + '/api/auth';
}

export function webOrigins(config: ConfigService) {
  const base = new URL(config.getOrThrow<string>('WEB_URL'));
  if (!pilotEnabled(config)) return [base.origin];
  return [
    base.origin,
    subdomain(base, 'auth'),
    subdomain(base, 'courses'),
    subdomain(base, 'admin'),
  ];
}

export function trustedOrigins(config: ConfigService) {
  return [
    ...webOrigins(config),
    ...(config.get<string>('APPLE_CLIENT_ID')
      ? ['https://appleid.apple.com']
      : []),
  ];
}

export function courseOrigin(config: ConfigService) {
  return subdomain(new URL(config.getOrThrow<string>('WEB_URL')), 'courses');
}
