"use client";

import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WorkspaceQuote } from "@/features/quotes/client/workspace.types";

export function RecentOffers({ offers }: { offers: WorkspaceQuote[] }) {
  const t = useTranslations("dashboard");
  const quotes = useTranslations("quotes");
  const locale = useLocale();
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
  });

  return (
    <section
      aria-labelledby="recent-offers"
      className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-[0_2px_5px_#182b2008]"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <h2 id="recent-offers" className="font-heading text-lg font-bold">
          {t("recentOffers")}
        </h2>
        <Link
          href="/app/quotes"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {t("allOffers")}
          <ArrowUpRight aria-hidden />
        </Link>
      </header>
      {offers.length ? (
        <Table aria-labelledby="recent-offers" className="table-fixed border-t">
          <TableHeader className="bg-muted/65">
            <TableRow className="hover:bg-transparent">
              <TableHead
                scope="col"
                className="w-[64%] pl-4 font-medium sm:w-[42%] sm:pl-5 lg:w-[35%]"
              >
                {t("offer")}
              </TableHead>
              <TableHead
                scope="col"
                className="hidden w-[22%] font-medium lg:table-cell"
              >
                {t("project")}
              </TableHead>
              <TableHead scope="col" className="font-medium">
                {t("status")}
              </TableHead>
              <TableHead
                scope="col"
                className="hidden w-[17%] font-medium sm:table-cell"
              >
                {t("updated")}
              </TableHead>
              <TableHead
                scope="col"
                className="hidden w-[17%] pr-5 text-right font-medium sm:table-cell"
              >
                {t("gross")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {offers.map((offer) => (
              <TableRow key={offer.id}>
                <TableCell className="pl-4 whitespace-normal sm:pl-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="hidden size-9 shrink-0 place-items-center rounded-lg border bg-muted/55 text-muted-foreground sm:grid">
                      <FileText className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/app/quotes/${offer.id}/edit`}
                        className="rounded-sm font-semibold [overflow-wrap:anywhere] hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {offer.title || quotes("untitledOffer")}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {offer.recipient?.name ||
                          offer.project?.name ||
                          quotes("standalone")}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden truncate text-muted-foreground lg:table-cell">
                  {offer.project?.name ?? "—"}
                </TableCell>
                <TableCell className="pr-4 whitespace-normal">
                  <span className="workspace-status" data-status={offer.status}>
                    {quotes(`stages.${offer.status}`)}
                  </span>
                  <div className="mt-1 text-xs text-muted-foreground sm:hidden">
                    {date.format(new Date(offer.updatedAt))}
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {date.format(new Date(offer.updatedAt))}
                </TableCell>
                <TableCell className="hidden pr-5 text-right font-semibold tabular-nums sm:table-cell">
                  {offer.complete ? money.format(offer.gross) : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="border-t px-5 py-8 text-sm text-muted-foreground">
          {t("emptyOffers")}
        </p>
      )}
    </section>
  );
}
