"use client";
import { useT } from "@/i18n/use-t";
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api-client";
export function Transfer({ to, target }: { to: string; target: string }) {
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
        <a href={"/auth/sign-in?reauth=1&course=" + encodeURIComponent(to)}>
          {t("courses.reauthenticate")}{" "}
        </a>
      ) : (
        <p role="status">{t("courses.redirecting")}</p>
      )}
    </form>
  );
}
