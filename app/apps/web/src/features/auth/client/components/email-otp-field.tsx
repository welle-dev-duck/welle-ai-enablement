"use client";
import { useId, type ComponentProps } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Required } from "@/components/ui/required";
import { OtpPolicy } from "../../shared/auth-flow.types";

export function EmailOtpField({
  label,
  incomplete,
  error,
  ...props
}: Omit<
  ComponentProps<typeof InputOTP>,
  "maxLength" | "render" | "children"
> & { label: string; incomplete: boolean; error?: string }) {
  const id = useId();
  const t = useTranslations("authFlow");
  const invalid = incomplete || Boolean(error);
  return (
    <Field>
      <div className="entry-code-label">
        <FieldLabel htmlFor={id}>
          <Required text={label} />
        </FieldLabel>
        <Popover>
          <PopoverTrigger
            type="button"
            className="entry-code-help"
            aria-label={t("codeHelp")}
            openOnHover
          >
            <Info size={17} aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            aria-label={t("codeHelp")}
            className="w-fit max-w-[90vw] rounded-xl bg-[#101522] px-4 py-2 text-sm text-white"
          >
            {t("invalidCode")}
          </PopoverContent>
        </Popover>
      </div>
      <InputOTP
        {...props}
        id={id}
        maxLength={OtpPolicy.LENGTH}
        pattern={REGEXP_ONLY_DIGITS}
        autoComplete="one-time-code"
        pushPasswordManagerStrategy="none"
        inputMode="numeric"
        required
        autoFocus
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        pasteTransformer={(value) => value.replace(/\D/g, "")}
      >
        <InputOTPGroup>
          {Array.from({ length: OtpPolicy.LENGTH }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={invalid}
              className="h-12 w-10 text-lg"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {incomplete ? (
        <span hidden id={`${id}-error`}>
          {t("invalidCode")}
        </span>
      ) : (
        error && <FieldError id={`${id}-error`}>{error}</FieldError>
      )}
    </Field>
  );
}
