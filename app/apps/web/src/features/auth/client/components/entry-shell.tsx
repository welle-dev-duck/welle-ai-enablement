"use client";
import { createContext, useContext } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/language-switch";

const EntryHome = createContext<string>("/");
export function EntryHomeProvider({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  return <EntryHome.Provider value={url}>{children}</EntryHome.Provider>;
}
export function EntryHeader({ children }: { children?: React.ReactNode }) {
  const home = useContext(EntryHome);
  const t = useTranslations("courses");
  return (
    <header className="wrap entry-header">
      <a className="brand" href={home} aria-label={t("homeLogo")}>
        <Image src="/assets/welle.svg" alt="" width={52} height={46} />
        Welle
      </a>
      {children ?? <LanguageSwitch />}
    </header>
  );
}
export function EntryShell({
  children,
  header,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
}) {
  const t = useTranslations("workshop.auth");
  return (
    <div className="entry-shell">
      <EntryHeader>{header}</EntryHeader>
      <main className="wrap entry-body">
        <aside className="entry-story" aria-hidden="true">
          <p className="entry-tag">{t("eyebrow")}</p>
          <p className="entry-slogan">
            {t("story1")}
            <em>{t("story2")}</em>
          </p>
          <div className="entry-art">
            <svg
              viewBox="0 0 550 280"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                d="M25 210 C89 224 125 218 143 185 C177 123 67 106 88 164 C112 223 236 214 270 109 Q282 68 309 63"
                strokeDasharray="6 7"
              />
              <circle cx="25" cy="210" r="5" fill="#254df1" stroke="none" />
            </svg>
            <Image
              src="/assets/bird.webp"
              loading="eager"
              width={1254}
              height={1254}
              unoptimized
              alt=""
            />
          </div>
        </aside>
        <section className="entry-panel">{children}</section>
      </main>
    </div>
  );
}
