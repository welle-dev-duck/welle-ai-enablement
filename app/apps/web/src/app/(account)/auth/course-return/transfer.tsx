"use client";
import { ArrowRight } from "lucide-react";
import { useT } from "@/i18n/use-t";
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api-client";
export function Transfer({
  to,
  target,
  joined,
}: {
  to: string;
  target: string;
  joined: boolean;
}) {
  const t = useT();

  const form = useRef<HTMLFormElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    apiRequest<{ token: string }>("/api/auth/one-time-token/generate", {
      cache: "no-store",
    })
      .then(({ token }) => {
        if (!active || !form.current) return;
        const input = form.current.elements.namedItem(
          "token",
        ) as HTMLInputElement;
        input.value = token;
        form.current.submit();
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <form ref={form} method="post" action={target}>
      <input type="hidden" name="token" />
      <input type="hidden" name="to" value={to} />
      {failed ? (
        <>
          <h1>{t("authFlow.transferFailed")}</h1>
          <p role="alert" className="entry-intro">
            {t("authFlow.retryTransfer")}
          </p>
          <a
            className="entry-primary"
            href={"/auth/sign-in?reauth=1&course=" + encodeURIComponent(to)}
          >
            {t("authFlow.retryLogin")}
            <ArrowRight />
          </a>
        </>
      ) : (
        <div role="status">
          <h1>{t(joined ? "authFlow.joined" : "authFlow.success")}</h1>
          <p className="entry-intro">
            {t(joined ? "authFlow.joinHint" : "authFlow.transferring")}
          </p>
          <div className="entry-loading" />
        </div>
      )}
    </form>
  );
}
