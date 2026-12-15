import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EntryShell } from "@/features/auth/client/components/entry-shell";
import { NavigationBoundary } from "@/providers/navigation-boundary";
import { QueryCacheProvider } from "@/providers/query-cache-provider";
import { getT } from "@/i18n/server";

export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function LearnerSettings({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();
  return (
    <QueryCacheProvider>
      <NavigationBoundary>
        <EntryShell
          header={
            <Link
              href="/library"
              className="entry-back inline-flex items-center gap-2"
            >
              <ArrowLeft size={17} />
              {t("courses.library")}
            </Link>
          }
        >
          <nav className="entry-tabs" aria-label={t("courses.account")}>
            <Link href="/profile">{t("courses.profile")}</Link>
            <Link href="/settings">{t("courses.settings")}</Link>
          </nav>
          {children}
        </EntryShell>
      </NavigationBoundary>
    </QueryCacheProvider>
  );
}
