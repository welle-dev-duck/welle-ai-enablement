"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useTranslations } from "next-intl";
import { useT } from "@/i18n/use-t";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { ProfileInputSchema } from "../../shared/settings.schemas";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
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

  const Title = learner ? "h1" : "h2";
  return (
    <form
      className={
        learner ? "entry-profile" : "entry-panel entry-workspace entry-profile"
      }
      noValidate
      onSubmit={onSubmit}
    >
      <Title>{t("authFlow.profileTitle")}</Title>
      <p className="entry-intro">
        {t("app.features.settings.profile-form.howYourProfileAppears")}
      </p>
      <div className="entry-fields">
        <Field>
          <FieldLabel htmlFor="last-name">
            <Required text={t("app.features.settings.profile-form.lastName")} />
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
            <FieldError id="last-name-error">{fieldErrors.lastName}</FieldError>
          )}
        </Field>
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
      </div>
      {error && (
        <p className="entry-warning" role="alert">
          {t.dynamic(error)}
        </p>
      )}
      {saved && unchanged && (
        <p className="entry-note" role="status">
          {t("app.features.settings.profile-form.profileSaved")}
        </p>
      )}
      <button
        type="submit"
        className="entry-primary"
        disabled={pending || unchanged}
      >
        {copy(pending ? "saving" : "save")}
        <ArrowRight />
      </button>
      {!unchanged && (
        <button
          type="button"
          className="entry-link"
          disabled={pending}
          onClick={discard}
        >
          {copy("discard")}
        </button>
      )}
      {session?.user.email && (
        <p className="entry-terms">
          {session.user.email}{" "}
          {session.user.emailVerified && (
            <span> · {t("app.features.settings.profile-form.verified")}</span>
          )}
        </p>
      )}
      <Link
        className="entry-link"
        href={learner ? "/settings" : "/app/settings/account"}
      >
        {t("app.features.settings.profile-form.changeEmailAddress")}
      </Link>
      {!learner && organization && (
        <Link href="/app/business" className="entry-link">
          {copy("yourWorkspace")} · {organization.name}
        </Link>
      )}
    </form>
  );
}
