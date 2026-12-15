"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import Link from "next/link";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useTranslations } from "next-intl";
import { useT } from "@/i18n/use-t";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { ProfileInputSchema } from "../../shared/settings.schemas";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
import { SettingsSaveBar } from "./settings-save-bar";
import { SettingsSection } from "@/features/settings/client/components/settings-section";
import { authClient } from "@/features/auth/client/auth-client";

export function ProfileForm({
  firstName,
  lastName,
  learner = false,
}: {
  learner?: boolean;
  firstName: string;
  lastName: string;
}) {
  const t = useT();
  const copy = useTranslations("prototype");
  const router = useRouter();
  const { register } = useNavigationBoundary();
  const { data: session } = authClient.useSession();
  const { data: organization } = authClient.useActiveOrganization();
  const [givenName, setGivenName] = useState(firstName);
  const [familyName, setFamilyName] = useState(lastName);
  const [savedName, setSavedName] = useState({ firstName, lastName });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: async (input: z.infer<typeof ProfileInputSchema>) => {
      const result = await authClient.updateUser({
        name: `${input.firstName} ${input.lastName}`,
      });
      if (result.error)
        throw new Error(
          result.error.message ||
            "app.features.settings.profile-form.couldNotSaveProfile",
        );
      return input;
    },
    onSuccess: (input) => {
      setSavedName(input);
      setGivenName(input.firstName);
      setFamilyName(input.lastName);
      setSaved(true);
      router.refresh();
    },
    onError: (error) => setError(error.message),
    retry: false,
  });
  const pending = mutation.isPending;
  const { mutateAsync } = mutation;

  const save = useCallback(async () => {
    setError(null);
    setSaved(false);
    const parsed = ProfileInputSchema.safeParse({
      firstName: givenName,
      lastName: familyName,
    });
    if (!parsed.success) {
      setFieldErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [
            String(issue.path[0]),
            t("app.features.settings.profile-form.invalidName"),
          ]),
        ),
      );
      return false;
    }
    setFieldErrors({});
    try {
      await mutateAsync(parsed.data);
      return true;
    } catch {
      return false;
    }
  }, [givenName, familyName, mutateAsync, t]);
  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  const unchanged =
    givenName.trim() === savedName.firstName &&
    familyName.trim() === savedName.lastName;

  const discard = useCallback(() => {
    setGivenName(savedName.firstName);
    setFamilyName(savedName.lastName);
    setFieldErrors({});
    setError(null);
    setSaved(false);
  }, [savedName]);
  useEffect(
    () =>
      register({ hasUnsaved: !unchanged, save, discard, recoverable: false }),
    [register, unchanged, save, discard],
  );

  return (
    <form noValidate onSubmit={onSubmit} className="workspace-settings-content">
      {error ? <ErrorToast message={t.dynamic(error ?? "")} /> : null}
      {saved ? (
        <p role="status">
          {t("app.features.settings.profile-form.profileSaved")}
        </p>
      ) : null}
      <SettingsSection
        title={t("app.features.auth.sign-up-form.name")}
        description={t(
          "app.features.settings.profile-form.howYourProfileAppears",
        )}
      >
        <FieldGroup className="gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-8 rounded-md border">
              <AvatarFallback className="rounded-md bg-card text-xs text-muted-foreground">
                {(givenName[0] ?? "") + (familyName[0] ?? "")}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-heading text-base font-semibold">
                {[givenName, familyName].filter(Boolean).join(" ")}
              </p>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="first-name">
                <Required
                  text={t("app.features.settings.profile-form.firstName")}
                />
              </FieldLabel>
              <Input
                id="first-name"
                name="firstName"
                placeholder={t("app.features.settings.profile-form.max")}
                autoComplete="given-name"
                required
                maxLength={40}
                aria-invalid={Boolean(fieldErrors.firstName)}
                aria-describedby={
                  fieldErrors.firstName ? "first-name-error" : undefined
                }
                disabled={pending}
                value={givenName}
                onChange={(event) => setGivenName(event.target.value)}
              />
              {fieldErrors.firstName && (
                <FieldError id="first-name-error">
                  {fieldErrors.firstName}
                </FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="last-name">
                <Required
                  text={t("app.features.settings.profile-form.lastName")}
                />
              </FieldLabel>
              <Input
                id="last-name"
                name="lastName"
                placeholder={t("app.features.settings.profile-form.mustermann")}
                autoComplete="family-name"
                required
                maxLength={40}
                aria-invalid={Boolean(fieldErrors.lastName)}
                aria-describedby={
                  fieldErrors.lastName ? "last-name-error" : undefined
                }
                disabled={pending}
                value={familyName}
                onChange={(event) => setFamilyName(event.target.value)}
              />
              {fieldErrors.lastName && (
                <FieldError id="last-name-error">
                  {fieldErrors.lastName}
                </FieldError>
              )}
            </Field>
          </div>
        </FieldGroup>
      </SettingsSection>
      <SettingsSection
        title={t("app.features.auth.forgot-password-form.email")}
        description={t(
          "app.features.settings.account-form.usedSignReceiveAccount",
        )}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm wrap-anywhere">{session?.user.email}</span>
            {session?.user.emailVerified && (
              <span className="text-[11px] text-amber-700 dark:text-amber-300">
                <span aria-hidden="true">• </span>
                {t("app.features.settings.profile-form.verified")}
              </span>
            )}
          </div>
          <Link
            href={learner ? "/settings" : "/app/settings/account"}
            className="workspace-settings-link"
          >
            {t("app.features.settings.profile-form.changeEmailAddress")}
          </Link>
        </div>
      </SettingsSection>
      {!learner && organization && (
        <SettingsSection
          title={copy("yourWorkspace")}
          description={copy("organization")}
        >
          <Link href="/app/business" className="workspace-settings-link">
            {organization.name}
          </Link>
        </SettingsSection>
      )}
      <SettingsSaveBar
        count={
          Number(givenName.trim() !== savedName.firstName) +
          Number(familyName.trim() !== savedName.lastName)
        }
        pending={pending}
        onDiscard={discard}
      />
    </form>
  );
}
