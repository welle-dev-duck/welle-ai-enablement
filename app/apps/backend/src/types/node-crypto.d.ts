import 'node:crypto';

declare module 'node:crypto' {
  export function randomUUIDv7(options?: {
    disableEntropyCache?: boolean;
  }): `${string}-${string}-${string}-${string}-${string}`;
}
