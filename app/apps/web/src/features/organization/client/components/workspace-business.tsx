"use client";
import { workspaceRoutes } from "@/starter/workspace-routes";
import { ErrorToast } from "@/components/ui/error-toast";
import { changedFields } from "@/lib/changed-fields";
import Image from "next/image";
import { flushSync } from "react-dom";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormProvider, useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { z } from "zod";
import { authClient } from "@/features/auth/client/auth-client";
import { hasOrgRole, OrgRole } from "@/features/auth/shared/org-role.types";
import {
  OrganizationProfileInputDtoSchema,
  OrganizationProfileResponseDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SettingsSection } from "@/features/settings/client/components/settings-section";
import { SettingsSaveBar } from "@/features/settings/client/components/settings-save-bar";
import { CountrySelect } from "@/features/organization/client/components/country-select";
import {
  getBranding,
  saveBranding,
  uploadBrandingLogo,
} from "@/features/brandings/client/branding-api";
import type { PendingBrandingLogo } from "@/features/brandings/shared/branding.types";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { workspaceRequest } from "@/lib/workspace-api";
import {
  WorkspaceField,
  WorkspaceOption,
  WorkspaceSelect,
} from "@/components/ui/workspace-form";

export function WorkspaceBusiness({
  onboarding = false,
}: {
  onboarding?: boolean;
}) {
  const t = useTranslations("quotes");
  const copy = useTranslations("prototype");
  const { data: organization } = authClient.useActiveOrganization();
  const { data: role } = authClient.useActiveMemberRole();
  const cache = useQueryClient();
  const queryKey = ["workspace", organization?.id, "business"];
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      workspaceRequest(
        "organizations/profile",
        OrganizationProfileResponseDtoSchema,
        {
          signal,
        },
      ),
    enabled: Boolean(organization?.id),
  });
  const mutation = useMutation({
    mutationFn: (
      input: { profileId: string; version: number } & Partial<
        z.infer<typeof OrganizationProfileInputDtoSchema>
      >,
    ) =>
      workspaceRequest(
        "organizations/profile",
        OrganizationProfileResponseDtoSchema,
        { method: "PATCH", body: input },
      ),
    onSuccess: (updated) => {
      cache.setQueryData(
        ["workspace", updated.organizationId, "business"],
        updated,
      );
      authClient.$store.notify("$activeOrgSignal");
      authClient.$store.notify("$listOrg");
    },
  });
  if (query.isPending) return <Spinner />;
  if (query.isError)
    return (
      <>
        <ErrorToast message={t("requestError")} />
        <Button variant="outline" onClick={() => void query.refetch()}>
          {t("retry")}
        </Button>
      </>
    );
  return (
    <div className="workspace-business">
      <header className="mb-8">
        <h1 className="font-heading text-[28px] font-semibold tracking-tight">
          {t("business")}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {copy("businessIntro")}
        </p>
      </header>
      {mutation.error && <ErrorToast message={t("mutationError")} />}
      {mutation.isSuccess && !onboarding && (
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          {t("businessSaved")}
        </p>
      )}
      <BusinessEditor
        key={query.data.id}
        initial={query.data}
        canEdit={hasOrgRole(role?.role, [OrgRole.OWNER, OrgRole.ADMIN])}
        pending={mutation.isPending}
        onSave={mutation.mutateAsync}
        onboarding={onboarding}
      />
    </div>
  );
}
function BusinessEditor({
  initial,
  canEdit,
  pending,
  onSave,
  onboarding,
}: {
  initial: z.infer<typeof OrganizationProfileResponseDtoSchema>;
  canEdit: boolean;
  pending: boolean;
  onSave: (
    input: { profileId: string; version: number } & Partial<
      z.infer<typeof OrganizationProfileInputDtoSchema>
    >,
  ) => Promise<z.infer<typeof OrganizationProfileResponseDtoSchema>>;
  onboarding: boolean;
}) {
  const t = useTranslations("quotes");
  const copy = useTranslations("prototype");
  const router = useRouter();
  const { register } = useNavigationBoundary();
  const cache = useQueryClient();
  const form = useForm({
    resolver: zodResolver(OrganizationProfileInputDtoSchema),
    defaultValues: OrganizationProfileInputDtoSchema.parse(initial),
  });
  const branding = useQuery({
    queryKey: ["workspace", initial.organizationId, "branding"],
    queryFn: ({ signal }) => getBranding(signal),
  });
  const file = useRef<HTMLInputElement>(null);
  const [logo, setLogo] = useState<PendingBrandingLogo | null | undefined>();
  const [uploading, setUploading] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const logoPreview = logo?.previewUrl;
  useEffect(
    () => () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    },
    [logoPreview],
  );
  const dirty = form.formState.isDirty || logo !== undefined;
  useEffect(() => {
    if (!dirty && form.getValues("version") !== initial.version) {
      form.reset(OrganizationProfileInputDtoSchema.parse(initial));
    }
  }, [dirty, form, initial]);
  const save = useCallback(async () => {
    if (uploading || pending || !canEdit) return false;
    let saved = false;
    await form.handleSubmit(async (values) => {
      setLogoError(false);
      if (logo !== undefined) {
        try {
          const current = await getBranding();
          await saveBranding(current, logo?.uploadIntentId ?? null);
          setLogo(undefined);
          await cache.invalidateQueries({
            queryKey: ["workspace", initial.organizationId, "branding"],
          });
        } catch {
          setLogoError(true);
          return;
        }
      }
      try {
        const updated = await onSave({
          ...changedFields(values, form.formState.defaultValues ?? {}),
          profileId: initial.id,
          version: values.version,
        });
        flushSync(() =>
          form.reset(OrganizationProfileInputDtoSchema.parse(updated)),
        );
      } catch {
        return;
      }
      saved = true;
      if (onboarding) router.push(workspaceRoutes.afterOrganizationChange);
    })();
    return saved;
  }, [
    uploading,
    pending,
    canEdit,
    form,
    logo,
    cache,
    initial.id,
    initial.organizationId,
    onSave,
    onboarding,
    router,
  ]);
  const discard = useCallback(() => {
    form.reset(OrganizationProfileInputDtoSchema.parse(initial));
    setLogo(undefined);
    setLogoError(false);
  }, [form, initial]);
  useLayoutEffect(
    () =>
      register({
        hasUnsaved: dirty || uploading,
        save,
        discard,
        recoverable: false,
      }),
    [register, dirty, uploading, save, discard],
  );
  const image = logo === null ? null : logoPreview || branding.data?.logoUrl;
  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <fieldset disabled={!canEdit || pending}>
          {!onboarding && (
            <SettingsSection
              title={copy("businessLogo")}
              description={copy("businessLogoHint")}
            >
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex size-25 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted/40 text-2xl text-muted-foreground">
                  {image ? (
                    <Image
                      src={image}
                      alt={copy("businessLogo")}
                      width={100}
                      height={100}
                      unoptimized
                      className="max-h-full max-w-full object-contain p-2"
                    />
                  ) : (
                    initial.name
                      .split(/\s+/)
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                  )}
                </div>
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploading || branding.isPending}
                    onClick={() => file.current?.click()}
                  >
                    {copy("chooseLogo")}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    {copy("logoHint")}
                  </p>
                  {image && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setLogo(null)}
                    >
                      {copy("removeLogo")}
                    </Button>
                  )}
                </div>
              </div>
              <Input
                ref={file}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                aria-label={copy("chooseLogo")}
                onChange={async (event) => {
                  const selected = event.target.files?.[0];
                  if (!selected) return;
                  setUploading(true);
                  setLogoError(false);
                  try {
                    setLogo(await uploadBrandingLogo(selected));
                  } catch {
                    setLogoError(true);
                  } finally {
                    setUploading(false);
                    event.target.value = "";
                  }
                }}
              />
            </SettingsSection>
          )}
          <SettingsSection
            title={copy("businessData")}
            description={copy("businessDataHint")}
          >
            <div className="space-y-6">
              <WorkspaceField
                placeholder={t("placeholders.business")}
                name="name"
                label={copy("businessName")}
                value={initial.name}
                required
              />
              <WorkspaceField
                placeholder={t("placeholders.phone")}
                name="phone"
                label={t("phone")}
                type="tel"
                value={initial.phone}
              />
              <WorkspaceField
                placeholder={t("placeholders.email")}
                name="email"
                label={copy("offerEmail")}
                type="email"
                value={initial.email}
              />
            </div>
          </SettingsSection>
          <SettingsSection
            title={t("address")}
            description={copy("businessAddressHint")}
          >
            <div className="space-y-6">
              <WorkspaceField
                placeholder={t("placeholders.address")}
                name="address"
                label={copy("street")}
                value={initial.address}
              />
              <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-4">
                <WorkspaceField
                  placeholder={t("placeholders.postalCode")}
                  name="postalCode"
                  label={t("postalCode")}
                  value={initial.postalCode}
                />
                <WorkspaceField
                  placeholder={t("placeholders.city")}
                  name="city"
                  label={t("city")}
                  value={initial.city}
                />
              </div>
              <BusinessCountry value={initial.country} disabled={!canEdit} />
            </div>
          </SettingsSection>
          <SettingsSection
            title={t("preferredLanguage")}
            description={copy("documentLanguageHint")}
          >
            <WorkspaceSelect
              name="preferredLanguage"
              label={t("preferredLanguage")}
              value={initial.preferredLanguage}
              required
            >
              <WorkspaceOption value="de">{t("languageDe")}</WorkspaceOption>
              <WorkspaceOption value="en">{t("languageEn")}</WorkspaceOption>
            </WorkspaceSelect>
          </SettingsSection>
          <SettingsSection title={t("defaultVatRate")}>
            <WorkspaceField
              placeholder={t("placeholders.vatRate")}
              name="defaultVatRate"
              label={t("defaultVatRate")}
              type="number"
              value={initial.defaultVatRate}
              required
            />
          </SettingsSection>
        </fieldset>
        {logoError && <ErrorToast message={t("mutationError")} />}
        {onboarding ? (
          <Button type="submit" className="mt-6" disabled={pending || !canEdit}>
            {t("completeOnboarding")}
          </Button>
        ) : (
          <SettingsSaveBar
            count={
              Object.keys(form.formState.dirtyFields).length +
              (logo !== undefined ? 1 : 0)
            }
            pending={pending || uploading || !canEdit}
            onDiscard={discard}
            label={t("save")}
          />
        )}
      </form>
    </FormProvider>
  );
}
function BusinessCountry({
  value,
  disabled,
}: {
  value: string;
  disabled: boolean;
}) {
  const copy = useTranslations("prototype");
  const id = useId();
  const { field, fieldState } = useController({
    name: "country",
    defaultValue: value,
  });
  return (
    <CountrySelect
      id={id}
      label={copy("country")}
      showDescription={false}
      value={String(field.value)}
      onChange={field.onChange}
      disabled={disabled}
      error={fieldState.error?.message}
    />
  );
}
