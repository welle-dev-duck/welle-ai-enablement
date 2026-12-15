"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { entryQuery } from "../../shared/entry-query";
export function LegalReturn() {
  const search = useSearchParams(),
    t = useTranslations("authFlow");
  if (search.get("from") !== "sign-in") return null;
  const query = entryQuery(search).toString();
  return (
    <Link
      className="entry-back"
      href={"/auth/sign-in" + (query ? "?" + query : "")}
    >
      {t("backToLogin")}
    </Link>
  );
}
