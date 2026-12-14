"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { toast } from "sonner";

import { WorkspaceStepHeading } from "./workspace-step-heading";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { authClient } from "@/features/auth/client/auth-client";
import {
  BrandingResponseDtoSchema,
  OrganizationProfileResponseDtoSchema,
  QuoteResponseDtoSchema,
  SaveOfferAssociationDtoSchema,
  ProjectResponseDtoSchema,
} from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { Spinner } from "@/components/ui/spinner";

import { workspaceRequest } from "@/lib/workspace-api";
import { useQuoteAutosave } from "../use-quote-autosave";
import {
  SaveState,
  type OfferAssociationDraft,
  type WorkspaceCustomer,
  type WorkspaceQuote,
} from "../workspace.types";
import {
  WorkspaceField,
  WorkspaceOption,
  WorkspaceSelect,
} from "@/components/ui/workspace-form";
import { WorkspaceDirectorySelect } from "./workspace-directory-select";
import {
  WorkspaceCustomerFields,
  customerCreateBody,
} from "./workspace-customer-fields";
import { OfferDocument } from "./offer-document";
import { WorkspacePublication } from "./workspace-publication";

import { WorkspaceNavigationGuard } from "./workspace-navigation-guard";
import { WorkspaceProgress } from "./workspace-progress";

const subscribe = () => () => {};

function associationDefaults(quote: WorkspaceQuote): OfferAssociationDraft {
  return {
    project: {
      name: quote.title,
      site: quote.site,
    },
    customer: {
      name: quote.recipient?.name ?? "",
      email: quote.recipient?.email ?? "",
      phone: quote.recipient?.phone ?? "",
      address: quote.recipient?.address ?? "",
      vatId: quote.recipient?.vatId ?? "",
      type: "",
    },
  };
}

function hasSavedRecipient(quote: WorkspaceQuote) {
  return Boolean(
    quote.customerId || (quote.projectId && quote.recipient?.name),
  );
}

function AssociationSeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <Separator className="min-w-0 flex-1" />
      {label}
      <Separator className="min-w-0 flex-1" />
    </div>
  );
}

export function WorkspacePreparationPage({ id }: { id: string }) {
  const { data: organization } = authClient.useActiveOrganization();
  const { data: session } = authClient.useSession();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const t = useTranslations("quotes");
  const query = useQuery({
    queryKey: ["workspace", organization?.id, "quote", id],
    queryFn: ({ signal }) =>
      workspaceRequest(`quotes/${id}`, QuoteResponseDtoSchema, {
        signal,
      }),
    enabled: Boolean(organization?.id),
  });
  if (query.isPending || !ready || !session) return <Spinner />;
  if (query.isError) return <ErrorToast message={t("requestError")} />;
  return (
    <PreparationEditor
      key={`${organization?.id}:${id}`}
      initial={query.data}
      userId={session.user.id}
    />
  );
}

function PreparationEditor({
  initial,
  userId,
}: {
  initial: WorkspaceQuote;
  userId: string;
}) {
  const t = useTranslations("quotes");
  const autosave = useQuoteAutosave(initial, userId);
  const cache = useQueryClient();
  const [projectId, setProjectId] = useState(initial.projectId);
  const [customer, setCustomer] = useState<WorkspaceCustomer | null>(null);
  const defaultNewCustomer = !hasSavedRecipient(initial);
  const [newCustomer, setNewCustomer] = useState(defaultNewCustomer);
  const association = useForm<OfferAssociationDraft>({
    defaultValues: associationDefaults(initial),
  });
  const { dirtyFields } = association.formState;
  const projectDraft = useWatch({
    control: association.control,
    name: "project",
  });
  const customerDraft = useWatch({
    control: association.control,
    name: "customer",
  });
  const working = useWatch({ control: autosave.form.control });
  const recipient = newCustomer
    ? customerDraft
    : (customer ?? initial.recipient);
  const associationDirty =
    projectId !== initial.projectId ||
    (!projectId && Boolean(dirtyFields.project)) ||
    newCustomer !== defaultNewCustomer ||
    (newCustomer && Boolean(dirtyFields.customer)) ||
    customer !== null;
  const [prepared, setPrepared] = useState(false);
  const [publicationBusy, setPublicationBusy] = useState(false);

  const [saveControlError, setSaveControlError] = useState(false);
  const scope = ["workspace", initial.organizationId];
  const project = useQuery({
    queryKey: [...scope, "project", projectId],
    queryFn: ({ signal }) =>
      workspaceRequest(`projects/${projectId}`, ProjectResponseDtoSchema, {
        signal,
      }),
    enabled: Boolean(projectId),
  });
  const business = useQuery({
    queryKey: [...scope, "business"],
    queryFn: ({ signal }) =>
      workspaceRequest(
        "organizations/profile",
        OrganizationProfileResponseDtoSchema,
        {
          signal,
        },
      ),
  });
  const branding = useQuery({
    queryKey: [...scope, "branding"],
    queryFn: ({ signal }) =>
      workspaceRequest("brandings", BrandingResponseDtoSchema, { signal }),
  });
  const mutation = useMutation({
    mutationFn: async () => {
      const draft = association.getValues();
      if ((!projectId && !draft.project.name.trim()) || !recipient?.name.trim())
        throw new Error("Association required");
      const details = SaveOfferAssociationDtoSchema.safeParse({
        ...(projectId
          ? { projectId }
          : {
              newProjectName: draft.project.name.trim(),
              newProjectSite: draft.project.site.trim(),
            }),
        ...(newCustomer
          ? {
              newCustomer: customerCreateBody({
                ...draft.customer,
                name: draft.customer.name.trim(),
                email: draft.customer.email.trim(),
              }),
            }
          : { customerId: customer?.id }),
        version: autosave.form.getValues("version"),
      });
      if (!details.success) throw new Error("Invalid association");
      if (autosave.hasUnsaved && !(await autosave.save()))
        throw new Error("Save required");
      return workspaceRequest(
        `quotes/${initial.id}/prepare`,
        QuoteResponseDtoSchema,
        {
          method: "PATCH",
          body: {
            ...details.data,
            version: autosave.form.getValues("version"),
          },
        },
      );
    },
    onSuccess: (saved) => {
      autosave.acceptServer(saved);
      setProjectId(saved.projectId);
      setCustomer(null);
      setNewCustomer(!hasSavedRecipient(saved));
      association.reset(associationDefaults(saved));
      void cache.invalidateQueries({
        queryKey: [...scope, "project", saved.projectId],
      });
      void cache.invalidateQueries({ queryKey: [...scope, "projects"] });
      if (newCustomer) {
        void cache.invalidateQueries({ queryKey: [...scope, "customers"] });
        void cache.invalidateQueries({
          queryKey: [...scope, "customers-picker"],
        });
        void cache.invalidateQueries({
          queryKey: [...scope, "customer", saved.customerId],
        });
      }
      setPrepared(true);
    },
    onError: (error) => {
      if (error.message === "Save required") return;
      toast.error(
        t(
          error.message === "Association required"
            ? "associationRequired"
            : error.message === "Invalid association"
              ? "associationInvalid"
              : "mutationError",
        ),
      );
    },
    retry: false,
  });

  const locked = Boolean(initial.project?.archived || project.data?.archived);
  const formId = useId();

  return (
    <fieldset disabled={publicationBusy} className="min-w-0 space-y-7">
      <p role="status" className="text-xs text-muted-foreground">
        {t(`state${autosave.state[0].toUpperCase()}${autosave.state.slice(1)}`)}
      </p>

      <WorkspaceProgress
        current={2}
        previous={`/app/quotes/${initial.id}/edit`}
        busy={publicationBusy || mutation.isPending || autosave.isPending}
      />
      <WorkspaceStepHeading
        title={t(prepared ? "offerPrepared" : "prepareOffer")}
        description={t("preparationIntro")}
      >
        {autosave.hasUnsaved &&
          !associationDirty &&
          (!projectId || !recipient?.name) && (
            <Button
              type="button"
              variant="outline"
              disabled={
                locked ||
                autosave.isPending ||
                Boolean(autosave.recovery) ||
                autosave.state === SaveState.CONFLICT
              }
              onClick={() => void autosave.save()}
            >
              {t("saveDraft")}
            </Button>
          )}
        <Button
          type="submit"
          form={formId}
          disabled={
            locked ||
            mutation.isPending ||
            autosave.state === SaveState.CONFLICT ||
            autosave.isPending ||
            Boolean(autosave.recovery) ||
            Boolean(projectId && !project.data)
          }
        >
          {t("saveOffer")}
        </Button>
      </WorkspaceStepHeading>
      {(autosave.state === SaveState.FAILED ||
        autosave.state === SaveState.CONFLICT) && (
        <>
          <ErrorToast
            message={t(
              autosave.state === SaveState.CONFLICT
                ? "conflictMessage"
                : "saveFailed",
            )}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {autosave.state === SaveState.CONFLICT ? (
              <>
                <Button
                  variant="outline"
                  onClick={() =>
                    void autosave
                      .reviewLatest()
                      .catch(() => setSaveControlError(true))
                  }
                >
                  {t("reviewLatest")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    void autosave
                      .reload()
                      .catch(() => setSaveControlError(true))
                  }
                >
                  {t("discardAndReload")}
                </Button>
              </>
            ) : (
              <Button onClick={() => void autosave.save()}>
                {t("retrySave")}
              </Button>
            )}
          </div>
        </>
      )}
      {autosave.latest && (
        <section className="space-y-3 border p-4">
          <h2 className="font-semibold">{t("serverVersion")}</h2>
          <p>{autosave.latest.title}</p>
          <p className="whitespace-pre-line text-sm">
            {autosave.latest.description}
          </p>
          <Button onClick={() => void autosave.save({ resolveConflict: true })}>
            {t("saveReviewedChanges")}
          </Button>
        </section>
      )}
      {saveControlError && <ErrorToast message={t("mutationError")} />}
      {locked && (
        <p className="text-sm text-muted-foreground">{t("archivedProject")}</p>
      )}
      <div className="grid items-start gap-10 xl:grid-cols-2">
        <section className="space-y-7">
          <FormProvider {...autosave.form}>
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-semibold">
                {t("offer")}
              </h2>
              <WorkspaceField
                placeholder={t("placeholders.title")}
                name="title"
                label={t("offerTitle")}
                value={initial.title}
                disabled={locked}
                required
                highlightMissing
              />
              <WorkspaceSelect
                name="language"
                label={t("offerLanguage")}
                value={initial.language}
                disabled={locked}
                required
              >
                <WorkspaceOption value="de">{t("languageDe")}</WorkspaceOption>
                <WorkspaceOption value="en">{t("languageEn")}</WorkspaceOption>
              </WorkspaceSelect>
              <p className="text-xs text-muted-foreground">
                {t("manualLanguageHint")}
              </p>
            </div>
          </FormProvider>
          {autosave.recovery && (
            <div className="space-y-3 text-sm">
              {t("recoveryAvailable")}
              <Button onClick={autosave.restore}>{t("restoreRecovery")}</Button>
            </div>
          )}
          <FormProvider {...association}>
            <form
              id={formId}
              noValidate
              className="space-y-6"
              onSubmit={(event) => {
                event.preventDefault();
                mutation.mutate();
              }}
            >
              <section
                aria-labelledby={formId + "-project"}
                className="space-y-4 border-t pt-5"
              >
                <h2
                  id={formId + "-project"}
                  className="font-heading text-lg font-semibold"
                >
                  {t("project")}
                </h2>
                {!projectId && (
                  <>
                    <WorkspaceField
                      name="project.name"
                      label={t("name")}
                      placeholder={t("placeholders.project")}
                      required
                      disabled={locked || mutation.isPending}
                    />
                    <WorkspaceField
                      name="project.site"
                      label={t("site")}
                      placeholder={t("placeholders.site")}
                      disabled={locked || mutation.isPending}
                    />
                    <AssociationSeparator label={t("or")} />
                  </>
                )}
                <WorkspaceDirectorySelect
                  kind="projects"
                  organizationId={initial.organizationId}
                  selectedId={projectId}
                  selected={project.data}
                  placeholder={t("attachExistingProject")}
                  disabled={
                    locked ||
                    mutation.isPending ||
                    Boolean(projectId && project.isPending)
                  }
                  onSelected={(entity) => {
                    if ("site" in entity) {
                      cache.setQueryData(
                        [...scope, "project", entity.id],
                        entity,
                      );
                      setProjectId(entity.id);
                    }
                  }}
                />
                {projectId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={locked || mutation.isPending}
                    onClick={() => setProjectId(null)}
                  >
                    <Plus aria-hidden="true" />
                    {t("newProject")}
                  </Button>
                )}
              </section>

              <section
                aria-labelledby={formId + "-customer"}
                className="space-y-4 border-t pt-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id={formId + "-customer"}
                    className="font-heading text-lg font-semibold"
                  >
                    {t("customer")}
                  </h2>
                  {!newCustomer && initial.customerId && !customer && (
                    <Link
                      className="text-sm text-muted-foreground hover:underline"
                      href={`/app/customer-detail?id=${initial.customerId}`}
                    >
                      {t("viewOfferCustomer")}
                    </Link>
                  )}
                </div>
                {newCustomer && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <WorkspaceCustomerFields
                        namePrefix="customer."
                        disabled={locked || mutation.isPending}
                      />
                    </div>
                    <AssociationSeparator label={t("or")} />
                  </>
                )}
                <WorkspaceDirectorySelect
                  kind="customers"
                  organizationId={initial.organizationId}
                  selectedId={
                    newCustomer ? null : (customer?.id ?? initial.customerId)
                  }
                  selected={!newCustomer && recipient?.name ? recipient : null}
                  placeholder={t("attachExistingCustomer")}
                  projectCustomers={project.data?.customers}
                  disabled={locked || mutation.isPending}
                  onSelected={(entity) => {
                    if ("email" in entity) {
                      setCustomer(entity);
                      setNewCustomer(false);
                    }
                  }}
                />
                {!newCustomer && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={locked || mutation.isPending}
                    onClick={() => {
                      setCustomer(null);
                      setNewCustomer(true);
                    }}
                  >
                    <Plus aria-hidden="true" />
                    {t("customers.create")}
                  </Button>
                )}
              </section>
            </form>
          </FormProvider>
        </section>
        <section aria-label={t("offerPreview")} className="min-w-0 space-y-4">
          <h2 className="font-heading text-lg font-semibold">
            {t("offerPreview")}
          </h2>
          {business.data && branding.data ? (
            <OfferDocument
              document={{
                title: working.title ?? initial.title,
                site: !projectId
                  ? projectDraft.site
                  : projectId !== initial.projectId && project.data
                    ? project.data.site ||
                      (!initial.projectId ? (working.site ?? initial.site) : "")
                    : (working.site ?? initial.site),
                language: working.language ?? initial.language,
                lines: autosave.form.getValues("lines"),
                recipient: recipient?.name.trim() ? recipient : null,
                business: business.data,
                terms: branding.data.default_terms,
                footer: branding.data.footer_text,
                logoUrl: branding.data.logo_url,
                branding: {
                  layout: branding.data.document_layout,
                  primaryColor: branding.data.primary_color,
                  accentColor: branding.data.accent_color,
                  textColor: branding.data.text_color,
                  companyDetails: branding.data.company_details,
                },
              }}
            />
          ) : business.error || branding.error ? (
            <ErrorToast message={t("requestError")} />
          ) : (
            <Spinner />
          )}
        </section>
      </div>
      <WorkspacePublication
        id={initial.id}
        organizationId={initial.organizationId}
        version={working.version ?? initial.version}
        canPublish={!locked && initial.status === "prepared"}
        busy={
          associationDirty ||
          mutation.isPending ||
          autosave.hasUnsaved ||
          autosave.isPending ||
          Boolean(autosave.recovery)
        }
        onBusy={setPublicationBusy}
        onChanged={autosave.reload}
      />
      <WorkspaceNavigationGuard
        recoverable={!associationDirty}
        autosave={{
          ...autosave,
          hasUnsaved: autosave.hasUnsaved || associationDirty,
          save: associationDirty
            ? async () => {
                try {
                  await mutation.mutateAsync();
                  return true;
                } catch {
                  return false;
                }
              }
            : autosave.save,
        }}
      />
    </fieldset>
  );
}
