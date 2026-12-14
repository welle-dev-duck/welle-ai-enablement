"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorToast } from "@/components/ui/error-toast";
import {
  PublicationResponseDtoSchema,
  PublishQuoteDtoSchema,
} from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";

export function WorkspacePublication({
  id,
  organizationId,
  version,
  canPublish,
  busy,
  onBusy,
  onChanged,
}: {
  id: string;
  organizationId: string;
  version: number;
  canPublish: boolean;
  busy: boolean;
  onBusy: (busy: boolean) => void;
  onChanged: () => Promise<unknown>;
}) {
  const t = useTranslations("publication");
  const cache = useQueryClient();
  const [expires, setExpires] = useState("");
  const path = `quotes/${id}/publications`;
  const queryKey = ["workspace", organizationId, "publications", id];
  const publications = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      workspaceRequest(path, PublicationResponseDtoSchema.array(), { signal }),
  });
  const change = useMutation({
    mutationFn: (revokeId: string | null) =>
      workspaceRequest(
        revokeId ? `${path}/${revokeId}/revoke` : path,
        PublicationResponseDtoSchema,
        {
          method: "POST",
          body: revokeId
            ? { version }
            : PublishQuoteDtoSchema.parse({
                version,
                expiresAt: expires ? new Date(expires).toISOString() : null,
              }),
        },
      ),
    onMutate: () => {
      onBusy(true);
    },
    onSuccess: async () => {
      await Promise.all([onChanged(), cache.invalidateQueries({ queryKey })]);
    },
    onSettled: () => {
      onBusy(false);
    },
    retry: false,
  });

  return (
    <section className="space-y-4 border-t pt-5">
      <h2 className="font-heading text-lg font-semibold">{t("title")}</h2>
      {(publications.error || change.error) && (
        <ErrorToast message={t("workspaceError")} />
      )}
      {canPublish && (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            change.mutate(null);
          }}
        >
          <label className="space-y-1 text-sm">
            <span>{t("expiry")}</span>
            <Input
              type="datetime-local"
              value={expires}
              onChange={(event) => setExpires(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy || change.isPending}>
            {t("publish")}
          </Button>
        </form>
      )}
      {!canPublish && !publications.data?.length && (
        <p className="text-sm text-muted-foreground">{t("prepareFirst")}</p>
      )}
      {publications.data?.map((row) => {
        const active =
          row.state === "available" ||
          row.state === "accepted" ||
          row.state === "declined";
        return (
          <div
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"
          >
            <div>
              <p>
                {t("version", { version: row.version })} ·{" "}
                {t(`state.${row.state}`)}
              </p>
              {row.decision && (
                <div className="text-muted-foreground">
                  <p>{row.decision.name}</p>
                  {row.decision.reason && (
                    <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {row.decision.reason}
                    </p>
                  )}
                </div>
              )}
            </div>
            {active && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(row.url)
                      .then(() => toast.success(t("copied")))
                      .catch(() => toast.error(t("workspaceError")))
                  }
                >
                  {t("copy")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  render={<a href={row.url} target="_blank" rel="noreferrer" />}
                >
                  {t("open")}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  disabled={busy || change.isPending}
                  onClick={() => change.mutate(row.id)}
                >
                  {t("revoke")}
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
