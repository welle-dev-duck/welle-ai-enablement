"use client";
import { Button } from "@/components/ui/button";
import { ErrorToast } from "@/components/ui/error-toast";
import { useT } from "@/i18n/use-t";
import { appName } from "@/lib/app-identity";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <main className="mx-auto flex min-h-[60dvh] w-full max-w-xl flex-col justify-center gap-5 px-6 py-12">
      <ErrorToast message={t("app.common.interface.couldNotLoadPage")} />
      <p className="eyebrow">{appName}</p>
      <h1 className="font-heading text-2xl font-semibold">
        {t("app.common.interface.couldNotLoadPage")}
      </h1>
      <p className="text-sm text-muted-foreground">
        {t("app.common.interface.serviceMayTemporarilyUnavailable")}
      </p>
      <Button className="self-start" onClick={reset}>
        {t("app.common.actions.retry")}
      </Button>
    </main>
  );
}
