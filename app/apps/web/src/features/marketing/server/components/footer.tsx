import "server-only";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { Brand } from "@/components/brand";

export async function Footer() {
  const t = await getT();
  return (
    <footer className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center gap-6 px-6 py-10 text-xs text-muted-foreground sm:px-12">
      <Link href="/">
        <Brand />
      </Link>
      <span className="hidden sm:block">
        {t("marketing.interface.modernEstimatingWorkshop")}
      </span>
      <nav
        className="ml-auto flex gap-5"
        aria-label={t("marketing.interface.legal")}
      >
        <Link href="/privacy">{t("app.common.interface.privacyPolicy")}</Link>
        <Link href="/terms">{t("app.common.interface.termsService")}</Link>
      </nav>
    </footer>
  );
}
