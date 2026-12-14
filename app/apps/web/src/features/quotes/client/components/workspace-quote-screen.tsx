"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { authClient } from "@/features/auth/client/auth-client";
import { Button } from "@/components/ui/button";
import { ErrorToast } from "@/components/ui/error-toast";
import { QuoteResponseDtoSchema } from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";
import type { WorkspaceQuote } from "../workspace.types";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function WorkspaceQuoteScreen({
  id,
  children,
}: {
  id: string;
  children: (quote: WorkspaceQuote, userId: string) => ReactNode;
}) {
  const t = useTranslations("quotes");
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const { data: organization } = authClient.useActiveOrganization();
  const { data: session } = authClient.useSession();
  const query = useQuery({
    queryKey: ["workspace", organization?.id, "quote", id],
    queryFn: ({ signal }) =>
      workspaceRequest(`quotes/${id}`, QuoteResponseDtoSchema, { signal }),
    enabled: Boolean(organization?.id),
  });
  if (!ready || !session || query.isPending)
    return <WorkspaceQuoteLoading title={t("loading.options")} />;
  if (!query.data)
    return (
      <div className="space-y-4">
        <ErrorToast message={t("requestError")} />
        <div className="flex gap-2">
          <Button onClick={() => void query.refetch()}>{t("retry")}</Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/app/quotes" />}
          >
            {t("offers.title")}
          </Button>
        </div>
      </div>
    );
  return children(query.data, session.user.id);
}

export function WorkspaceQuoteLoading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div role="status" className="workspace-quote-loading">
      <span className="workspace-quote-spinner" aria-hidden />
      <div className="space-y-2">
        <h1 className="font-heading text-xl font-semibold">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}
