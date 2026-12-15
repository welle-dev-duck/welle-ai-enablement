"use client";
import { useId, type ComponentProps } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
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
  error,
  ...props
}: Omit<
  ComponentProps<typeof InputOTP>,
  "maxLength" | "render" | "children"
> & { label: string; error?: string }) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id} className="entry-code-label">
        <Required text={label} />
      </FieldLabel>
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
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        pasteTransformer={(value) => value.replace(/\D/g, "")}
      >
        <InputOTPGroup>
          {Array.from({ length: OtpPolicy.LENGTH }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={Boolean(error)}
              className="h-12 w-10 text-lg"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
