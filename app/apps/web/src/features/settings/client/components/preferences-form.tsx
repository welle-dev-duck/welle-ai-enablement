"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Required } from "@/components/ui/required";
import { SettingsSection } from "./settings-section";
import { SettingsSaveBar } from "./settings-save-bar";
import { authClient } from "@/features/auth/client/auth-client";
import { useTheme } from "@/features/theme/client/theme";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { setLocaleCookie } from "@/i18n/locale.actions";
import { PreferencesInputSchema } from "../../shared/settings.schemas";
const subscribe = () => () => {};
export function PreferencesForm() {
  const locale = useLocale();
  const { choice } = useTheme();
  return (
    <PreferencesEditor
      key={`${locale}:${choice}`}
      initial={PreferencesInputSchema.parse({
        language: locale,
        appearance: choice,
      })}
    />
  );
}
function PreferencesEditor({
  initial,
}: {
  initial: z.infer<typeof PreferencesInputSchema>;
}) {
  const copy = useTranslations("prototype");
  const t = useTranslations("quotes");
  const router = useRouter();
  const { setTheme } = useTheme();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const interactive = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { register } = useNavigationBoundary();
  const [draft, setDraft] = useState(initial);
  const count =
    Number(draft.language !== initial.language) +
    Number(draft.appearance !== initial.appearance);
  const mutation = useMutation({
    mutationFn: async () => {
      const next = PreferencesInputSchema.parse(draft);
      if (!session) throw new Error("Sign in required");
      if (next.language !== initial.language) {
        const { error } = await authClient.updateUser({
          preferredLocale: next.language,
        });
        if (error) throw new Error(error.message);
        await setLocaleCookie(next.language);
      }
      setTheme(next.appearance);
      router.refresh();
    },

    retry: false,
  });
  const { mutateAsync } = mutation;
  const save = useCallback(async () => {
    try {
      await mutateAsync();
      return true;
    } catch {
      return false;
    }
  }, [mutateAsync]);
  const discard = useCallback(() => setDraft(initial), [initial]);
  useEffect(
    () =>
      register({ hasUnsaved: count > 0, save, discard, recoverable: false }),
    [register, count, save, discard],
  );
  return (
    <div className="workspace-settings-content">
      {mutation.error && <ErrorToast message={t("mutationError")} />}
      <SettingsSection
        title={copy("language")}
        description={copy("interfaceLanguageHint")}
      >
        <div className="space-y-3">
          <Label htmlFor="preference-language">
            <Required text={copy("language")} />
          </Label>
          <NativeSelect
            className="w-full"
            id="preference-language"
            value={draft.language}
            required
            disabled={!interactive || sessionPending || mutation.isPending}
            onChange={() => setDraft((current) => ({
                ...current,
                language: "hu",
              }))
            }
          >
            <NativeSelectOption value="hu">Magyar</NativeSelectOption>
          </NativeSelect>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {copy("separateDocumentLanguage")}
          </p>
        </div>
      </SettingsSection>
      <SettingsSection
        title={copy("appearance")}
        description={copy("appearanceHint")}
      >
        <div className="space-y-3">
          <Label htmlFor="theme">
            <Required text={copy("theme")} />
          </Label>
          <Select
            value={draft.appearance}
            disabled={mutation.isPending}
            onValueChange={(value) => {
              if (value === "light" || value === "dark" || value === "system")
                setDraft((current) => ({ ...current, appearance: value }));
            }}
          >
            <SelectTrigger id="theme" className="w-full" aria-required="true">
              <SelectValue>{copy(draft.appearance)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(["system", "light", "dark"] as const).map((value) => (
                <SelectItem key={value} value={value}>
                  {copy(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>
      <SettingsSaveBar
        count={count}
        pending={mutation.isPending || sessionPending}
        onDiscard={discard}
        onSave={() => void save()}
      />
    </div>
  );
}
