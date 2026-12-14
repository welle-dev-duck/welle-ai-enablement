import { z } from "zod";
// Validate the wire response and discard tokens and provider-only session fields.
export const serverSessionSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    email: z.email(),
    name: z.string().nullish(),
    role: z.string().nullish(),
    preferredLocale: z.string().nullish(),
  }),
  session: z.object({
    id: z.string().min(1),
    activeOrganizationId: z.string().nullish(),
  }),
});
export type ServerSession = z.infer<typeof serverSessionSchema>;

export const SessionStatus = {
  AUTHENTICATED: "authenticated",
  ANONYMOUS: "anonymous",
  UNAVAILABLE: "unavailable",
} as const;
export type SessionReadResult =
  | { status: typeof SessionStatus.AUTHENTICATED; session: ServerSession }
  | {
      status: typeof SessionStatus.ANONYMOUS | typeof SessionStatus.UNAVAILABLE;
      session: null;
    };
