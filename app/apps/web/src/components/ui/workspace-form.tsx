"use client";

import { useId, type ReactNode } from "react";
import { FormProvider, useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
import { Textarea } from "@/components/ui/textarea";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

export function WorkspaceForm({
  schema,
  children,
  onValid,
  pending = false,
  disabled = false,
  submitLabel,
  values,
}: {
  schema: z.ZodType<Record<string, unknown>, Record<string, unknown>>;
  children: ReactNode;
  onValid: (value: Record<string, unknown>) => void;
  pending?: boolean;
  disabled?: boolean;
  submitLabel?: string;
  values?: Record<string, unknown>;
}) {
  const t = useTranslations("quotes");
  const form = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema),
    defaultValues: values,
  });
  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.stopPropagation();
          void form.handleSubmit(onValid)(event);
        }}
        className="space-y-5"
      >
        {children}
        <Button type="submit" disabled={pending || disabled}>
          {pending ? t("saving") : submitLabel || t("save")}
        </Button>
      </form>
    </FormProvider>
  );
}

export function WorkspaceField({
  label,
  name,
  value = "",
  type = "text",
  disabled = false,
  required = false,
  readOnly = false,
  placeholder,
  highlightMissing = false,
}: {
  label: string;
  name: string;
  value?: string | number | null;
  type?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  highlightMissing?: boolean;
}) {
  const id = useId();
  const t = useTranslations("quotes");
  const {
    field: {
      name: inputName,
      ref: inputRef,
      value: inputValue,
      onChange: changeValue,
      onBlur: blurValue,
    },
    fieldState,
  } = useController({
    name,
    defaultValue: value,
    disabled,
  });
  const invalid =
    Boolean(fieldState.error) ||
    (highlightMissing &&
      (inputValue == null || String(inputValue).trim() === ""));
  const common = {
    id,
    name: inputName,
    ref: inputRef,
    value: String(inputValue ?? ""),
    disabled,
    "aria-invalid": invalid,
    readOnly,
    placeholder,
    "aria-required": required,
    "aria-describedby": fieldState.error ? `${id}-error` : undefined,
    onBlur: blurValue,
  };
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>
        {required ? <Required text={label} /> : label}
      </FieldLabel>
      {type === "textarea" ? (
        <Textarea {...common} onChange={changeValue} />
      ) : (
        <Input
          {...common}
          type={type}
          step={type === "number" ? "any" : undefined}
          onChange={(event) =>
            changeValue(
              type === "number"
                ? event.target.value === ""
                  ? null
                  : Number(event.target.value)
                : event.target.value,
            )
          }
        />
      )}
      {fieldState.error && (
        <FieldError id={`${id}-error`}>{t("invalid")}</FieldError>
      )}
    </Field>
  );
}

export function WorkspaceSelect({
  label,
  name,
  value = "",
  children,
  disabled = false,
  nullable = false,
  required = false,
}: {
  label: string;
  name: string;
  value?: string | null;
  children: ReactNode;
  disabled?: boolean;
  nullable?: boolean;
  required?: boolean;
}) {
  const id = useId();
  const t = useTranslations("quotes");
  const {
    field: {
      name: inputName,
      ref: inputRef,
      value: inputValue,
      onChange: changeValue,
      onBlur: blurValue,
    },
    fieldState,
  } = useController({
    name,
    defaultValue: nullable && !value ? null : value,
    disabled,
  });
  return (
    <Field data-invalid={Boolean(fieldState.error)}>
      <FieldLabel htmlFor={id}>
        {required ? <Required text={label} /> : label}
      </FieldLabel>
      <NativeSelect
        className="w-full"
        id={id}
        name={inputName}
        ref={inputRef}
        value={String(inputValue ?? "")}
        disabled={disabled}
        onBlur={blurValue}
        aria-invalid={Boolean(fieldState.error)}
        aria-required={required}
        aria-describedby={fieldState.error ? `${id}-error` : undefined}
        onChange={(event) =>
          changeValue(
            nullable && !event.target.value ? null : event.target.value,
          )
        }
      >
        {children}
      </NativeSelect>
      {fieldState.error && (
        <FieldError id={`${id}-error`}>{t("invalid")}</FieldError>
      )}
    </Field>
  );
}

export { NativeSelectOption as WorkspaceOption };
