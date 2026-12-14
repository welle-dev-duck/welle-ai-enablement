import { authClient } from "@/features/auth/client/auth-client";

export function organizationSlugFromName(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || "organization";
}

export async function organizationSlugError(
  slug: string,
  currentSlug?: string | null,
) {
  if (!slug || slug === currentSlug) {
    return null;
  }

  const { error } = await authClient.organization.checkSlug({ slug });
  return error?.message ?? null;
}
