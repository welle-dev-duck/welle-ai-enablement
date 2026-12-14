"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { NativeSelect } from "@/components/ui/native-select";
import { buttonVariants } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BrandingPreviewDtoSchema,
  QuotePageResponseDtoSchema,
} from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";
import { brandingInput } from "../branding-api";
import { useDebounce } from "@/hooks/use-debounce";
import { useT } from "@/i18n/use-t";
import type {
  BrandingPreviewProps,
  BrandingPreviewResult,
} from "../../shared/branding.types";
export function BrandingPreview({
  settings,
  organizationId,
  logoUploadIntentId,
}: BrandingPreviewProps) {
  const t = useT();
  const [quoteId, setQuoteId] = useState("");
  const [result, setResult] = useState<BrandingPreviewResult | null>(null);
  const pdfUrl = result?.url ?? "";
  const quotes = useQuery({
    queryKey: ["branding-preview-quotes", organizationId],
    queryFn: ({ signal }) =>
      workspaceRequest("quotes?status=all", QuotePageResponseDtoSchema, {
        signal,
      }),
  });
  const request = JSON.stringify({
    ...brandingInput(settings, logoUploadIntentId),
    quoteId: quoteId || undefined,
  });
  const debounced = useDebounce(request);
  const busy = result?.request !== debounced;
  const error = result?.request === debounced ? result.error : "";
  useEffect(() => {
    const validated = BrandingPreviewDtoSchema.safeParse(JSON.parse(debounced));
    if (!validated.success) return;
    const controller = new AbortController();
    void fetch("/api/brandings/document-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validated.data),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            "app.features.brandings.branding-preview.previewUnavailable",
          );
        const blob = await response.blob();
        if (!controller.signal.aborted)
          setResult({
            request: debounced,
            url: URL.createObjectURL(blob),
            error: "",
          });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult((previous) => ({
            request: debounced,
            url: previous?.url ?? "",
            error: "Could not render the preview. Please try again.",
          }));
      });
    return () => controller.abort();
  }, [debounced]);
  useEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    },
    [pdfUrl],
  );
  return (
    <section
      className="min-w-0 space-y-4 rounded-lg border bg-secondary/60 p-4 xl:sticky xl:top-6 lg:p-5"
      aria-label={t(
        "app.features.brandings.branding-preview.liveQuotationPreview",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-medium">
            {t("app.features.brandings.branding-preview.livePreview")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t(
              "app.features.brandings.branding-preview.changesAppearHereBefore",
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs" aria-live="polite">
            {busy
              ? t("app.features.brandings.branding-preview.updatingPreview")
              : "PDF · A4"}
          </span>
          {pdfUrl && !busy && !error && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("app.features.brandings.branding-preview.openPdf")}
              <ArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </div>
      <label className="flex items-center gap-3 text-sm">
        {t("app.features.brandings.branding-preview.previewContent")}
        <NativeSelect
          value={quoteId}
          onChange={(event) => setQuoteId(event.target.value)}
          className="min-w-0 flex-1"
        >
          <option value="">
            {t("app.features.brandings.branding-preview.exampleQuotation")}
          </option>
          {quotes.data?.data.map((quote) => (
            <option key={quote.id} value={quote.id}>
              {quote.title}
            </option>
          ))}
        </NativeSelect>
      </label>
      {error && <ErrorToast message={t.dynamic(error)} />}
      <div
        className="min-h-[620px] overflow-hidden rounded border bg-white shadow-sm"
        aria-busy={busy}
      >
        {pdfUrl && (
          <iframe
            title={t(
              "app.features.brandings.branding-preview.quotationPreview",
            )}
            src={pdfUrl + "#toolbar=0&navpanes=0"}
            className="h-[80dvh] min-h-[620px] w-full bg-white"
          />
        )}
      </div>
    </section>
  );
}
