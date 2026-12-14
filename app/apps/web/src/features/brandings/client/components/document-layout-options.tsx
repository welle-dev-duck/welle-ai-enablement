"use client";

import type { CSSProperties } from "react";
import { useId } from "react";
import { useTranslations } from "next-intl";
import { BrandingResponseDtoSchema } from "@/generated/api.schemas";
import type { BrandingSettings } from "../../shared/branding.types";
import "./document-layout-options.css";

const layouts = BrandingResponseDtoSchema.shape.document_layout.options.map(
  (option) => option.value,
);

export function DocumentLayoutOptions({
  settings,
  onChange,
}: {
  settings: BrandingSettings;
  onChange: (choice: BrandingSettings["documentLayout"]) => void;
}) {
  const t = useTranslations("documentLayout");
  const id = useId();
  const colors = {
    "--paper-primary": settings.primaryColor,
    "--paper-accent": settings.accentColor,
  } as CSSProperties;

  return (
    <fieldset className="space-y-3 border-b pb-6">
      <legend className="font-medium">{t("title")}</legend>
      <p className="text-xs text-muted-foreground">{t("description")}</p>
      <div className="grid grid-cols-2 gap-3" style={colors}>
        {layouts.map((layout) => (
          <label key={layout} className="relative min-w-0">
            <input
              type="radio"
              name={id}
              value={layout}
              checked={settings.documentLayout === layout}
              onChange={() => onChange(layout)}
              className="peer sr-only"
              aria-labelledby={`${id}-${layout}-name`}
              aria-describedby={`${id}-${layout}-description`}
            />
            <span className="flex h-full cursor-pointer flex-col gap-2 rounded-lg border p-3 transition-colors hover:border-foreground/50 peer-checked:border-primary peer-checked:bg-secondary/45 peer-checked:ring-1 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:cursor-default">
              <span
                className="branding-layout-thumbnail"
                data-layout={layout}
                aria-hidden
              >
                <span className="branding-layout-thumbnail__paper">
                  <span className="branding-layout-thumbnail__heading" />
                  <span className="branding-layout-thumbnail__lines" />
                  <span className="branding-layout-thumbnail__total" />
                </span>
              </span>
              <span
                id={`${id}-${layout}-name`}
                className="text-sm font-semibold"
              >
                {t(`${layout}.name`)}
              </span>
              <span
                id={`${id}-${layout}-description`}
                className="text-xs text-muted-foreground"
              >
                {t(`${layout}.description`)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
