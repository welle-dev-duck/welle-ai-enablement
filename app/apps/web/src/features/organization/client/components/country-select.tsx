"use client";
import { useLocale, useTranslations } from "next-intl";
import countries from "i18n-iso-countries";
import hungarian from "i18n-iso-countries/langs/hu.json";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Required } from "@/components/ui/required";
import { DefaultOrganizationCountry } from "../../shared/country.types";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

countries.registerLocale(hungarian);

export function CountrySelect({
  value,
  onChange,
  disabled = false,
  id = "organization-country",
  error,
  label,
  showDescription = true,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  error?: string;
  label?: string;
  showDescription?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("workshop");
  const options = Object.entries(
    countries.getNames(locale, { select: "official" }),
  ).sort((a, b) => a[1].localeCompare(b[1], locale));
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        <Required text={label || t("organization.country")} />
      </FieldLabel>
      <NativeSelect
        id={id}
        name="country"
        value={value || DefaultOrganizationCountry}
        onChange={(event) => onChange(event.target.value)}
        required
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <NativeSelectOption value="" disabled>
          {t("organization.chooseCountry")}
        </NativeSelectOption>
        {options.map(([code, name]) => (
          <NativeSelectOption key={code} value={code}>
            {name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {showDescription && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("organization.countryHint")}
        </p>
      )}
    </Field>
  );
}
