import "client-only";
import type { z } from "zod";
import { apiJson, apiRequest } from "@/lib/api-client";
export async function workspaceRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  input?: { method?: string; body?: unknown; signal?: AbortSignal },
): Promise<T> {
  return apiJson("/api/" + path, schema, {
    method: input?.method,
    body: input?.body === undefined ? undefined : JSON.stringify(input.body),
    signal: input?.signal,
  });
}
export const workspaceMutation = async (
  path: string,
  method: string,
  body: unknown,
) =>
  apiRequest<unknown>("/api/" + path, { method, body: JSON.stringify(body) });
