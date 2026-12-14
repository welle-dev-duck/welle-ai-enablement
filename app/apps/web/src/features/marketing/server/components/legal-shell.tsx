import "server-only";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { Brand } from "@/components/brand";
import { Footer } from "@/features/marketing/server/components/footer";
import { LanguageSwitch } from "@/components/language-switch";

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
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-6 py-6">
          <Link href="/">
            <Brand />
          </Link>
          <LanguageSwitch />
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:underline"
          >
            {t("marketing.interface.backHome")}
          </Link>
        </div>
      </header>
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
      <Footer />
    </div>
  );
}
