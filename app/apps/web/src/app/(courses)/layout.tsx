import { ConfirmationProvider } from "@/features/courses/client/components/confirmation";
import { QueryCacheProvider } from "@/providers/query-cache-provider";
import { BrowserNavigation } from "@/providers/browser-navigation";
import { getT } from "@/i18n/server";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getSession } from "@/features/auth/server/get-session";
import { homeUrl, signInUrl } from "@/lib/course-hosts";
import { Account } from "@/features/courses/actions";
import "../site-frame.css";
import "./courses.css";
import "./academy.css";
import "./reader.css";
import "./notebook.css";

export const metadata = {
  title: { default: "Kurzusok · Welle", template: "%s · Welle" },
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();

  const session = await getSession();
  return (
    <html lang="hu">
      <body>
        <NextIntlClientProvider
          messages={{ courses: (await getMessages()).courses }}
        >
          <BrowserNavigation>
            <QueryCacheProvider
              key={JSON.stringify([
                session?.user.id,
                session?.session.activeOrganizationId,
              ])}
            >
              <ConfirmationProvider>
                <header className="bar">
                  <div className="wrap">
                    <a
                      className="brand"
                      href={homeUrl}
                      aria-label={t("courses.homeLogo")}
                    >
                      <Image
                        alt=""
                        width={42}
                        height={36}
                        src="/assets/welle.svg"
                      />
                      Welle
                    </a>
                    <nav aria-label={t("courses.menu")}>
                      <Link href="/courses">{t("courses.catalog")}</Link>
                      {session && (
                        <>
                          <Link href="/library">{t("courses.library")}</Link>
                          <Link href="/team">{t("courses.myTeam")}</Link>
                        </>
                      )}
                    </nav>
                    {session ? (
                      <Account email={session.user.email} />
                    ) : (
                      <a className="cta ink" href={signInUrl("/library")}>
                        {t("courses.login")} <ArrowUpRight size={18} />
                      </a>
                    )}
                  </div>
                </header>
                <main className="wrap">{children}</main>
                <footer className="wrap">
                  <span>Welle</span>
                  <span>{t("courses.simulation")}</span>
                </footer>
              </ConfirmationProvider>
            </QueryCacheProvider>
          </BrowserNavigation>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
