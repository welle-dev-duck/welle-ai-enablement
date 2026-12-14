"use client";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useT } from "@/i18n/use-t";

import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ComponentType,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { ErrorToast } from "@/components/ui/error-toast";
import { Required } from "@/components/ui/required";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/features/auth/client/auth-client";
import { hasOrgRole, OrgRole } from "@/features/auth/shared/org-role.types";
import { cn } from "@/lib/utils";
import {
  brandingColorFields,
  brandingDefaults,
  brandingTemplates,
  type Branding,
  type BrandingPreviewProps,
  type BrandingSettings,
} from "../../shared/branding.types";
import { SaveBrandingDtoSchema } from "@/generated/api.schemas";
import { DocumentLayoutOptions } from "./document-layout-options";
import {
  brandingInput,
  getBranding,
  saveBranding,
  uploadBrandingLogo,
} from "../branding-api";
export function OrganizationBrandingForm({
  preview,
}: {
  preview?: ComponentType<BrandingPreviewProps>;
}) {
  const t = useT();
  const { data: organization } = authClient.useActiveOrganization();
  const { data: role } = authClient.useActiveMemberRole();
  const query = useQuery({
    queryKey: ["branding", organization?.id],
    queryFn: ({ signal }) => getBranding(signal),
    enabled: Boolean(organization?.id),
  });
  if (query.isPending) return <Spinner />;
  if (query.isError)
    return (
      <div className="space-y-3">
        <ErrorToast message={t.dynamic(query.error.message)} />
        <Button variant="outline" onClick={() => void query.refetch()}>
          {t("app.common.actions.retry")}
        </Button>
      </div>
    );
  if (!organization) return null;
  return (
    <BrandingForm
      key={organization.id}
      organizationId={organization.id}
      initial={query.data}
      preview={preview}
      canEdit={hasOrgRole(role?.role, [OrgRole.OWNER, OrgRole.ADMIN])}
    />
  );
}

function BrandingForm({
  organizationId,
  initial,
  canEdit,
  preview: Preview,
}: {
  organizationId: string;
  initial: Branding;
  canEdit: boolean;
  preview?: ComponentType<BrandingPreviewProps>;
}) {
  const t = useT();
  const formId = useId();
  const { register } = useNavigationBoundary();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<BrandingSettings>(() =>
    toSettings(initial),
  );
  const [saved, setSaved] = useState(() => toSettings(initial));
  const [logoUploadIntentId, setLogoUploadIntentId] = useState<
    string | null | undefined
  >();
  const [localLogoUrl, setLocalLogoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const dirty =
    JSON.stringify(settings) !== JSON.stringify(saved) ||
    logoUploadIntentId !== undefined;
  const valid = SaveBrandingDtoSchema.safeParse(
    brandingInput(settings, logoUploadIntentId),
  ).success;
  const logoUrl =
    logoUploadIntentId === null ? null : (localLogoUrl ?? initial.logoUrl);

  useEffect(
    () => () => {
      if (localLogoUrl) URL.revokeObjectURL(localLogoUrl);
    },
    [localLogoUrl],
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mutation = useMutation({
    mutationFn: () => saveBranding(settings, logoUploadIntentId, saved),
    onSuccess: (result) => {
      const next = toSettings(result);
      setSettings(next);
      setSaved(next);
      setLocalLogoUrl(null);
      setLogoUploadIntentId(undefined);
      queryClient.setQueryData(["branding", organizationId], result);
      void queryClient.invalidateQueries({
        queryKey: ["workspace", organizationId, "branding"],
      });
    },
    onError: (error) =>
      toast.error(t.dynamic(error.message || "Could not save branding.")),
    retry: false,
  });
  const busy = mutation.isPending || uploading;
  const { mutateAsync } = mutation;
  const save = useCallback(async () => {
    if (!canEdit || !valid || busy) return false;
    try {
      await mutateAsync();
      return true;
    } catch {
      return false;
    }
  }, [canEdit, valid, busy, mutateAsync]);
  const discard = useCallback(() => {
    setSettings(saved);
    setLocalLogoUrl(null);
    setLogoUploadIntentId(undefined);
  }, [saved]);
  useEffect(
    () =>
      register({
        hasUnsaved: dirty || uploading,
        save,
        discard,
        recoverable: false,
      }),
    [register, dirty, uploading, save, discard],
  );
  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">
            {t("quotes.branding")}
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {t("app.features.brandings.branding-form.makeEveryQuotationFeel")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground" role="status">
            {t.dynamic(
              dirty
                ? "app.features.brandings.branding-form.unsavedChanges"
                : "app.features.brandings.branding-form.allChangesSaved",
            )}
          </span>
          {canEdit && (
            <Button
              type="submit"
              form="branding-settings"
              disabled={!dirty || !valid || busy}
            >
              {mutation.isPending && <Spinner />}
              {t("app.features.brandings.branding-form.saveBranding")}
            </Button>
          )}
        </div>
      </header>
      <div
        className={cn(
          "grid min-w-0 items-start gap-8",
          Preview && "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
        )}
      >
        <form
          id="branding-settings"
          onSubmit={submit}
          className="min-w-0 space-y-8"
        >
          {!canEdit && (
            <p className="text-sm text-muted-foreground">
              {t(
                "app.features.brandings.branding-form.onlyOrganizationOwnersAdmins",
              )}
            </p>
          )}
          <fieldset
            disabled={!canEdit || busy}
            className="min-w-0 space-y-8 disabled:opacity-70"
          >
            <DocumentLayoutOptions
              settings={settings}
              onChange={(documentLayout) =>
                setSettings((current) => ({ ...current, documentLayout }))
              }
            />
            <section className="space-y-3 border-b pb-6">
              <div>
                <h2 className="font-medium">
                  {t("app.features.brandings.branding-form.01ColorPalette")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t(
                    "app.features.brandings.branding-form.choosePaletteThenMake",
                  )}
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {brandingTemplates.map((template) => {
                  const selected = brandingColorFields.every(
                    (field) =>
                      settings[field.key].toLowerCase() === template[field.key],
                  );
                  return (
                    <button
                      key={template.name}
                      type="button"
                      aria-pressed={selected}
                      className={cn(
                        "cursor-pointer rounded-lg border p-2 text-left transition hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                        selected && "border-primary ring-1 ring-primary",
                      )}
                      onClick={() =>
                        setSettings((current) => ({
                          ...current,
                          primaryColor: template.primaryColor,
                          accentColor: template.accentColor,
                          textColor: template.textColor,
                        }))
                      }
                    >
                      <div
                        className="mb-2 flex h-8 overflow-hidden rounded-sm"
                        aria-hidden="true"
                      >
                        {[
                          template.primaryColor,
                          template.accentColor,
                          template.textColor,
                        ].map((color) => (
                          <span
                            key={color}
                            className="flex-1"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-medium">
                        {t.dynamic(template.name)}
                      </span>
                      <span className="sr-only">
                        {selected
                          ? ", " +
                            t("app.features.brandings.branding-form.selected")
                          : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section className="space-y-4 border-b pb-6">
              <h2 className="font-medium">
                {t("app.features.brandings.branding-form.customColors")}
              </h2>
              {brandingColorFields.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <p className="text-sm font-medium">
                    <Required text={t.dynamic(field.label)} />
                  </p>
                  <ColorPicker
                    value={settings[field.key]}
                    label={t.dynamic(field.label)}
                    disabled={!canEdit || busy}
                    onChange={(value) =>
                      setSettings((current) => ({
                        ...current,
                        [field.key]: value,
                      }))
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {t.dynamic(field.description)}
                  </p>
                </div>
              ))}
            </section>
            <section className="space-y-3 border-b pb-6">
              <h2 className="font-medium">
                {t("app.features.brandings.branding-form.02Logo")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("app.features.brandings.branding-form.pngJpegOrWebp")}
              </p>
              <label className="block space-y-2 text-sm">
                <span>
                  {t("app.features.brandings.branding-form.chooseLogo")}
                </span>
                <Input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={!canEdit || busy}
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    setUploading(true);
                    try {
                      const upload = await uploadBrandingLogo(file);
                      setLocalLogoUrl(upload.previewUrl);
                      setLogoUploadIntentId(upload.uploadIntentId);
                    } catch (error) {
                      toast.error(
                        t.dynamic(
                          error instanceof Error
                            ? error.message
                            : "Could not upload the logo.",
                        ),
                      );
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
              </label>
              {uploading && (
                <p className="flex items-center gap-2 text-xs">
                  <Spinner />
                  {t("app.features.brandings.branding-form.uploadingLogo")}
                </p>
              )}
              {logoUrl && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setLocalLogoUrl(null);
                    setLogoUploadIntentId(null);
                  }}
                >
                  {t("app.features.brandings.branding-form.removeLogo")}
                </Button>
              )}
            </section>
            <section className="space-y-4 border-b pb-6">
              <h2 className="font-medium">
                {t("app.features.brandings.branding-form.03CompanyInformation")}
              </h2>
              <div className="block space-y-2 text-sm">
                <label htmlFor={`${formId}-company`}>
                  {t("app.features.brandings.branding-form.companyDetails")}
                </label>
                <Textarea
                  id={`${formId}-company`}
                  rows={4}
                  maxLength={2000}
                  placeholder={t(
                    "app.features.brandings.branding-form.streetCityEmailPhone",
                  )}
                  value={settings.companyDetails}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      companyDetails: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="block space-y-2 text-sm">
                <label htmlFor={`${formId}-footer`}>
                  {t("app.features.brandings.branding-form.footer")}
                </label>
                <Textarea
                  id={`${formId}-footer`}
                  rows={3}
                  maxLength={2000}
                  placeholder={t(
                    "app.features.brandings.branding-form.validityPaymentTermsBank",
                  )}
                  value={settings.footerText}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      footerText: event.target.value,
                    }))
                  }
                />
              </div>
            </section>
            <section className="space-y-4 border-b pb-6">
              <h2 className="font-medium">
                {t("app.features.brandings.branding-form.04DocumentTerms")}
              </h2>

              <div className="block space-y-2 text-sm">
                <label htmlFor={`${formId}-terms`}>
                  {t("app.features.brandings.branding-form.defaultTerms")}
                </label>
                <Textarea
                  id={`${formId}-terms`}
                  placeholder={t("quotes.placeholders.terms")}
                  value={settings.defaultTerms}
                  maxLength={4000}
                  rows={4}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      defaultTerms: event.target.value,
                    }))
                  }
                />
              </div>
            </section>
          </fieldset>
          {canEdit && (
            <div className="flex flex-wrap items-center gap-3 border-t pt-5">
              <Button
                type="button"
                variant="outline"
                disabled={!dirty || busy}
                onClick={() => {
                  setSettings(saved);
                  setLocalLogoUrl(null);
                  setLogoUploadIntentId(undefined);
                }}
              >
                {t("app.features.brandings.branding-form.discardChanges")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setSettings({ ...brandingDefaults });
                  setLocalLogoUrl(null);
                  setLogoUploadIntentId(null);
                }}
              >
                {t("app.features.brandings.branding-form.resetDefaults")}
              </Button>
              {dirty && Preview && (
                <p className="w-full text-xs text-muted-foreground">
                  {t(
                    "app.features.brandings.branding-form.previewingUnsavedChanges",
                  )}
                </p>
              )}
            </div>
          )}
        </form>
        {Preview && (
          <Preview
            logoUploadIntentId={logoUploadIntentId}
            settings={settings}
            logoUrl={logoUrl}
            organizationId={organizationId}
          />
        )}
      </div>
    </div>
  );
}

function toSettings(branding: Branding): BrandingSettings {
  return {
    documentLayout: branding.documentLayout,
    defaultVatRate: branding.defaultVatRate,
    documentLocale: branding.documentLocale,
    defaultTerms: branding.defaultTerms,
    primaryColor: branding.primaryColor,
    accentColor: branding.accentColor,
    textColor: branding.textColor,
    companyDetails: branding.companyDetails,
    footerText: branding.footerText,
  };
}
