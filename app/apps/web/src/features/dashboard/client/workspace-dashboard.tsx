"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  FileCheck2,
  Files,
  FolderKanban,
  Users,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ErrorToast } from "@/components/ui/error-toast";
import { authClient } from "@/features/auth/client/auth-client";
import { WorkspaceCreateOffer } from "@/features/quotes/client/components/workspace-create-offer";
import {
  CustomerPageResponseDtoSchema,
  ProjectPageResponseDtoSchema,
  QuoteDashboardResponseDtoSchema,
  QuotePageResponseDtoSchema,
} from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";
import { OfferActivity, OfferPipeline } from "./offer-charts";
import { RecentOffers } from "./recent-offers";

export function WorkspaceDashboard() {
  const t = useTranslations("dashboard");
  const quotes = useTranslations("quotes");
  const locale = useLocale();
  const { data: organization, isPending: loadingOrganization } =
    authClient.useActiveOrganization();
  const query = useQuery({
    queryKey: ["workspace", organization?.id, "dashboard"],
    enabled: Boolean(organization?.id),
    staleTime: 0,
    queryFn: async ({ signal }) => {
      const [projects, customers, offers, dashboard] = await Promise.all([
        workspaceRequest(
          "projects?limit=1&status=active",
          ProjectPageResponseDtoSchema,
          { signal },
        ),
        workspaceRequest(
          "customers?limit=1&status=active",
          CustomerPageResponseDtoSchema,
          { signal },
        ),
        workspaceRequest(
          "quotes?limit=7&status=active",
          QuotePageResponseDtoSchema,
          { signal },
        ),
        workspaceRequest("quotes/dashboard", QuoteDashboardResponseDtoSchema, {
          signal,
        }),
      ]);
      return {
        projects: projects.pagination.total_count,
        customers: customers.pagination.total_count,
        offers: offers.pagination.total_count,
        published:
          dashboard.stages.find(({ status }) => status === "published")
            ?.count ?? 0,
        recent: offers.data,
        ...dashboard,
      };
    },
  });
  const pending =
    loadingOrganization || (Boolean(organization) && query.isPending);
  const data = query.data;
  const counts = [
    {
      href: "/app/quotes",
      label: t("offers"),
      count: data?.offers,
      Icon: Files,
    },
    {
      href: "/app/quotes?stage=published",
      label: t("published"),
      count: data?.published,
      Icon: FileCheck2,
    },
    {
      href: "/app/projects",
      label: t("projects"),
      count: data?.projects,
      Icon: FolderKanban,
    },
    {
      href: "/app/customers",
      label: t("customers"),
      count: data?.customers,
      Icon: Users,
    },
  ];

  return (
    <section className="mx-auto max-w-[86rem] space-y-5 2xl:space-y-6">
      <header className="relative isolate flex min-h-40 flex-wrap items-end justify-between gap-5 overflow-hidden rounded-xl border border-[#315746] bg-[#19392d] px-5 py-5 text-[#fbfaf4] sm:px-7 sm:py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(104deg,#19392d_36%,transparent_100%),radial-gradient(ellipse_at_90%_15%,#52755b_0%,#254936_54%,#19392d_90%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-36 -right-36 -z-10 size-[34rem] rounded-full border border-white/10 shadow-[0_0_0_28px_#ffffff0d,0_0_0_55px_#ffffff0a,0_0_0_83px_#ffffff08]"
        />
        <div className="min-w-0">
          {organization && (
            <p className="mb-2 flex items-center gap-2 text-sm text-[#d3e2d2]">
              <Building2 className="size-4 shrink-0" aria-hidden />
              <span className="break-words">{organization.name}</span>
            </p>
          )}
          <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight sm:text-[2.4rem]">
            {t("title")}
          </h1>
        </div>
        {organization && (
          <WorkspaceCreateOffer className="bg-[#f4f3e9] text-[#19392d] shadow-sm hover:bg-white focus-visible:ring-white/60" />
        )}
      </header>
      {pending && (
        <p role="status" className="text-sm text-muted-foreground">
          {t("loading")}
        </p>
      )}
      {!pending && !organization && (
        <p className="text-sm text-muted-foreground">{t("noOrganization")}</p>
      )}
      {query.isError && (
        <div className="space-y-3">
          <ErrorToast message={quotes("requestError")} />
          <Button variant="outline" onClick={() => void query.refetch()}>
            {quotes("retry")}
          </Button>
        </div>
      )}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {counts.map(({ href, label, count, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group min-w-0 rounded-xl border bg-card px-4 py-4 shadow-[0_2px_5px_#182b2008] transition-colors hover:border-primary/45 focus-visible:outline-2 focus-visible:outline-ring sm:px-5"
              >
                <div className="mb-3 flex items-start justify-between gap-1">
                  <span className="grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                    <Icon className="size-[17px]" aria-hidden />
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-colors group-hover:text-primary"
                    aria-hidden
                  />
                </div>
                <p className="font-heading text-3xl leading-none font-bold tabular-nums">
                  {count?.toLocaleString(locale)}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
              </Link>
            ))}
          </div>
          <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <OfferActivity months={data.months} />
            <OfferPipeline stages={data.stages} />
          </div>
          <RecentOffers offers={data.recent} />
        </>
      )}
    </section>
  );
}
