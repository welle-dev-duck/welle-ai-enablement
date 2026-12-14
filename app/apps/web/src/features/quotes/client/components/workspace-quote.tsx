"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { WorkspaceStepHeading } from "./workspace-step-heading";
import {
  EditorSheetContent,
  EditorSheetHeader,
} from "@/components/ui/editor-sheet";

import { useLocale, useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FormProvider, useWatch } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import {
  QuoteLineDtoSchema,
  QuoteResponseDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Sheet, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { WorkspacePositionFields } from "./workspace-position-fields";
import { WorkspacePositionBasis } from "./workspace-position-basis";
import { WorkspacePositionRow } from "./workspace-position-row";
import { WorkspaceNavigationGuard } from "./workspace-navigation-guard";
import { WorkspaceProgress } from "./workspace-progress";
import { WorkspaceQuoteScreen } from "./workspace-quote-screen";
import { workspaceRequest } from "@/lib/workspace-api";
import { hasMissingPositionDetails, quoteTotals } from "../quote-totals";
import { useQuoteAutosave } from "../use-quote-autosave";
import {
  SaveState,
  type WorkspaceBasisComparison,
  type WorkspaceQuote,
} from "../workspace.types";
import { WorkspaceField, WorkspaceForm } from "@/components/ui/workspace-form";

export function WorkspaceQuotePage({ id }: { id: string }) {
  return (
    <WorkspaceQuoteScreen id={id}>
      {(quote, userId) => (
        <QuoteEditor
          key={`${quote.organizationId}:${id}`}
          initial={quote}
          userId={userId}
        />
      )}
    </WorkspaceQuoteScreen>
  );
}

function QuoteEditor({
  initial,
  userId,
}: {
  initial: WorkspaceQuote;
  userId: string;
}) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const autosave = useQuoteAutosave(initial, userId);
  const { form } = autosave;
  const rows = useWatch({ control: form.control, name: "lines" });
  const [editing, setEditing] = useState<string | null>(null);
  const [actionError, setActionError] = useState(false);
  const selected = rows.find((row) => row.id === editing);
  const basisPositions = new Map(
    initial.basisPositions?.map((basis) => [basis.lineId, basis]),
  );
  const basisFor = (
    line: WorkspaceQuote["lines"][number],
  ): WorkspaceBasisComparison | undefined => {
    const basis = basisPositions.get(line.id);
    if (basis) return basis;
    if (
      line.previousQuantity !== undefined ||
      line.previousUnitPrice !== undefined
    )
      return {
        quantity: line.previousQuantity ?? null,
        unitPrice: line.previousUnitPrice ?? null,
      };
  };
  const selectedBasis = selected && basisFor(selected);
  const locked = Boolean(initial.project?.archived);
  const quotePath = `/app/quotes/${initial.id}`;
  const addLine = useMutation({
    mutationFn: async () => {
      if (autosave.hasUnsaved) throw new Error("Save required");
      return workspaceRequest(
        `quotes/${initial.id}/lines`,
        QuoteResponseDtoSchema,
        { method: "POST", body: { version: form.getValues("version") } },
      );
    },
    onSuccess: (saved) => {
      autosave.acceptServer(saved);
      setEditing(saved.lines.at(-1)?.id ?? null);
    },
    onError: () => setActionError(true),
    retry: false,
  });
  const money = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
    }).format(value);
  const { net, tax } = quoteTotals(rows);
  const incomplete = rows.filter((row) =>
    hasMissingPositionDetails(row),
  ).length;

  return (
    <FormProvider {...form}>
      <div className="space-y-7">
        <p role="status" className="text-xs text-muted-foreground">
          {t(
            `state${autosave.state[0].toUpperCase()}${autosave.state.slice(1)}`,
          )}
        </p>
        <WorkspaceProgress
          current={1}
          previous="/app/quotes"
          next={`${quotePath}/prepare`}
          nextLabel={t("prepareOffer")}
          busy={autosave.isPending || addLine.isPending}
        />
        <WorkspaceStepHeading
          title={t("quoteTitle")}
          description={t("quoteIntro")}
        >
          <Button
            variant="outline"
            onClick={() => void autosave.save()}
            disabled={
              locked ||
              autosave.isPending ||
              Boolean(autosave.recovery) ||
              autosave.state === SaveState.CONFLICT
            }
          >
            {t("saveDraft")}
          </Button>
        </WorkspaceStepHeading>
        {locked && (
          <p className="text-sm text-muted-foreground">
            {t("archivedProject")}
          </p>
        )}
        {autosave.recovery && (
          <div className="space-y-3 text-sm">
            <p>{t("recoveryAvailable")}</p>
            <div className="mt-3 flex gap-2">
              <Button onClick={autosave.restore}>{t("restoreRecovery")}</Button>
              <Button
                variant="outline"
                onClick={() =>
                  void autosave.reload().catch(() => setActionError(true))
                }
              >
                {t("discardAndReload")}
              </Button>
            </div>
          </div>
        )}
        {(autosave.state === SaveState.FAILED ||
          autosave.state === SaveState.CONFLICT ||
          actionError) && (
          <>
            <ErrorToast
              message={t(
                autosave.state === SaveState.CONFLICT
                  ? "conflictMessage"
                  : "saveFailed",
              )}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {autosave.state === SaveState.CONFLICT ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() =>
                      void autosave
                        .reviewLatest()
                        .catch(() => setActionError(true))
                    }
                  >
                    {t("reviewLatest")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      void autosave.reload().catch(() => setActionError(true))
                    }
                  >
                    {t("discardAndReload")}
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    setActionError(false);
                    void autosave.save();
                  }}
                >
                  {t("retrySave")}
                </Button>
              )}
            </div>
          </>
        )}
        {autosave.latest && (
          <section className="space-y-3 rounded-md border p-4">
            <h2 className="font-semibold">{t("serverVersion")}</h2>
            <p>{autosave.latest.title}</p>
            <p className="whitespace-pre-line text-sm text-muted-foreground">
              {autosave.latest.description}
            </p>
            <ul className="space-y-2 text-sm">
              {autosave.latest.lines.map((row) => (
                <li key={row.id}>
                  {row.description} · {row.quantity ?? "—"} {row.unit} ·{" "}
                  {row.unitPrice === null ? "—" : money(row.unitPrice)}
                </li>
              ))}
            </ul>
            <Button
              onClick={() => void autosave.save({ resolveConflict: true })}
              disabled={autosave.isPending}
            >
              {t("saveReviewedChanges")}
            </Button>
          </section>
        )}

        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section className="min-w-0 space-y-5">
            {rows.length === 0 && (
              <p className="border-y py-10 text-sm text-muted-foreground">
                {t("noPositions")}
              </p>
            )}
            <div className="divide-y border-y">
              {rows.length > 0 && (
                <div className="workspace-position-head" aria-hidden="true">
                  <span>{t("service")}</span>
                  <span>{t("quantity")}</span>
                  <span>{t("unitPrice")}</span>
                  <span>{t("net")}</span>
                  <span />
                </div>
              )}
              {rows.map((row) => (
                <div key={row.id} className="py-5">
                  <WorkspacePositionRow
                    position={row}
                    basis={basisFor(row)}
                    hasBasis={Boolean(initial.basis)}
                    emptyLabel={t("newPosition")}
                    onEdit={() => setEditing(row.id)}
                    disabled={locked}
                  />
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              onClick={() => addLine.mutate()}
              disabled={
                locked ||
                addLine.isPending ||
                autosave.hasUnsaved ||
                autosave.isPending ||
                Boolean(autosave.recovery) ||
                autosave.state === SaveState.CONFLICT
              }
            >
              <Plus aria-hidden="true" />
              {t("addPosition")}
            </Button>
            {incomplete > 0 && (
              <ErrorToast
                message={t("incompletePositions", { count: incomplete })}
              />
            )}
          </section>
          <aside className="order-first space-y-5 border-t pt-5 lg:order-last">
            <h2 className="font-heading font-semibold">
              {t(incomplete ? "knownPositions" : "summary")}
            </h2>
            {initial.basis && (
              <p className="text-sm text-muted-foreground">
                {t("basisSummary", {
                  title: initial.basis.title || t("untitled"),
                })}
              </p>
            )}
            <div>
              <p className="text-sm text-muted-foreground">{t("net")}</p>
              <p className="mt-2 font-heading text-3xl">{money(net)}</p>
            </div>
            <dl className="space-y-3 border-t pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt>{t("vat")}</dt>
                <dd>{money(tax)}</dd>
              </div>
              <div className="flex justify-between gap-3 font-semibold">
                <dt>{t("gross")}</dt>
                <dd>{money(net + tax)}</dd>
              </div>
            </dl>
            {incomplete > 0 && (
              <p className="text-xs text-muted-foreground">
                {t("partialTotal")}
              </p>
            )}
          </aside>
        </div>
      </div>
      <Sheet
        open={Boolean(selected) && !locked}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <EditorSheetContent>
          <EditorSheetHeader>
            <SheetTitle>{t("editPosition")}</SheetTitle>
            <SheetDescription>{t("positionHint")}</SheetDescription>
          </EditorSheetHeader>
          {selected && (
            <WorkspaceForm
              key={selected.id}
              schema={QuoteLineDtoSchema}
              values={selected}
              submitLabel={t("applyPosition")}
              onValid={(value) => {
                const next = QuoteLineDtoSchema.parse(value);
                form.setValue(
                  "lines",
                  rows.map((row) => (row.id === next.id ? next : row)),
                  { shouldDirty: true },
                );
                setEditing(null);
              }}
            >
              {selectedBasis && (
                <WorkspacePositionBasis basis={selectedBasis} />
              )}
              <WorkspacePositionFields
                position={selected}
                priceDetails={
                  <WorkspaceField
                    placeholder={t("placeholders.vatRate")}
                    name="vatRate"
                    label={t("defaultVatRate")}
                    type="number"
                    value={selected.vatRate}
                    required
                  />
                }
              />
              <WorkspaceField
                name="internalNotes"
                placeholder={t("placeholders.notes")}
                label={t("internalNotes")}
                type="textarea"
                value={selected.internalNotes}
              />
              <Button
                type="button"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  form.setValue(
                    "lines",
                    rows.filter(({ id }) => id !== selected.id),
                    {
                      shouldDirty: true,
                    },
                  );
                  setEditing(null);
                }}
              >
                {t("removePosition")}
              </Button>
            </WorkspaceForm>
          )}
        </EditorSheetContent>
      </Sheet>
      <WorkspaceNavigationGuard autosave={autosave} />
    </FormProvider>
  );
}
