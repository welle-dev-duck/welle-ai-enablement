"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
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
  learner = false,
  reauthenticate = "/auth/sign-in?reauth=1&callback=/app/settings/account",
}: {
  email: string;
  learner?: boolean;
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

  const Title = learner ? "h1" : "h2";
  const current = step === EmailChangeStep.CURRENT;
  const invalid = emailForm.formState.errors.email;
  function cancel() {
    emailForm.reset();
    codeForm.reset();
    setStep(EmailChangeStep.EMAIL);
    setError("");
    setSaved(false);
  }
  return (
    <div
      className={
        learner ? "entry-account" : "entry-panel entry-workspace entry-account"
      }
    >
      {saved ? (
        <div role="status">
          <Title>{t("saved")}</Title>
          <p className="entry-intro">{t("emailChanged")}</p>
          <Link
            className="entry-primary"
            href={learner ? "/profile" : "/app/settings/profile"}
          >
            {t("profileBack")}
            <ArrowRight />
          </Link>
          <button
            className="entry-link"
            type="button"
            onClick={() => setSaved(false)}
          >
            {t("changeEmail")}
          </button>
        </div>
      ) : step === EmailChangeStep.EMAIL ? (
        <>
          <Title>{t("newEmail")}</Title>
          <p className="entry-intro">{t("emailChangeHint")}</p>
          <form
            noValidate
            onSubmit={emailForm.handleSubmit(async () => {
              if (currentCountdown.remaining > 0) {
                setError("");
                setStep(EmailChangeStep.CURRENT);
              } else await sendCurrent();
            })}
          >
            <div className="entry-fields">
              <div>
                <p className="entry-label">{t("currentAddress")}</p>
                <p>{email}</p>
              </div>
              <Field>
                <FieldLabel htmlFor="account-email">
                  <Required text={t("newEmail")} />
                </FieldLabel>
                <Input
                  {...emailForm.register("email")}
                  id="account-email"
                  disabled={!emailForm.formState.isReady || pending}
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(invalid)}
                  aria-describedby={
                    invalid || error ? "account-feedback" : undefined
                  }
                />
                {(invalid || error) && (
                  <FieldError id="account-feedback">
                    {invalid ? t("invalidEmail") : error}
                  </FieldError>
                )}
              </Field>
            </div>
            <button
              type="submit"
              className="entry-primary"
              disabled={pending || nextEmail === email.toLowerCase()}
            >
              {t("changeStart")}
              <ArrowRight />
            </button>
            {hasUnsaved && (
              <button
                type="button"
                className="entry-link"
                disabled={pending}
                onClick={cancel}
              >
                {t("cancel")}
              </button>
            )}
          </form>
        </>
      ) : (
        <>
          <Title>{t(current ? "currentAddress" : "nextAddress")}</Title>
          <p className="entry-intro" role="status">
            {t(current ? "currentEmailHint" : "newEmailHint")}
            <br />
            <strong>{current ? email : nextEmail}</strong>
          </p>
          <form key={step} noValidate onSubmit={codeForm.handleSubmit(verify)}>
            <Controller
              control={codeForm.control}
              name="otp"
              render={({ field, fieldState }) => (
                <EmailOtpField
                  {...field}
                  label={t(current ? "currentEmailCode" : "newEmailCode")}
                  error={
                    fieldState.invalid ? t("invalidCode") : error || undefined
                  }
                  disabled={pending}
                  onChange={(v) => {
                    setError("");
                    field.onChange(v);
                  }}
                />
              )}
            />
            <button className="entry-primary" type="submit" disabled={pending}>
              {t("verify")}
              <ArrowRight />
            </button>
          </form>
          <button
            className="entry-link"
            type="button"
            disabled={pending || countdown.remaining > 0}
            onClick={() => void sendCurrent()}
          >
            {countdown.remaining > 0
              ? t("resendIn", { seconds: countdown.remaining })
              : t(current ? "resend" : "restartVerification")}
          </button>
          <button
            type="button"
            className="entry-link"
            disabled={pending}
            onClick={cancel}
          >
            {t("cancel")}
          </button>
        </>
      )}
    </div>
  );
}
