"use client";
import { EntryShell } from "@/features/auth/client/components/entry-shell";
import { useT } from "@/i18n/use-t";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <EntryShell>
      <h1>{t("authFlow.errorTitle")}</h1>
      <p className="entry-intro" role="alert">
        {t("authFlow.errorIntro")}
      </p>
      <button className="entry-primary" onClick={reset}>
        {t("app.common.actions.retry")}
      </button>
    </EntryShell>
  );
}
