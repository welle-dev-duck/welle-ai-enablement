import Link from "next/link";
import { getSession } from "@/features/auth/server/get-session";
import { homeUrl, signInUrl } from "@/lib/course-hosts";
import { CourseHeader } from "@/features/courses/client/components/course-header";
import { SettingsAccount } from "./settings-account";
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
  const [t, session] = await Promise.all([getT(), getSession()]);
  return (
    <QueryCacheProvider key={session?.user.id}>
      <NavigationBoundary>
        <EntryShell
          header={
            <CourseHeader home={homeUrl} login={signInUrl("/library")}>
              {session && <SettingsAccount email={session.user.email} />}
            </CourseHeader>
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
