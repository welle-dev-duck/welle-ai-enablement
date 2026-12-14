"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Brand } from "@/components/brand";
import { LanguageSwitch } from "@/components/language-switch";
import { appName } from "@/lib/app-identity";
import Image from "next/image";
import "./entry-shell.css";

export function EntryShell({
  children,
  showLanguage = true,
}: {
  children: React.ReactNode;
  showLanguage?: boolean;
}) {
  const t = useTranslations("workshop");
  return (
    <div className="entry-shell">
      <header className="entry-header">
        <Link href="/" aria-label={appName}>
          <Brand />
        </Link>
        {showLanguage && <LanguageSwitch />}
      </header>
      <main className="entry-body">
        <aside className="entry-story">
          <p className="eyebrow">{t("auth.eyebrow")}</p>
          <h2>
            {t("auth.story1")}
            <br />
            <em>{t("auth.story2")}</em>
          </h2>
          <p>{t("auth.storyCopy")}</p>
          <Image
            className="entry-drawing"
            src="/assets/bird.webp"
            unoptimized
            width={1254}
            height={1254}
            alt=""
          />
          <div className="entry-story-footer">
            <span>{t("auth.footnote")}</span>
            <span>{t("auth.storyFoot")}</span>
          </div>
        </aside>
        <section className="entry-form-column">
          <div className="entry-form">
            <p className="eyebrow mb-4">{t("auth.formEyebrow")}</p>
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}
