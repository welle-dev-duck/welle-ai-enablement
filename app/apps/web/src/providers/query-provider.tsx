"use client";

import { authClient } from "@/features/auth/client/auth-client";
import { QueryCacheProvider } from "./query-cache-provider";

export function QueryProvider({
  children,
  userId,
}: {
  children: React.ReactNode;
  userId: string;
}) {
  const { data: organization } = authClient.useActiveOrganization();
  return (
    <QueryCacheProvider key={`${userId}:${organization?.id ?? "none"}`}>
      {children}
    </QueryCacheProvider>
  );
}
