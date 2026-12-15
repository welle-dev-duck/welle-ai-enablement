import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { z } from "zod";
import {
  CourseSummaryDtoSchema,
  LibraryEntryDtoSchema,
} from "@/generated/api.schemas";
import { getSession } from "@/features/auth/server/get-session";
import { signInUrl } from "@/lib/course-hosts";

export async function courseRead<T>(
  path: string,
  schema: z.ZodType<T>,
  missing: "notFound" | "empty" = "notFound",
) {
  const result = await fetch(
    (process.env.BACKEND_URL ?? "http://localhost:3000/api") +
      "/courses" +
      path,
    {
      headers: { cookie: (await headers()).get("cookie") ?? "" },
      cache: "no-store",
    },
  );
  if (result.status === 404) return missing === "empty" ? null : notFound();
  if (result.status === 403 || result.status === 401) return null;
  if (!result.ok) throw new Error("A kurzusokat nem sikerült betölteni.");
  return schema.parse(await result.json());
}
export const catalog = cache(
  async () =>
    (await courseRead("", CourseSummaryDtoSchema.array())) ?? notFound(),
);
export const myCourses = cache(async () =>
  (await getSession())
    ? ((await courseRead("/library", LibraryEntryDtoSchema.array())) ?? []).map(
        (row) => row.course,
      )
    : [],
);
export async function requireLearner(path: string) {
  const session = await getSession();
  if (!session) redirect(signInUrl(path));
  return session;
}
export async function bySlug(slug: string) {
  return (await catalog()).find((c) => c.slug === slug) ?? notFound();
}

export const licensedOffers = cache(
  async () =>
    (await courseRead("/library/offers", CourseSummaryDtoSchema.array())) ?? [],
);
