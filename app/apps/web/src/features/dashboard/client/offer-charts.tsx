"use client";

import Link from "next/link";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { useLocale, useTranslations } from "next-intl";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { components } from "@/generated/api.interface";

type Dashboard = components["schemas"]["QuoteDashboardResponseDto"];
const chartRanges = [3, 6] as const;
const stageColors = {
  draft: "var(--chart-5)",
  reviewed: "var(--chart-4)",
  prepared: "var(--chart-3)",
  published: "var(--chart-1)",
} as const;

export function OfferActivity({ months }: { months: Dashboard["months"] }) {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [range, setRange] = useState<(typeof chartRanges)[number]>(6);
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  });
  const longMonthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const data = months.slice(-range).map(({ month, count }) => {
    const date = new Date(`${month}-01T00:00:00Z`);
    return {
      month,
      shortLabel: monthLabel.format(date),
      label: longMonthLabel.format(date),
      count,
    };
  });
  const count = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      aria-labelledby="offer-activity"
      className="min-w-0 rounded-xl border bg-card px-4 py-4 shadow-[0_2px_5px_#182b2008] sm:px-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="offer-activity" className="font-heading text-lg font-bold">
            {t("activity")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("activityCount", { count })}
          </p>
        </div>
        <div
          role="group"
          aria-label={t("activityPeriod")}
          className="inline-flex gap-1 rounded-lg border bg-muted/60 p-1"
        >
          {chartRanges.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => setRange(value)}
              className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
            >
              {t("months", { count: value })}
            </button>
          ))}
        </div>
      </header>
      <ChartContainer
        className="mt-4 h-[190px] w-full sm:h-[210px]"
        config={{
          count: { label: t("offersCreated"), color: "var(--chart-1)" },
        }}
      >
        <BarChart accessibilityLayer data={data} margin={{ top: 10, right: 4 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" />
          <XAxis
            dataKey="shortLabel"
            tickLine={false}
            axisLine={false}
            tickMargin={9}
            interval={0}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, (max: number) => Math.max(max, 3)]}
            tickLine={false}
            axisLine={false}
            width={24}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) =>
                  String(payload[0]?.payload.label ?? "")
                }
              />
            }
          />
          <Bar
            dataKey="count"
            maxBarSize={50}
            radius={[5, 5, 0, 0]}
            isAnimationActive={false}
          >
            {data.map(({ month }, index) => (
              <Cell
                key={month}
                fill={
                  index === data.length - 1
                    ? "var(--chart-1)"
                    : "var(--chart-2)"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </section>
  );
}

export function OfferPipeline({ stages }: { stages: Dashboard["stages"] }) {
  const t = useTranslations("dashboard");
  const quotes = useTranslations("quotes");
  const locale = useLocale();
  const total = stages.reduce((sum, stage) => sum + stage.count, 0);
  const segments: string[] = [];
  let end = 0;
  for (const { status, count } of stages) {
    if (count === 0) continue;
    const start = end;
    end += (count / total) * 100;
    segments.push(`${stageColors[status]} ${start}% ${end}%`);
  }

  return (
    <section
      aria-labelledby="offer-pipeline"
      className="min-w-0 rounded-xl border bg-card px-4 py-4 shadow-[0_2px_5px_#182b2008] sm:px-5"
    >
      <header>
        <h2 id="offer-pipeline" className="font-heading text-lg font-bold">
          {t("pipeline")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("pipelineDetail")}
        </p>
      </header>
      <div className="mt-5 grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-5 lg:grid-cols-[7rem_minmax(0,1fr)] xl:grid-cols-[8rem_minmax(0,1fr)]">
        <div
          aria-hidden
          className="relative grid aspect-square w-full place-items-center rounded-full bg-muted"
          style={{
            background: segments.length
              ? `conic-gradient(${segments.join(",")})`
              : undefined,
          }}
        >
          <div className="grid size-[74%] content-center rounded-full bg-card text-center">
            <span className="font-heading text-[1.65rem] font-bold leading-none tabular-nums">
              {total.toLocaleString(locale)}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {t("total")}
            </span>
          </div>
        </div>
        <ul className="min-w-0 divide-y">
          {stages.map(({ status, count }) => (
            <li key={status}>
              <Link
                href={`/app/quotes?stage=${status}`}
                className="flex items-center justify-between gap-2 rounded-sm py-2.5 text-sm hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: stageColors[status] }}
                    aria-hidden
                  />
                  {quotes(`stages.${status}`)}
                </span>
                <span className="font-semibold tabular-nums">
                  {count.toLocaleString(locale)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
