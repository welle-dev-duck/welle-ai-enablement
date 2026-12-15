"use client";
import { EntryShell } from "@/features/auth/client/components/entry-shell";
import { CountrySelect } from "./country-select";
import { DefaultOrganizationCountry } from "../../shared/country.types";
import { useT } from "@/i18n/use-t";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Required } from "@/components/ui/required";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/features/auth/client/auth-client";
import { OnboardingNameSchema } from "@/features/auth/shared/auth.schemas";
import { useDebounce } from "@/hooks/use-debounce";
import {
  organizationSlugError,
  organizationSlugFromName,
} from "@/features/organization/client/slug";

export function NoOrganization() {
  const t = useT();
  const invitations = useQuery({
    queryKey: ["my-organization-invitations"],
    queryFn: async () => {
      const { data, error } =
        await authClient.organization.listUserInvitations();
      if (error) throw new Error(error.message);
      return (
        data?.filter(
          (invitation) =>
            invitation.status === "pending" &&
            new Date(invitation.expiresAt).getTime() > Date.now(),
        ) ?? []
      );
    },
  });
  const [creating, setCreating] = useState(false);
  const choices = invitations.data ?? [];
  return (
    <EntryShell>
      {invitations.isPending ? (
        <div role="status">
          {t("authFlow.inviteChecking")}
          <div className="entry-loading" />
        </div>
      ) : creating || !choices.length ? (
        <>
          <h1>{t("authFlow.newTeam")}</h1>
          <p className="entry-intro">{t("authFlow.organizationIntro")}</p>
          {invitations.isError && (
            <>
              <p className="entry-warning" role="alert">
                {t("authFlow.inviteLoadError")}
              </p>
              <button
                className="entry-link"
                onClick={() => void invitations.refetch()}
              >
                {t("app.common.actions.retry")}
              </button>
            </>
          )}
          <CreateOrganizationForm />
          {choices.length > 0 && (
            <button className="entry-link" onClick={() => setCreating(false)}>
              {t("authFlow.cancel")}
            </button>
          )}
        </>
      ) : (
        <>
          <h1>{t("authFlow.teamChoice")}</h1>
          <p className="entry-intro">{t("authFlow.teamIntro")}</p>
          <div className="space-y-3">
            {choices.map((i) => (
              <Link
                className="entry-choice"
                key={i.id}
                href={"/auth/invitation/" + i.id}
              >
                {i.organizationName}
              </Link>
            ))}
          </div>
          <div className="entry-or">{t("authFlow.or")}</div>
          <button className="entry-primary" onClick={() => setCreating(true)}>
            {t("authFlow.createTeam")}
            <ArrowRight />
          </button>
        </>
      )}
    </EntryShell>
  );
}

export function CreateOrganizationForm({
  onCreated,
}: {
  onCreated?: () => void;
}) {
  const t = useT();
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const locale = useLocale();
  const [personalName, setPersonalName] = useState<string | null>(null);
  const [personalNameInvalid, setPersonalNameInvalid] = useState(false);
  const effectivePersonalName = personalName ?? session?.user.name ?? "";
  const [name, setName] = useState("");
  const [country, setCountry] = useState<string>(DefaultOrganizationCountry);
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [checkedSlug, setCheckedSlug] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const trimmedName = name.trim();
  const effectiveSlug = slugEdited
    ? slug
    : trimmedName
      ? organizationSlugFromName(trimmedName)
      : "";
  const debouncedSlug = useDebounce(effectiveSlug);

  useEffect(() => {
    if (!debouncedSlug) return;

    let cancelled = false;
    void organizationSlugError(debouncedSlug).then((message) => {
      if (!cancelled) {
        setSlugError(message);
        setCheckedSlug(debouncedSlug);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [debouncedSlug]);

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const person = OnboardingNameSchema.safeParse({
      name: effectivePersonalName,
    });
    setPersonalNameInvalid(!person.success);
    if (!person.success || !session?.user) return;

    if (
      !trimmedName ||
      !country ||
      checkedSlug !== effectiveSlug ||
      slugError
    ) {
      return;
    }

    setPending(true);
    if (person.data.name !== session.user.name) {
      const { error } = await authClient.updateUser({
        name: person.data.name,
        ...(!session.user.name.trim() ? { preferredLocale: locale } : {}),
      });
      if (error) {
        toast.error(t("authFlow.saveError"));
        setPending(false);
        return;
      }
    }
    const { data, error: createError } = await authClient.organization.create({
      name: trimmedName,
      slug: effectiveSlug,
      country,
    });

    if (createError || !data) {
      toast.error(
        t.dynamic(
          createError?.message ??
            "app.features.organization.no-organization.couldNotCreateOrganization",
        ),
        { id: "organization" },
      );
      setPending(false);
      return;
    }

    await authClient.organization.setActive({ organizationId: data.id });
    onCreated?.();
    if (!onCreated) {
      router.push("/app/onboarding");
      router.refresh();
    }
  }

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="onboarding-name">
            <Required text={t("authFlow.yourName")} />
          </FieldLabel>
          <Input
            id="onboarding-name"
            placeholder={t("quotes.placeholders.name")}
            value={effectivePersonalName}
            autoComplete="name"
            maxLength={100}
            required
            aria-invalid={personalNameInvalid}
            disabled={pending || sessionPending}
            onChange={(event) => setPersonalName(event.target.value)}
          />
          {personalNameInvalid && (
            <FieldError>{t("authFlow.nameRequired")}</FieldError>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="organization-name">
            <Required text={t("authFlow.businessName")} />
          </FieldLabel>
          <Input
            id="organization-name"
            value={name}
            placeholder={t("app.pages.page.tsx.productName")}
            required
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <CountrySelect
          value={country}
          onChange={setCountry}
          disabled={pending}
        />
        <details>
          <summary className="cursor-pointer text-sm text-muted-foreground">
            {t("app.features.organization.no-organization.advancedSettings")}
          </summary>
          <Field
            data-invalid={
              checkedSlug === effectiveSlug && slugError ? true : undefined
            }
          >
            <FieldLabel htmlFor="organization-slug">
              <Required
                text={t("app.features.organization.general-form.slug")}
              />
            </FieldLabel>
            <Input
              id="organization-slug"
              value={effectiveSlug}
              placeholder={t(
                "app.features.organization.no-organization.slugPlaceholder",
              )}
              required
              aria-invalid={Boolean(checkedSlug === effectiveSlug && slugError)}
              onChange={(event) => {
                setSlugEdited(true);
                setCheckedSlug(null);
                setSlugError(null);
                const next = event.target.value.trim();
                setSlug(next ? organizationSlugFromName(next) : "");
              }}
            />
            {checkedSlug === effectiveSlug && slugError ? (
              <FieldError>{t.dynamic(slugError)}</FieldError>
            ) : null}
          </Field>
        </details>
        <Button
          type="submit"
          className={onCreated ? "w-full" : "entry-primary"}
          disabled={
            pending ||
            sessionPending ||
            !trimmedName ||
            !country ||
            !effectiveSlug ||
            checkedSlug !== effectiveSlug ||
            Boolean(slugError)
          }
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {t("app.common.interface.createOrganization")}
          {!onCreated && <ArrowRight />}
        </Button>
      </FieldGroup>
    </form>
  );
}
