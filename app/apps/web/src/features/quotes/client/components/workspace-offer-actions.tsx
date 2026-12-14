"use client";
import { clearQuoteRecovery, quoteRecoveryKey } from "../quote-recovery";
import { ErrorToast } from "@/components/ui/error-toast";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { DotsThreeIcon } from "@phosphor-icons/react";
import { authClient } from "@/features/auth/client/auth-client";
import {
  QuoteResponseDtoSchema,
  DeleteQuoteResponseDtoSchema,
  MoveQuoteDtoSchema,
  ProjectPageResponseDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  EditorSheetContent,
  EditorSheetHeader,
} from "@/components/ui/editor-sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest } from "@/lib/workspace-api";
import { OfferAction, type WorkspaceQuote } from "../workspace.types";
import {
  WorkspaceForm,
  WorkspaceOption,
  WorkspaceSelect,
} from "@/components/ui/workspace-form";

export function WorkspaceOfferActions({
  offer,
  onChanged,
}: {
  offer: WorkspaceQuote;
  onChanged: () => void;
}) {
  const t = useTranslations("quotes");
  const cache = useQueryClient();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [action, setAction] = useState<OfferAction | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [window, setWindow] = useState<{ cursor?: string; before?: string }>(
    {},
  );
  const debounced = useDebounce(search);
  const scope = ["workspace", offer.organizationId];
  const projects = useQuery({
    queryKey: [...scope, "offer-destinations", action, debounced, window],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({
        search: debounced,
        ...window,
        status: "active",
      });
      return workspaceRequest(
        "projects?" + params,
        ProjectPageResponseDtoSchema,
        { signal },
      );
    },
    enabled: Boolean(action),
  });
  const relocate = useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      workspaceRequest(`quotes/${offer.id}/${action}`, QuoteResponseDtoSchema, {
        method: "POST",
        body: MoveQuoteDtoSchema.parse(input),
      }),
    onSuccess: async (saved) => {
      const duplicate = action === OfferAction.DUPLICATE;
      setAction(null);
      onChanged();
      await cache.invalidateQueries({ queryKey: scope });
      if (duplicate) {
        cache.setQueryData([...scope, "quote", saved.id], saved);
        router.push(`/app/quotes/${saved.id}/edit`);
      }
    },
    retry: false,
  });
  const remove = useMutation({
    mutationFn: () =>
      workspaceRequest(`quotes/${offer.id}`, DeleteQuoteResponseDtoSchema, {
        method: "DELETE",
        body: { version: offer.version },
      }),
    onSuccess: async () => {
      if (session)
        clearQuoteRecovery(
          quoteRecoveryKey(session.user.id, offer.organizationId, offer.id),
        );
      cache.removeQueries({ queryKey: [...scope, "quote", offer.id] });
      setDeleting(false);
      onChanged();
      await cache.invalidateQueries({ queryKey: scope });
    },
    retry: false,
  });
  const locked = Boolean(offer.project?.archived);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("offerActions", {
                title: offer.title || t("untitledOffer"),
              })}
            />
          }
        >
          <DotsThreeIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            disabled={locked || !offer.projectId}
            onClick={() => {
              relocate.reset();
              setSearch("");
              setWindow({});
              setAction(OfferAction.MOVE);
            }}
          >
            {t("moveOffer")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={locked}
            onClick={() => {
              relocate.reset();
              setSearch("");
              setWindow({});
              setAction(OfferAction.DUPLICATE);
            }}
          >
            {t("duplicateOffer")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={locked}
            onClick={() => {
              remove.reset();
              setDeleting(true);
            }}
          >
            {t("deleteOffer")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Sheet
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open && !relocate.isPending) setAction(null);
        }}
      >
        <EditorSheetContent>
          <EditorSheetHeader>
            <SheetTitle>
              {t(action === OfferAction.MOVE ? "moveOffer" : "duplicateOffer")}
            </SheetTitle>
            <SheetDescription>
              {t(action === OfferAction.MOVE ? "moveHint" : "duplicateHint")}
            </SheetDescription>
          </EditorSheetHeader>
          {(projects.error || relocate.error) && (
            <ErrorToast message={t("mutationError")} />
          )}
          <Input
            type="search"
            aria-label={t("searchProjects")}
            placeholder={t("searchProjects")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setWindow({});
            }}
          />
          <WorkspaceForm
            key={`${action}:${window.cursor ?? ""}:${window.before ?? ""}:${debounced}`}
            schema={MoveQuoteDtoSchema}
            values={{ version: offer.version, projectId: "" }}
            onValid={(input) => relocate.mutate(input)}
            pending={relocate.isPending}
            disabled={!projects.data}
            submitLabel={t(
              action === OfferAction.MOVE ? "moveOffer" : "duplicateOffer",
            )}
          >
            <WorkspaceSelect
              name="projectId"
              label={t("destinationProject")}
              value=""
              required
            >
              <WorkspaceOption value="">{t("chooseProject")}</WorkspaceOption>
              {projects.data?.data
                .filter(
                  (project) =>
                    action === OfferAction.DUPLICATE ||
                    project.id !== offer.projectId,
                )
                .map((project) => (
                  <WorkspaceOption key={project.id} value={project.id}>
                    {project.name}
                    {project.site ? " · " + project.site : ""}
                  </WorkspaceOption>
                ))}
            </WorkspaceSelect>
          </WorkspaceForm>
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              disabled={
                !projects.data?.pagination.previous_cursor ||
                search !== debounced
              }
              onClick={() => {
                const before = projects.data?.pagination.previous_cursor;
                if (before) setWindow({ before });
              }}
            >
              {t("back")}
            </Button>
            <Button
              variant="outline"
              disabled={
                !projects.data?.pagination.next_cursor || search !== debounced
              }
              onClick={() => {
                const cursor = projects.data?.pagination.next_cursor;
                if (cursor) setWindow({ cursor });
              }}
            >
              {t("next")}
            </Button>
          </div>
        </EditorSheetContent>
      </Sheet>
      <Dialog
        open={deleting}
        onOpenChange={(open) => {
          if (!remove.isPending) setDeleting(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteOffer")}</DialogTitle>
            <DialogDescription>{t("deleteOfferHint")}</DialogDescription>
          </DialogHeader>
          {remove.error && <ErrorToast message={t("mutationError")} />}
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            {t("deletePermanently")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
