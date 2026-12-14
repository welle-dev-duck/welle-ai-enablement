"use client";
import Link from "next/link";
import { CountrySelect } from "./country-select";
import { DefaultOrganizationCountry } from "../../shared/country.types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useT } from "@/i18n/use-t";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/features/auth/client/auth-client";
import { hasOrgRole, OrgRole } from "@/features/auth/shared/org-role.types";
import { SettingsSection } from "@/features/settings/client/components/settings-section";
import { useDebounce } from "@/hooks/use-debounce";
import {
  OrganizationProfileResponseDtoSchema,
  PatchOrganizationProfileDtoSchema,
} from "@/generated/api.schemas";
import { workspaceRequest } from "@/lib/workspace-api";
import { changedFields } from "@/lib/changed-fields";
import {
  organizationSlugError,
  organizationSlugFromName,
} from "@/features/organization/client/slug";

export function OrganizationGeneralForm() {
  const t = useT();
  const { data: organization, isPending } = authClient.useActiveOrganization();
  const { data: memberRole } = authClient.useActiveMemberRole();
  const canEdit = hasOrgRole(memberRole?.role, [OrgRole.OWNER, OrgRole.ADMIN]);
  const cache = useQueryClient();
  const queryKey = ["workspace", organization?.id, "business"];
  const profile = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      workspaceRequest(
        "organizations/profile",
        OrganizationProfileResponseDtoSchema,
        { signal },
      ),
    enabled: Boolean(organization?.id),
  });

  const { register } = useNavigationBoundary();
  const form = useForm({
    resolver: zodResolver(PatchOrganizationProfileDtoSchema),
    defaultValues: {
      version: 0,
      name: "",
      slug: "",
      country: DefaultOrganizationCountry,
      defaultVatRate: null,
    },
  });
  const [appliedOrganizationId, setAppliedOrganizationId] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [checkedSlug, setCheckedSlug] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [
    name = "",
    slug = "",
    country = DefaultOrganizationCountry,
    vatRate = null,
  ] = useWatch({
    control: form.control,
    name: ["name", "slug", "country", "defaultVatRate"],
  });
  const saved = form.formState.defaultValues;
  const unchanged = !form.formState.isDirty;
  const debouncedSlug = useDebounce(slug);
  const slugReady =
    slug === saved?.slug || (checkedSlug === slug && !slugError);

  const apply = useCallback(
    (data: z.infer<typeof OrganizationProfileResponseDtoSchema>) => {
      form.reset({
        profileId: data.id,
        version: data.version,
        name: data.name,
        slug: data.slug,
        country: data.country,
        defaultVatRate: data.configuredVatRate,
      });
      setAppliedOrganizationId(data.organizationId);
      setSlugTouched(data.slug !== organizationSlugFromName(data.name));
      setCheckedSlug(data.slug);
      setSlugError(null);
    },
    [form],
  );

  useEffect(() => {
    const data = profile.data;
    if (!data || data.organizationId !== organization?.id) return;
    if (
      appliedOrganizationId === data.organizationId &&
      (saved?.version === data.version || !unchanged)
    )
      return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) apply(data);
    });
    return () => {
      cancelled = true;
    };
  }, [
    organization?.id,
    profile.data,
    appliedOrganizationId,
    saved?.version,
    unchanged,
    apply,
  ]);

  const savedSlug = saved?.slug;
  useEffect(() => {
    if (!debouncedSlug || debouncedSlug === savedSlug) return;
    let cancelled = false;
    void organizationSlugError(debouncedSlug, savedSlug).then((message) => {
      if (!cancelled) {
        setSlugError(message);
        setCheckedSlug(debouncedSlug);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [debouncedSlug, savedSlug]);

  const save = useCallback(async () => {
    if (
      !canEdit ||
      pending ||
      !organization ||
      appliedOrganizationId !== organization.id ||
      !name.trim() ||
      !country ||
      !slugReady
    )
      return false;
    let succeeded = false;
    await form.handleSubmit(
      async ({ profileId, version, ...changes }) => {
        setPending(true);
        try {
          const updated = await workspaceRequest(
            "organizations/profile",
            OrganizationProfileResponseDtoSchema,
            {
              method: "PATCH",
              body: {
                ...changedFields(
                  { ...changes, name: changes.name?.trim() },
                  saved ?? {},
                ),
                profileId,
                version,
              },
            },
          );
          cache.setQueryData(
            ["workspace", organization.id, "business"],
            updated,
          );
          authClient.$store.notify("$activeOrgSignal");
          authClient.$store.notify("$listOrg");
          apply(updated);
          succeeded = true;
        } catch (error) {
          toast.error(
            t.dynamic(
              error instanceof Error
                ? error.message
                : "app.features.organization.general-form.couldNotUpdateOrganization",
            ),
            { id: "organization" },
          );
        } finally {
          setPending(false);
        }
      },
      () =>
        toast.error(
          t(
            "app.features.organization.general-form.couldNotUpdateOrganization",
          ),
        ),
    )();
    return succeeded;
  }, [
    canEdit,
    pending,
    organization,
    appliedOrganizationId,
    name,
    country,
    slugReady,
    form,
    cache,
    saved,
    apply,
    t,
  ]);

  const discard = useCallback(() => {
    if (profile.data) apply(profile.data);
  }, [profile.data, apply]);
  useLayoutEffect(
    () =>
      register({
        hasUnsaved: !unchanged || pending,
        save,
        discard,
        recoverable: false,
      }),
    [register, unchanged, pending, save, discard],
  );

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  if (isPending) {
    return <Spinner />;
  }

  if (!organization) {
    return null;
  }
  if (profile.isError) {
    return (
      <p role="alert">{t("app.common.interface.requestCouldNotCompleted")}</p>
    );
  }
  if (appliedOrganizationId !== organization.id) return <Spinner />;

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-12">
      <SettingsSection
        title={t("app.features.organization.general-form.details")}
      >
        <FieldGroup className="gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 rounded-xl">
              <AvatarFallback className="rounded-xl font-heading text-lg">
                {organization.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-heading text-base font-semibold">
                {organization.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("app.features.organization.general-form.workspace")}
              </p>
            </div>
          </div>
          <Field>
            <FieldLabel htmlFor="organization-settings-name">
              <Required text={t("app.features.auth.sign-up-form.name")} />
            </FieldLabel>
            <Input
              id="organization-settings-name"
              placeholder={t("quotes.placeholders.business")}
              value={name}
              required
              disabled={!canEdit || pending}
              onChange={(event) => {
                const nextName = event.target.value;
                form.setValue("name", nextName, { shouldDirty: true });
                if (!slugTouched) {
                  form.setValue(
                    "slug",
                    nextName.trim()
                      ? organizationSlugFromName(nextName.trim())
                      : "",
                    { shouldDirty: true },
                  );
                  setCheckedSlug(null);
                  setSlugError(null);
                }
              }}
            />
          </Field>
          <Field
            data-invalid={checkedSlug === slug && slugError ? true : undefined}
          >
            <FieldLabel htmlFor="organization-settings-slug">
              <Required
                text={t("app.features.organization.general-form.slug")}
              />
            </FieldLabel>
            <Input
              id="organization-settings-slug"
              placeholder="mueller-handwerk"
              value={slug}
              required
              disabled={!canEdit || pending}
              aria-invalid={Boolean(checkedSlug === slug && slugError)}
              onChange={(event) => {
                setSlugTouched(true);
                setCheckedSlug(null);
                setSlugError(null);
                const next = event.target.value.trim();
                form.setValue(
                  "slug",
                  next ? organizationSlugFromName(next) : "",
                  { shouldDirty: true },
                );
              }}
            />
            {checkedSlug === slug && slugError ? (
              <FieldError>{slugError}</FieldError>
            ) : null}
          </Field>
          <CountrySelect
            id="organization-settings-country"
            value={country}
            onChange={(value) =>
              form.setValue("country", value, { shouldDirty: true })
            }
            disabled={!canEdit || pending}
          />
          <Field>
            <FieldLabel htmlFor="organization-settings-vat">
              {t("app.features.brandings.branding-form.defaultVat")}
            </FieldLabel>
            <Input
              id="organization-settings-vat"
              placeholder={t("quotes.placeholders.vatRate")}
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={vatRate ?? ""}
              disabled={!canEdit || pending}
              onChange={(event) =>
                form.setValue(
                  "defaultVatRate",
                  event.target.value === "" ? null : event.target.valueAsNumber,
                  { shouldDirty: true },
                )
              }
            />
            <p className="text-xs text-muted-foreground">
              {t("app.features.organization.general-form.vatDefaultHelp")}
            </p>
          </Field>
          {canEdit ? (
            <Button
              type="submit"
              disabled={
                pending ||
                unchanged ||
                !name.trim() ||
                !country ||
                !slug ||
                !slugReady
              }
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {t("app.common.actions.save")}
            </Button>
          ) : null}
        </FieldGroup>
      </SettingsSection>
      <SettingsSection
        title={t("app.features.organization.general-form.documentsIdentity")}
        description={t(
          "app.features.organization.general-form.appearanceCustomerQuotations",
        )}
      >
        <div className="space-y-3">
          <p className="text-sm">
            {t(
              "app.features.organization.general-form.logoColorsCompanyInformation",
            )}
          </p>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/app/organization/branding" />}
          >
            {t("app.features.organization.general-form.customizeBranding")}
          </Button>
        </div>
      </SettingsSection>
      <SettingsSection
        title={t("app.features.organization.general-form.team")}
        description={t(
          "app.features.organization.general-form.estimateTogether",
        )}
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/app/organization/members" />}
        >
          {t("app.features.organization.general-form.manageMembers")}
        </Button>
      </SettingsSection>
    </form>
  );
}
