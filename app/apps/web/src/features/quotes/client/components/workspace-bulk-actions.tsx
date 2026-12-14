"use client";
import { clearQuoteRecovery, quoteRecoveryKey } from "../quote-recovery";
import { ErrorToast } from "@/components/ui/error-toast";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { authClient } from "@/features/auth/client/auth-client";
import {
  BulkArchiveDtoSchema,
  BulkMutationResponseDtoSchema,
  BulkSelectionDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { z } from "zod";
import { workspaceRequest } from "@/lib/workspace-api";
import type {
  WorkspaceResource,
  WorkspaceSelectionEntry,
} from "../workspace.types";

export function WorkspaceBulkActions({
  resource,
  entries,
  onComplete,
}: {
  resource: WorkspaceResource;
  entries: WorkspaceSelectionEntry[];
  onComplete: () => void;
}) {
  const t = useTranslations("quotes");
  const { data: organization } = authClient.useActiveOrganization();
  const { data: session } = authClient.useSession();
  const cache = useQueryClient();
  const [confirmation, setConfirmation] = useState<z.infer<
    typeof BulkSelectionDtoSchema
  > | null>(null);
  const scope = ["workspace", organization?.id];
  const remove = useMutation({
    mutationFn: () =>
      workspaceRequest(
        `${resource}/bulk-delete`,
        BulkMutationResponseDtoSchema,
        {
          method: "POST",
          body: BulkSelectionDtoSchema.parse(confirmation),
        },
      ),
    onSuccess: async () => {
      if (confirmation && resource === "quotes" && organization && session)
        for (const entry of confirmation.entries) {
          clearQuoteRecovery(
            quoteRecoveryKey(session.user.id, organization.id, entry.id),
          );
          cache.removeQueries({
            queryKey: [...scope, "quote", entry.id],
          });
        }
      setConfirmation(null);
      onComplete();
      await cache.invalidateQueries({ queryKey: scope });
    },
    retry: false,
  });
  const archive = useMutation({
    mutationFn: (archived: boolean) =>
      workspaceRequest(
        `${resource}/bulk-archive`,
        BulkMutationResponseDtoSchema,
        {
          method: "PATCH",
          body: BulkArchiveDtoSchema.parse({
            entries,
            archived,
          }),
        },
      ),
    onSuccess: async () => {
      onComplete();
      await cache.invalidateQueries({ queryKey: scope });
    },
    retry: false,
  });
  if (!entries.length) return null;
  const busy = remove.isPending || archive.isPending;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 rounded-md bg-muted/60 px-4 py-3">
        <span className="text-sm" role="status">
          {t("selectedCount", { count: entries.length })}
        </span>
        {resource !== "quotes" && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => archive.mutate(true)}
            >
              {t("archiveSelected")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => archive.mutate(false)}
            >
              {t("restoreSelected")}
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="destructive"
          disabled={busy}
          onClick={() => {
            remove.reset();
            setConfirmation(BulkSelectionDtoSchema.parse({ entries }));
          }}
        >
          {t("deleteSelected")}
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={onComplete}>
          {t("clearSelection")}
        </Button>
      </div>
      {(remove.isError || archive.isError) && (
        <ErrorToast message={t("bulkError")} />
      )}
      <Dialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setConfirmation(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("confirmDelete")}</DialogTitle>
            <DialogDescription>
              {confirmation &&
                t(
                  resource === "customers"
                    ? "bulkCustomerDeleteWarning"
                    : "bulkDeleteWarning",
                  {
                    records: confirmation.entries.length,
                  },
                )}
            </DialogDescription>
          </DialogHeader>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={() => remove.mutate()}
          >
            {t("deletePermanently")}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
