"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { authClient } from "@/features/auth/client/auth-client";
import { setLocaleCookie } from "@/i18n/locale.actions";
import { locales, resolveLocale } from "@/i18n/locale.types";
import { useT } from "@/i18n/use-t";

const subscribe = () => () => {};

export function LanguageSwitch() {
  return locales.length > 1 ? <LocalePicker /> : null;
}
function LocalePicker() {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const interactive = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [pending, setPending] = useState(false);
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span className="sr-only">{t("app.common.interface.language")}</span>
      <select
        value={locale}
        disabled={!interactive || sessionPending || pending}
        aria-label={t("app.common.interface.language")}
        className="rounded-md border bg-background px-2 py-1.5 text-foreground"
        onChange={async (event) => {
          const next = resolveLocale(event.target.value);
          setPending(true);
          try {
            if (session) {
              const { error } = await authClient.updateUser({
                preferredLocale: next,
              });
              if (error) throw new Error(error.message);
            }
            await setLocaleCookie(next);
            router.refresh();
          } catch {
            toast.error(t("app.common.interface.couldNotChangeLanguage"));
          } finally {
            setPending(false);
          }
        }}
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {new Intl.DisplayNames([code], { type: "language" }).of(code)}
          </option>
        ))}
      </select>
    </label>
  );
}
