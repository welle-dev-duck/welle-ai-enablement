"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { useEffect, useState } from "react";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
import { SettingsSection } from "./settings-section";
import { authClient } from "@/features/auth/client/auth-client";
import { EmailOtpField } from "@/features/auth/client/components/email-otp-field";
import { useOtpCountdown } from "@/features/auth/client/use-otp-countdown";
import {
  AuthCodeSchema,
  AuthEmailSchema,
} from "@/features/auth/shared/auth.schemas";
import {
  EmailChangeStep,
  OtpPurpose,
} from "@/features/auth/shared/auth-flow.types";

export function AccountForm({
  email,
  reauthenticate = "/auth/sign-in?reauth=1&callback=/app/settings/account",
}: {
  email: string;
  reauthenticate?: string;
}) {
  const t = useTranslations("authFlow");
  const router = useRouter();
  const [step, setStep] = useState<EmailChangeStep>(EmailChangeStep.EMAIL);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const emailForm = useForm({
    resolver: zodResolver(AuthEmailSchema),
    defaultValues: { email },
  });
  const codeForm = useForm({
    resolver: zodResolver(AuthCodeSchema),
    defaultValues: { otp: "" },
  });
  const nextEmail = useWatch({ control: emailForm.control, name: "email" })
    .trim()
    .toLowerCase();
  const { register } = useNavigationBoundary();
  const hasUnsaved =
    emailForm.formState.isDirty || step !== EmailChangeStep.EMAIL;
  useEffect(
    () =>
      register({
        hasUnsaved,
        recoverable: false,
        discard: () => {
          emailForm.reset();
          codeForm.reset();
          setStep(EmailChangeStep.EMAIL);
          setError("");
        },
      }),
    [register, hasUnsaved, emailForm, codeForm],
  );
  const currentCountdown = useOtpCountdown(email, OtpPurpose.VERIFY_EMAIL);
  const nextCountdown = useOtpCountdown(nextEmail, OtpPurpose.CHANGE_EMAIL);
  const countdown =
    step === EmailChangeStep.NEW ? nextCountdown : currentCountdown;

  async function sendCurrent() {
    setPending(true);
    setError("");
    setSaved(false);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: OtpPurpose.VERIFY_EMAIL,
      });
      if (result.error) {
        setError(t("sendError"));
        return;
      }
      currentCountdown.restart();
      codeForm.reset();
      setStep(EmailChangeStep.CURRENT);
    } catch {
      setError(t("sendError"));
    } finally {
      setPending(false);
    }
  }

  async function verify({ otp }: { otp: string }) {
    setPending(true);
    setError("");
    try {
      const current = step === EmailChangeStep.CURRENT;
      const result = current
        ? await authClient.emailOtp.requestEmailChange({
            newEmail: nextEmail,
            otp,
          })
        : await authClient.emailOtp.changeEmail({ newEmail: nextEmail, otp });
      if (result.error?.code === "SESSION_NOT_FRESH") {
        window.location.assign(reauthenticate);
        return;
      }
      if (result.error) {
        setError(t("verifyError"));
        return;
      }
      codeForm.reset();
      if (current) {
        nextCountdown.restart();
        setStep(EmailChangeStep.NEW);
      } else {
        emailForm.reset({ email: nextEmail });
        setSaved(true);
        setStep(EmailChangeStep.EMAIL);
        authClient.$store.notify("$sessionSignal");
        router.refresh();
      }
    } catch {
      setError(t("verifyError"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="workspace-settings-content">
      <SettingsSection title={t("email")} description={t("accountIntro")}>
        <div className="space-y-5">
          {error && <ErrorToast message={error} />}
          {saved && <p role="status">{t("emailChanged")}</p>}
          {step === EmailChangeStep.EMAIL ? (
            <form
              className="space-y-5"
              noValidate
              onSubmit={emailForm.handleSubmit(async () => {
                if (currentCountdown.remaining > 0)
                  setStep(EmailChangeStep.CURRENT);
                else await sendCurrent();
              })}
            >
              <Field>
                <FieldLabel htmlFor="account-email">
                  <Required text={t("email")} />
                </FieldLabel>
                <Input
                  {...emailForm.register("email")}
                  id="account-email"
                  disabled={!emailForm.formState.isReady || pending}
                  placeholder="name@example.com"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(emailForm.formState.errors.email)}
                />
                {emailForm.formState.errors.email && (
                  <FieldError>{t("invalidEmail")}</FieldError>
                )}
              </Field>
              <p className="text-xs text-muted-foreground">
                {t("emailChangeHint")}
              </p>
              <Button
                type="submit"
                variant="outline"
                className="w-full"
                disabled={pending || nextEmail === email.toLowerCase()}
              >
                {t("changeEmail")}
              </Button>
            </form>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {t(
                  step === EmailChangeStep.CURRENT
                    ? "currentEmailHint"
                    : "newEmailHint",
                  {
                    email: step === EmailChangeStep.CURRENT ? email : nextEmail,
                  },
                )}
              </p>
              <form
                className="space-y-5"
                noValidate
                onSubmit={codeForm.handleSubmit(verify)}
              >
                <Controller
                  control={codeForm.control}
                  name="otp"
                  render={({ field, fieldState }) => (
                    <EmailOtpField
                      {...field}
                      label={t(
                        step === EmailChangeStep.CURRENT
                          ? "currentEmailCode"
                          : "newEmailCode",
                      )}
                      error={fieldState.invalid ? t("invalidCode") : undefined}
                      disabled={pending}
                    />
                  )}
                />
                <Button type="submit" disabled={pending}>
                  {t("verify")}
                </Button>
              </form>
              <Button
                type="button"
                variant="outline"
                disabled={pending || countdown.remaining > 0}
                onClick={() => void sendCurrent()}
              >
                {countdown.remaining > 0
                  ? t("resendIn", { seconds: countdown.remaining })
                  : t(
                      step === EmailChangeStep.NEW
                        ? "restartVerification"
                        : "resend",
                    )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => {
                  setStep(EmailChangeStep.EMAIL);
                  codeForm.reset();
                  setError("");
                }}
              >
                {t("cancel")}
              </Button>
            </>
          )}
        </div>
      </SettingsSection>
    </div>
  );
}
