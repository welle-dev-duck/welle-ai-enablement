"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { stringify } from "qs-esm";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/features/auth/client/auth-client";
import { QuotePageResponseDtoSchema } from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCursorListQuery } from "@/hooks/use-cursor-list-query";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest } from "@/lib/workspace-api";
import { quoteTotals } from "../quote-totals";
import { QuoteStages, type WorkspaceSelectionEntry } from "../workspace.types";
import { WorkspaceBulkActions } from "./workspace-bulk-actions";
import { WorkspaceCreateOffer } from "./workspace-create-offer";
import { WorkspaceOfferActions } from "./workspace-offer-actions";

export function WorkspaceOffers({
  projectId,
  customerId,
  embedded = false,
}: {
  projectId?: string;
  customerId?: string;
  embedded?: boolean;
}) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const { data: organization } = authClient.useActiveOrganization();
  const {
    search,
    setSearch,
    window,
    next,
    previous,
    status,
    setStatus,
    stage,
    setStage,
  } = useCursorListQuery(embedded ? "offers-" : "", embedded ? [] : ["active"]);
  const [selected, setSelected] = useState<WorkspaceSelectionEntry[]>([]);
  const debounced = useDebounce(search);
  const query = useQuery({
    queryKey: [
      "workspace",
      organization?.id,
      "quotes",
      { projectId, customerId, search: debounced, ...window, status, stage },
    ],
    queryFn: ({ signal }) => {
      const params = stringify({
        search: debounced,
        ...window,
        status: status.length === 1 ? status[0] : "all",
        where: stage.length ? { status: { in: stage } } : undefined,
        projectId,
        customerId,
      });
      return workspaceRequest("quotes?" + params, QuotePageResponseDtoSchema, {
        signal,
      });
    },
    enabled: Boolean(organization?.id),
  });
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
  });
  const heading = embedded ? (
    <h2 className="font-heading text-lg font-semibold">{t("offers.title")}</h2>
  ) : (
    <h1 className="font-heading text-[28px] font-semibold tracking-tight">
      {t("offers.title")}
    </h1>
  );
  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {heading}
          {!embedded && (
            <p className="mt-2 text-sm text-muted-foreground">
              {t("offers.description")}
            </p>
          )}
        </div>
        {!embedded && <WorkspaceCreateOffer />}
      </header>
      <div className="workspace-list-filters">
        <div className="workspace-search">
          <Search aria-hidden="true" />
          <Input
            type="search"
            aria-label={t("offers.search")}
            placeholder={t("offers.search")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelected([]);
            }}
          />
        </div>
        <MultiSelectFilter
          label={t("stageFilter")}
          value={stage}
          onChange={(value) => {
            setStage(value);
            setSelected([]);
          }}
          options={QuoteStages.map((value) => ({
            value,
            label: t("stages." + value),
          }))}
        />
        <MultiSelectFilter
          label={t("archiveFilter")}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setSelected([]);
          }}
          options={[
            { value: "active", label: t("active") },
            { value: "archived", label: t("archived") },
          ]}
        />
      </div>
      <WorkspaceBulkActions
        resource="quotes"
        entries={selected}
        onComplete={() => setSelected([])}
      />
      {query.isError ? (
        <>
          <ErrorToast message={t("requestError")} />
          <Button variant="outline" onClick={() => void query.refetch()}>
            {t("retry")}
          </Button>
        </>
      ) : query.isPending ? (
        <p role="status">{t("loading.options")}</p>
      ) : (
        <>
          <div className="workspace-list-pager flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              {t("offers.count", { count: query.data.pagination.total_count })}
            </span>
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="outline"
                disabled={
                  !query.data.pagination.previous_cursor || search !== debounced
                }
                onClick={() => {
                  setSelected([]);
                  previous(query.data.pagination.previous_cursor);
                }}
              >
                {t("back")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={
                  !query.data.pagination.next_cursor || search !== debounced
                }
                onClick={() => {
                  setSelected([]);
                  next(query.data.pagination.next_cursor);
                }}
              >
                {t("next")}
              </Button>
            </div>
          </div>
          <Table className="workspace-list-table workspace-offers-table">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label={t("selectPage")}
                    checked={
                      query.data.data.length > 0 &&
                      query.data.data.every((value) =>
                        selected.some((entry) => entry.id === value.id),
                      )
                    }
                    onCheckedChange={(checked) =>
                      setSelected(
                        checked
                          ? query.data.data.map((value) => ({
                              id: value.id,
                              version: value.version,
                            }))
                          : [],
                      )
                    }
                  />
                </TableHead>
                <TableHead>{t("offerTitle")}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {t("project")}
                </TableHead>
                <TableHead className="hidden sm:table-cell">
                  {t("customer")}
                </TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead className="text-right">{t("net")}</TableHead>
                <TableHead>
                  <span className="sr-only">{t("actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((offer) => {
                const totals = quoteTotals(offer.lines);
                const recipient = offer.recipient;
                return (
                  <TableRow key={offer.id}>
                    <TableCell>
                      <Checkbox
                        aria-label={t("selectRow", {
                          name: offer.title || t("untitledOffer"),
                        })}
                        checked={selected.some(
                          (entry) => entry.id === offer.id,
                        )}
                        onCheckedChange={(checked) =>
                          setSelected((current) =>
                            checked
                              ? [
                                  ...current.filter(
                                    (entry) => entry.id !== offer.id,
                                  ),
                                  { id: offer.id, version: offer.version },
                                ]
                              : current.filter(
                                  (entry) => entry.id !== offer.id,
                                ),
                          )
                        }
                      />
                    </TableCell>
                    <TableCell className="max-w-72 whitespace-normal">
                      <Link
                        href={`/app/quotes/${offer.id}/edit`}
                        className="font-medium hover:underline"
                      >
                        {offer.title || t("untitledOffer")}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground md:hidden">
                        {offer.project?.name || t("standalone")}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {offer.project ? (
                        <Link
                          href={"/app/project-detail?id=" + offer.project.id}
                          className="hover:underline"
                        >
                          {offer.project.name}
                        </Link>
                      ) : (
                        t("standalone")
                      )}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell max-w-60 whitespace-normal">
                      {recipient ? (
                        <>
                          {recipient.name}
                          <span className="block text-xs text-muted-foreground">
                            {recipient.email || t("noEmail")}
                          </span>
                        </>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      <span
                        className="workspace-status"
                        data-status={offer.status}
                      >
                        {offer.project?.archived
                          ? t("archived")
                          : t("stages." + offer.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {offer.lines.length ? (
                        <>
                          {money.format(totals.net)}
                          {offer.lines.some(
                            (line) =>
                              line.quantity === null || line.unitPrice === null,
                          ) && (
                            <span className="block text-xs text-muted-foreground">
                              {t("partial")}
                            </span>
                          )}
                        </>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <WorkspaceOfferActions
                        offer={offer}
                        onChanged={() => setSelected([])}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {query.data.data.length === 0 && (
            <div className="workspace-empty">
              <h2>{t("offers.emptyTitle")}</h2>
              <p>{t("offers.empty")}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStage([]);
                  setStatus(embedded ? [] : ["active"]);
                }}
              >
                {t("resetFilters")}
              </Button>
              {!embedded && <WorkspaceCreateOffer />}
            </div>
          )}
        </>
      )}
    </section>
  );
}
