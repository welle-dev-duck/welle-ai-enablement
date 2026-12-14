import "node:crypto";

// Node 24.19 exposes UUIDv7; the current @types/node release has not caught up.
declare module "node:crypto" {
  export function randomUUIDv7(options?: {
    disableEntropyCache?: boolean;
  }): string;
}
