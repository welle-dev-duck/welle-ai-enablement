import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import {
  serverSessionSchema,
  SessionStatus,
  type ServerSession,
  type SessionReadResult,
} from "../shared/session.types";
const readSession = cache(async (): Promise<SessionReadResult> => {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return { status: SessionStatus.ANONYMOUS, session: null };
  try {
    const response = await fetch(
      `${process.env.BACKEND_URL ?? "http://localhost:3000/api"}/auth/get-session?disableCookieCache=true`,
      {
        headers: { cookie },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (response.status === 401 || response.status === 403)
      return { status: SessionStatus.ANONYMOUS, session: null };
    if (!response.ok) throw new Error("Session endpoint unavailable.");
    const payload: unknown = await response.json();
    if (payload === null)
      return { status: SessionStatus.ANONYMOUS, session: null };
    const parsed = serverSessionSchema.safeParse(payload);
    if (!parsed.success) throw new Error("Session response contract mismatch.");
    return { status: SessionStatus.AUTHENTICATED, session: parsed.data };
  } catch {
    console.warn(
      "[auth] Session lookup unavailable; no credentials or response payload logged.",
    );
    return { status: SessionStatus.UNAVAILABLE, session: null };
  }
});
/** Protected routes distinguish an unavailable backend from an anonymous visitor. */
export async function getSession(): Promise<ServerSession | null> {
  const result = await readSession();
  if (result.status === SessionStatus.UNAVAILABLE)
    throw new Error(
      "Authentication is temporarily unavailable. Please try again.",
    );
  return result.session;
}
/** Optional personalization must not make public content depend on backend uptime. */
export async function getOptionalSession(): Promise<ServerSession | null> {
  return (await readSession()).session;
}
