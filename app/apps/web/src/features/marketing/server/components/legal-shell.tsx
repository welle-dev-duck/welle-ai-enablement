import "server-only";
import { Suspense } from "react";
import { getT } from "@/i18n/server";
import { EntryHeader } from "@/features/auth/client/components/entry-shell";
import { LegalReturn } from "@/features/auth/client/components/legal-return";
export async function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  const t = await getT();
  return (
    <div className="entry-shell entry-legal">
      <EntryHeader>
        <Suspense fallback={null}>
          <LegalReturn />
        </Suspense>
      </EntryHeader>
      <article className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
        <div className="space-y-3">
          <h1 className="page-title">{title}</h1>
          <p className="text-sm text-muted-foreground">
            {t("marketing.interface.lastUpdated")} {t.dynamic(updated)}
          </p>
        </div>
        <div className="flex flex-col gap-8 text-sm leading-relaxed text-muted-foreground [&_h2]:text-foreground [&_h3]:text-foreground [&_a]:text-primary">
          {children}
        </div>
      </article>
    </div>
  );
}
