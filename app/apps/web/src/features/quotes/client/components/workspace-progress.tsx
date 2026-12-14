"use client";

import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { workspaceProgressSteps } from "../workspace.types";

export function WorkspaceProgress({
  current,
  previous,
  next,
  nextLabel,
  busy = false,
}: {
  current: number;
  previous?: string;
  next?: string;
  nextLabel?: string;
  busy?: boolean;
}) {
  const t = useTranslations("quotes");
  const nextContent = (
    <>
      {nextLabel ?? t("next")}
      <ChevronRight className="size-4" aria-hidden />
    </>
  );
  return (
    <div className="workspace-progress-bar">
      <ol className="workspace-progress" aria-label={t("stepNavigation")}>
        {workspaceProgressSteps.map((step, index) => (
          <li
            key={step}
            aria-current={index + 1 === current ? "step" : undefined}
          >
            <span>
              {index + 1 < current ? (
                <Check className="size-3" aria-hidden />
              ) : (
                index + 1
              )}
            </span>
            <span>{t(step)}</span>
          </li>
        ))}
      </ol>
      {(previous || next) && (
        <nav
          aria-label={t("stepNavigation")}
          className="ml-auto flex items-center gap-2"
        >
          {previous &&
            (busy ? (
              <Button
                variant="outline"
                size="icon-sm"
                disabled
                aria-label={t("back")}
              >
                <ChevronLeft aria-hidden />
              </Button>
            ) : (
              <Link
                href={previous}
                className={buttonVariants({
                  variant: "outline",
                  size: "icon-sm",
                })}
                aria-label={t("back")}
              >
                <ChevronLeft aria-hidden />
              </Link>
            ))}
          {next &&
            (busy ? (
              <Button size="sm" disabled>
                {nextContent}
              </Button>
            ) : (
              <Link href={next} className={buttonVariants({ size: "sm" })}>
                {nextContent}
              </Link>
            ))}
        </nav>
      )}
    </div>
  );
}
