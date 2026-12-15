"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "../auth-client";
import { AuthCodeSchema, AuthEmailSchema } from "../../shared/auth.schemas";
import {
  AuthStep,
  AuthProvider,
  OtpPurpose,
} from "../../shared/auth-flow.types";
import { useOtpCountdown } from "../use-otp-countdown";
import { EmailOtpField } from "./email-otp-field";

export function SignInForm({
  redirectTo = "/app",
  invitationId,
  providerInterrupted = false,
}: {
  redirectTo?: string;
  invitationId?: string;
  providerInterrupted?: boolean;
}) {
  const t = useTranslations("authFlow");
  const router = useRouter();
  const [step, setStep] = useState<AuthStep>(AuthStep.EMAIL);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(
    providerInterrupted ? t("providerInterrupted") : "",
  );
  const emailForm = useForm({
    resolver: zodResolver(AuthEmailSchema),
    defaultValues: { email: "" },
  });
  const codeForm = useForm({
    resolver: zodResolver(AuthCodeSchema),
    defaultValues: { otp: "" },
  });
  const email = useWatch({ control: emailForm.control, name: "email" })
    .trim()
    .toLowerCase();
  const countdown = useOtpCountdown(email, OtpPurpose.SIGN_IN);

  async function sendCode() {
    setPending(true);
    setError("");
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: OtpPurpose.SIGN_IN,
      });
      if (result.error) {
        setError(t("sendError"));
        return;
      }
      countdown.restart();
      codeForm.reset();
      setStep(AuthStep.CODE);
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
      const result = await authClient.signIn.emailOtp({ email, otp });
      if (result.error) {
        setError(t("verifyError"));
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError(t("verifyError"));
    } finally {
      setPending(false);
    }
  }

  async function social(provider: AuthProvider) {
    setPending(true);
    setError("");
    try {
      const retry = new URL("/auth/sign-in", window.location.origin);
      const params = new URLSearchParams(window.location.search);
      for (const key of ["course", "invitation", "callback", "reauth"]) {
        const value = params.get(key);
        if (value) retry.searchParams.set(key, value);
      }
      const result = await authClient.signIn.social({
        errorCallbackURL: retry.href,
        provider,
        callbackURL: new URL(redirectTo, window.location.origin).href,
      });
      if (result.error) setError(t("providerUnavailable"));
    } catch {
      setError(t("providerUnavailable"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle role="heading" aria-level={1}>
            {t(step === AuthStep.EMAIL ? "title" : "codeTitle")}
          </CardTitle>
          <CardDescription>
            {step === AuthStep.EMAIL
              ? t("intro")
              : t("codeDescription", { email })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            {invitationId && (
              <p className="workshop-notice text-xs">{t("invitationHint")}</p>
            )}
            {error && <ErrorToast message={error} />}
            {step === AuthStep.EMAIL ? (
              <>
                <div className="entry-providers">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={pending}
                    onClick={() => void social(AuthProvider.APPLE)}
                  >
                    <AppleIcon data-icon="inline-start" />
                    {t("continueApple")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={pending}
                    onClick={() => void social(AuthProvider.GOOGLE)}
                  >
                    <GoogleIcon data-icon="inline-start" />
                    {t("continueGoogle")}
                  </Button>
                </div>
                <FieldSeparator className="my-3">{t("or")}</FieldSeparator>
                <form
                  noValidate
                  className="space-y-5"
                  onSubmit={emailForm.handleSubmit(async () => {
                    if (countdown.remaining > 0) {
                      setError("");
                      setStep(AuthStep.CODE);
                    } else await sendCode();
                  })}
                >
                  <Field>
                    <FieldLabel htmlFor="email">
                      <Required text={t("email")} />
                    </FieldLabel>
                    <Input
                      {...emailForm.register("email")}
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="name@example.com"
                      aria-invalid={Boolean(emailForm.formState.errors.email)}
                      disabled={!emailForm.formState.isReady || pending}
                    />
                    {emailForm.formState.errors.email && (
                      <FieldError>{t("invalidEmail")}</FieldError>
                    )}
                  </Field>
                  <Button type="submit" className="w-full" disabled={pending}>
                    {pending && <Spinner />}
                    {t("continueEmail")}
                  </Button>
                </form>
              </>
            ) : (
              <>
                <form
                  noValidate
                  className="space-y-5"
                  onSubmit={codeForm.handleSubmit(verify)}
                >
                  <Controller
                    control={codeForm.control}
                    name="otp"
                    render={({ field, fieldState }) => (
                      <EmailOtpField
                        {...field}
                        label={t("code")}
                        error={
                          fieldState.invalid ? t("invalidCode") : undefined
                        }
                        disabled={pending}
                      />
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={pending}>
                    {pending && <Spinner />}
                    {t("verify")}
                  </Button>
                </form>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={pending || countdown.remaining > 0}
                  onClick={() => void sendCode()}
                >
                  {countdown.remaining > 0
                    ? t("resendIn", { seconds: countdown.remaining })
                    : t("resend")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => {
                    setStep(AuthStep.EMAIL);
                    codeForm.reset();
                    setError("");
                  }}
                >
                  {t("changeEmail")}
                </Button>
              </>
            )}
          </FieldGroup>
        </CardContent>
      </Card>
      <p className="text-center text-xs text-balance text-muted-foreground">
        {t("terms")}
      </p>
    </div>
  );
}

function AppleIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      <path
        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
        fill="currentColor"
      />
    </svg>
  );
}

function GoogleIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      <path
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
        fill="currentColor"
      />
    </svg>
  );
}
