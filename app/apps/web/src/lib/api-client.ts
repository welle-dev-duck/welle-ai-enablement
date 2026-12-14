import { apiErrorKeys } from "./api-error.types";
import "client-only";
import type { z } from "zod";
import { ApiError } from "./api-error";
import type { ApiSchema } from "./api.types";
export async function apiRequest<T>(
  url: string,
  init?: RequestInit,
  fallbackMessage = "app.common.interface.requestCouldNotCompleted",
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (
    hasBody(init?.body) &&
    !(init?.body instanceof FormData) &&
    !headers.has("content-type")
  )
    headers.set("content-type", "application/json");
  const response = await fetch(url, { ...init, headers });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as Partial<
      ApiSchema<"ApiErrorResponseDto">
    > | null;
    const message = Array.isArray(body?.message)
      ? body.message.join(" ")
      : body?.message;
    const code = body?.code;
    throw new ApiError(
      code && code in apiErrorKeys
        ? apiErrorKeys[code as keyof typeof apiErrorKeys]
        : (message ?? fallbackMessage),
      response.status,
      body,
    );
  }

  return response.status === 204
    ? (undefined as T)
    : (response.json() as Promise<T>);
}

export async function apiJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
  fallbackMessage?: string,
): Promise<T> {
  return schema.parse(await apiRequest<unknown>(url, init, fallbackMessage));
}

function hasBody(body: BodyInit | null | undefined): boolean {
  return body !== undefined && body !== null;
}
