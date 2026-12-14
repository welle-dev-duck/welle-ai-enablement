"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export function SettingsSaveBar({
  count,
  pending,
  onDiscard,
  onSave,
  label,
}: {
  count: number;
  pending: boolean;
  onDiscard: () => void;
  onSave?: () => void;
  label?: string;
}) {
  const t = useTranslations("prototype");
  if (!count) return null;
  return (
    <div
      className="workspace-settings-savebar"
      role="region"
      aria-label={t("unsavedSettings")}
    >
      <strong>{t("changes", { count })}</strong>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={onDiscard}
      >
        {t("discard")}
      </Button>
      <Button
        type={onSave ? "button" : "submit"}
        disabled={pending}
        onClick={onSave}
      >
        {pending ? t("saving") : label || t("save")}
      </Button>
    </div>
  );
}
