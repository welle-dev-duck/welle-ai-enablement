import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeScope } from "@/features/theme/client/theme";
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
    <ThemeScope>
      <QueryCacheProvider>
        <NavigationBoundary>
          <main className="personal-settings mx-auto w-full max-w-4xl px-6 py-10 sm:px-10 sm:py-16">
            <Link
              href="/library"
              className="mb-10 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft size={16} /> {t("courses.library")}
            </Link>
            <h1 className="font-heading text-3xl font-semibold">
              {t("courses.account")}
            </h1>
            <nav
              className="mt-6 mb-4 flex gap-6 text-sm font-semibold"
              aria-label={t("courses.account")}
            >
              <Link className="hover:underline" href="/profile">
                {t("courses.profile")}
              </Link>
              <Link className="hover:underline" href="/settings">
                {t("courses.settings")}
              </Link>
            </nav>
            {children}
          </main>
        </NavigationBoundary>
      </QueryCacheProvider>
    </ThemeScope>
  );
}
