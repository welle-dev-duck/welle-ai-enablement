"use client";

import { useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorToast } from "@/components/ui/error-toast";
import { Spinner } from "@/components/ui/spinner";
import {
  PublicDecisionDtoSchema,
  PublicationDecisionResponseDtoSchema,
  PublicOfferResponseDtoSchema,
} from "@/generated/api.schemas";
import { apiJson } from "@/lib/api-client";
import { OfferDocument } from "./offer-document";
import { OfferDecisionDialog } from "./offer-decision-dialog";
import { DecisionOutcomes } from "../workspace.types";

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const credentialFromFragment = () => window.location.hash.slice(1);
const noCredential = () => null;

export function PublicOffer({ id }: { id: string }) {
  const t = useTranslations("publication");
  const credential = useSyncExternalStore(
    subscribe,
    credentialFromFragment,
    noCredential,
  );
  const cache = useQueryClient();
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const path = `/api/public/offers/${id}`;
  const headers = { "x-offer-credential": credential ?? "" };
  const queryKey = ["public-offer", id, credential];
  const valid = credential !== null && /^[a-f0-9]{64}$/.test(credential);
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      apiJson(path, PublicOfferResponseDtoSchema, {
        headers,
        signal,
        credentials: "omit",
      }),
    enabled: valid,
    retry: false,
    gcTime: 0,
  });
  async function decide(
    outcome: (typeof DecisionOutcomes)[keyof typeof DecisionOutcomes],
    name: string,
    reason: string,
  ) {
    const receipt = await apiJson(
      path + "/decision",
      PublicationDecisionResponseDtoSchema,
      {
        headers,
        credentials: "omit",
        method: "POST",
        body: JSON.stringify(
          PublicDecisionDtoSchema.parse({
            outcome,
            name,
            reason: reason || undefined,
          }),
        ),
      },
    );
    cache.setQueryData<typeof query.data>(queryKey, (offer) =>
      offer ? { ...offer, decision: receipt } : offer,
    );
  }

  async function download() {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      const response = await fetch(path + "/pdf", {
        headers,
        credentials: "omit",
      });
      if (!response.ok) throw new Error("Offer PDF unavailable");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `offer-${id}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-3xl space-y-6 p-5 md:py-12">
      {credential === null || (valid && query.isPending) ? (
        <Spinner />
      ) : !valid || query.error || !query.data ? (
        <p role="alert" className="rounded-md border p-4 text-sm">
          {t("unavailable")}
        </p>
      ) : (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-heading text-2xl font-semibold">
              {t("offer")}
            </h1>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label={t("offerActions")}
            >
              <Button
                type="button"
                variant="outline"
                className="px-2.5 sm:px-3.5"
                aria-label={t("download")}
                disabled={downloading}
                onClick={() => void download()}
              >
                <Download aria-hidden />
                <span className="sm:hidden">{t("downloadShort")}</span>
                <span className="hidden sm:inline">{t("download")}</span>
              </Button>
              {!query.data.decision && (
                <>
                  <OfferDecisionDialog
                    accepting
                    onDecide={(name, reason) =>
                      decide(DecisionOutcomes.ACCEPT, name, reason)
                    }
                  />
                  <OfferDecisionDialog
                    accepting={false}
                    onDecide={(name, reason) =>
                      decide(DecisionOutcomes.DECLINE, name, reason)
                    }
                  />
                </>
              )}
            </div>
          </header>
          {downloadFailed && <ErrorToast message={t("unavailable")} />}
          {query.data.decision && (
            <p
              role="status"
              className="rounded-md border bg-card px-4 py-3 text-sm"
            >
              <strong>
                {t(
                  `state.${query.data.decision.outcome === "accept" ? "accepted" : "declined"}`,
                )}
              </strong>
              {" · "}
              {query.data.decision.name}
              {query.data.decision.reason && (
                <span className="mt-1 block whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {query.data.decision.reason}
                </span>
              )}
            </p>
          )}
          <OfferDocument
            document={{
              ...query.data.document,
              logoUrl: query.data.document.logoDataUrl,
              terms: query.data.document.branding.terms,
              footer: query.data.document.branding.footer,
            }}
          />
        </>
      )}
    </main>
  );
}
