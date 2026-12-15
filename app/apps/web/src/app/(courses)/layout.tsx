import { ConfirmationProvider } from "@/features/courses/client/components/confirmation";
import { QueryCacheProvider } from "@/providers/query-cache-provider";
import { BrowserNavigation } from "@/providers/browser-navigation";
import { getT } from "@/i18n/server";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { getSession } from "@/features/auth/server/get-session";
import { homeUrl, signInUrl } from "@/lib/course-hosts";
import {
  CourseHeader,
  CourseAccount,
} from "@/features/courses/client/components/course-header";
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
                <CourseHeader home={homeUrl} login={signInUrl("/library")}>
                  {session && <CourseAccount email={session.user.email} />}
                </CourseHeader>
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
