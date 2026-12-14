"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { toast } from "sonner";
import { changedFields } from "@/lib/changed-fields";
import { stringify } from "qs-esm";

import Link from "next/link";
import { SettingsSection } from "@/features/settings/client/components/settings-section";
import { ChevronRight, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import {
  UpdateCustomerDtoSchema,
  CustomerPageResponseDtoSchema,
  CustomerResponseDtoSchema,
  ProjectInputDtoSchema,
  ProjectPageResponseDtoSchema,
  ProjectResponseDtoSchema,
  UpdateProjectDtoSchema,
} from "@/generated/api.schemas";
import { authClient } from "@/features/auth/client/auth-client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  EditorSheetContent,
  EditorSheetHeader,
} from "@/components/ui/editor-sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCursorListQuery } from "@/hooks/use-cursor-list-query";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest, workspaceMutation } from "@/lib/workspace-api";
import type {
  WorkspaceCustomer,
  WorkspaceSelectionEntry,
} from "../workspace.types";
import { WorkspaceBulkActions } from "./workspace-bulk-actions";
import { WorkspaceForm, WorkspaceField } from "@/components/ui/workspace-form";
import {
  WorkspaceCustomerFields,
  customerCreateBody,
  customerCreateForm,
} from "./workspace-customer-fields";
import { WorkspaceProjectCustomers } from "./workspace-project-customers";
import { WorkspaceOffers } from "./workspace-offers";
import { WorkspaceRelatedProjects } from "./workspace-related-projects";

export function WorkspaceDirectory({
  kind,
  id,
}: {
  kind: "customers" | "projects";
  id?: string;
}) {
  const t = useTranslations("quotes");
  const router = useRouter();
  const client = useQueryClient();
  const { data: organization } = authClient.useActiveOrganization();
  const { search, setSearch, window, next, previous, status, setStatus } =
    useCursorListQuery();
  const [dialog, setDialog] = useState<"create" | "edit" | "delete" | null>(
    null,
  );
  const debounced = useDebounce(search);
  const [selected, setSelected] = useState<WorkspaceSelectionEntry[]>([]);
  const scope = ["workspace", organization?.id];
  const filters = {
    search: debounced,
    status: "all",
    where: {
      archived: {
        in: status.length
          ? status.map((value) => value === "archived")
          : [false, true],
      },
    },
    ...window,
  };
  const customerPage = useQuery({
    queryKey: [...scope, "customers", filters],
    queryFn: ({ signal }) =>
      workspaceRequest(
        `customers?${stringify(filters)}`,
        CustomerPageResponseDtoSchema,
        { signal },
      ),
    enabled: kind === "customers" && !id && Boolean(organization?.id),
  });
  const projectPage = useQuery({
    queryKey: [...scope, "projects", filters],
    queryFn: ({ signal }) =>
      workspaceRequest(
        `projects?${stringify(filters)}`,
        ProjectPageResponseDtoSchema,
        { signal },
      ),
    enabled: kind === "projects" && !id && Boolean(organization?.id),
  });
  const detailCustomer = useQuery({
    queryKey: [...scope, "customer", id],
    queryFn: ({ signal }) =>
      workspaceRequest(`customers/${id}`, CustomerResponseDtoSchema, {
        signal,
      }),
    enabled: kind === "customers" && Boolean(id) && Boolean(organization?.id),
  });
  const detailProject = useQuery({
    queryKey: [...scope, "project", id],
    queryFn: ({ signal }) =>
      workspaceRequest(`projects/${id}`, ProjectResponseDtoSchema, { signal }),
    enabled: kind === "projects" && Boolean(id) && Boolean(organization?.id),
  });
  const mutation = useMutation({
    mutationFn: ({
      path,
      method,
      body,
    }: {
      path: string;
      method: string;
      body: unknown;
    }) => workspaceMutation(path, method, body),
    onSuccess: () => {
      setDialog(null);
      void client.invalidateQueries({ queryKey: scope });
    },
    onError: () => toast.error(t("mutationError")),
  });
  const row = kind === "customers" ? detailCustomer.data : detailProject.data;
  const listing = kind === "customers" ? customerPage.data : projectPage.data;
  const toggle = (entry: WorkspaceSelectionEntry, checked: boolean) =>
    setSelected((current) =>
      checked
        ? [
            ...current.filter((value) => value.id !== entry.id),
            { id: entry.id, version: entry.version },
          ]
        : current.filter((value) => value.id !== entry.id),
    );
  const queryError =
    kind === "customers"
      ? id
        ? detailCustomer.error
        : customerPage.error
      : id
        ? detailProject.error
        : projectPage.error;
  const contact = (c: WorkspaceCustomer) =>
    c.name + " · " + (c.email || t("noEmail"));
  const changeArchive = () => {
    if (row)
      mutation.mutate({
        path: `${kind}/${row.id}/archive`,
        method: "PATCH",
        body: { version: row.version, archived: !row.archived },
      });
  };
  const Panel = dialog === "delete" ? Dialog : Sheet;
  const PanelContent = dialog === "delete" ? DialogContent : EditorSheetContent;
  const PanelHeader = dialog === "delete" ? DialogHeader : EditorSheetHeader;
  const PanelTitle = dialog === "delete" ? DialogTitle : SheetTitle;
  const PanelDescription =
    dialog === "delete" ? DialogDescription : SheetDescription;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">
            {id ? row?.name || t("loading.options") : t(kind + ".title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(kind + ".description")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {id ? (
            <>
              <Button
                variant="outline"
                onClick={() => setDialog("edit")}
                disabled={!row || (kind === "projects" && row.archived)}
              >
                {t("edit")}
              </Button>
            </>
          ) : (
            <Button
              disabled={!organization?.id}
              onClick={() => setDialog("create")}
            >
              <Plus aria-hidden="true" />
              {t(kind + ".create")}
            </Button>
          )}
        </div>
      </header>
      {queryError && <ErrorToast message={t("requestError")} />}
      {!id ? (
        <>
          <div className="workspace-list-filters workspace-directory-filters">
            <div className="workspace-search">
              <Search aria-hidden="true" />
              <Input
                type="search"
                aria-label={t("search")}
                placeholder={t(kind + ".search")}
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSelected([]);
                }}
              />
            </div>
            <div>
              <MultiSelectFilter
                label={t(kind + ".status")}
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setSelected([]);
                }}
                options={[
                  { value: "active", label: t("active") },
                  { value: "archived", label: t("archived") },
                ]}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={
                  !listing?.pagination.previous_cursor || search !== debounced
                }
                onClick={() => {
                  setSelected([]);
                  previous(listing?.pagination.previous_cursor ?? null);
                }}
              >
                {t("back")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={
                  !listing?.pagination.next_cursor || search !== debounced
                }
                onClick={() => {
                  setSelected([]);
                  next(listing?.pagination.next_cursor ?? null);
                }}
              >
                {t("next")}
              </Button>
            </div>
            <span>
              {listing?.pagination.total_count ?? 0} {t(kind + ".noun")}
            </span>
          </div>
          <WorkspaceBulkActions
            resource={kind}
            entries={selected}
            onComplete={() => setSelected([])}
          />
          <Table className="workspace-list-table workspace-directory-table">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label={t("selectPage")}
                    disabled={!listing?.data.length}
                    checked={
                      Boolean(listing?.data.length) &&
                      listing?.data.every((value) =>
                        selected.some((entry) => entry.id === value.id),
                      )
                    }
                    onCheckedChange={(checked) =>
                      setSelected(
                        checked
                          ? listing?.data.map((value) => ({
                              id: value.id,
                              version: value.version,
                            })) || []
                          : [],
                      )
                    }
                  />
                </TableHead>
                <TableHead>{t("name")}</TableHead>
                <TableHead>
                  {kind === "customers" ? t("contact") : t("customer")}
                </TableHead>
                <TableHead>
                  {kind === "customers" ? t("address") : t("site")}
                </TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">{t("actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kind === "customers"
                ? customerPage.data?.data.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <Checkbox
                          aria-label={t("selectRow", { name: c.name })}
                          checked={selected.some((entry) => entry.id === c.id)}
                          onCheckedChange={(checked) =>
                            toggle(c, checked === true)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Link
                          className="font-medium hover:underline"
                          href={"/app/customer-detail?id=" + c.id}
                        >
                          {contact(c)}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {t(c.type === "company" ? "company" : "person")}
                        </p>
                      </TableCell>
                      <TableCell>{c.phone || "—"}</TableCell>
                      <TableCell className="whitespace-normal">
                        {c.address || "—"}
                      </TableCell>
                      <TableCell className="workspace-row-end">
                        <Link
                          href={"/app/customer-detail?id=" + c.id}
                          aria-label={t("openDetails", { name: c.name })}
                        >
                          <ChevronRight aria-hidden="true" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                : projectPage.data?.data.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <Checkbox
                          aria-label={t("selectRow", { name: p.name })}
                          checked={selected.some((entry) => entry.id === p.id)}
                          onCheckedChange={(checked) =>
                            toggle(p, checked === true)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Link
                          className="font-medium hover:underline"
                          href={"/app/project-detail?id=" + p.id}
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {p.quoteCount} {t("quotes")}
                        </p>
                      </TableCell>
                      <TableCell>
                        {p.customers
                          .map((customer) => customer.name)
                          .join(", ") || "—"}
                      </TableCell>
                      <TableCell>{p.site || "—"}</TableCell>
                      <TableCell className="workspace-row-end">
                        <Link
                          href={"/app/project-detail?id=" + p.id}
                          aria-label={t("openDetails", { name: p.name })}
                        >
                          <ChevronRight aria-hidden="true" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
          {listing?.data.length === 0 && (
            <div className="workspace-empty">
              <h2>{t(kind + ".emptyTitle")}</h2>
              <p>{t(kind + ".empty")}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatus(["active"]);
                  setSelected([]);
                }}
              >
                {t("resetFilters")}
              </Button>
              <Button
                disabled={!organization?.id}
                onClick={() => setDialog("create")}
              >
                {t(kind + ".create")}
              </Button>
            </div>
          )}
        </>
      ) : (
        row && (
          <SettingsSection
            title={t(kind === "customers" ? "contact" : "project")}
            description={t(kind + ".description")}
          >
            <dl className="workspace-details text-sm">
              {kind === "customers" ? (
                <>
                  <div>
                    <dt>{t("email")}</dt>
                    <dd>{detailCustomer.data?.email || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("phone")}</dt>
                    <dd>{detailCustomer.data?.phone || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("address")}</dt>
                    <dd className="whitespace-pre-line">
                      {detailCustomer.data?.address || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("vatId")}</dt>
                    <dd>{detailCustomer.data?.vatId || "—"}</dd>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <dt>{t("customers.title")}</dt>
                    <dd>
                      {detailProject.data?.customers.length
                        ? detailProject.data.customers.map((customer) => (
                            <Link
                              key={customer.id}
                              className="block hover:underline"
                              href={"/app/customer-detail?id=" + customer.id}
                            >
                              {contact(customer)}
                            </Link>
                          ))
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("site")}</dt>
                    <dd>{detailProject.data?.site || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("status")}</dt>
                    <dd>{row.archived ? t("archived") : t("active")}</dd>
                  </div>
                </>
              )}
            </dl>
          </SettingsSection>
        )
      )}
      {id && row && (
        <>
          {kind === "customers" && <WorkspaceRelatedProjects customerId={id} />}
          <WorkspaceOffers
            key={`${kind}:${id}`}
            embedded
            customerId={kind === "customers" ? id : undefined}
            projectId={kind === "projects" ? id : undefined}
          />
        </>
      )}
      {id && row && (
        <SettingsSection title={t("status")}>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {row.archived ? t("archived") : t("active")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={changeArchive}
                disabled={!row || mutation.isPending}
              >
                {row?.archived ? t("restore") : t("archive")}
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDialog("delete")}
                disabled={!row}
              >
                {t("delete")}
              </Button>
            </div>
          </div>
        </SettingsSection>
      )}
      <Panel
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialog(null);
          }
        }}
      >
        <PanelContent>
          <PanelHeader>
            <PanelTitle>
              {dialog === "delete"
                ? t("confirmDelete")
                : t(kind + (dialog === "edit" ? ".edit" : ".create"))}
            </PanelTitle>
            <PanelDescription>
              {dialog === "delete" && kind === "projects"
                ? t("cascadeWarning")
                : t(kind + ".description")}
            </PanelDescription>
          </PanelHeader>
          {dialog === "delete" ? (
            <Button
              variant="destructive"
              disabled={mutation.isPending || !row}
              onClick={() => {
                if (!row) return;
                mutation.mutate(
                  {
                    path: kind + "/" + row.id,
                    method: "DELETE",
                    body: {
                      version: row.version,
                    },
                  },
                  {
                    onSuccess: () => {
                      router.push(
                        "/app/" +
                          (kind === "customers" ? "customers" : "projects"),
                      );
                    },
                  },
                );
              }}
            >
              {t("deletePermanently")}
            </Button>
          ) : (
            dialog && (
              <WorkspaceForm
                key={dialog + (row?.version || "new")}
                schema={
                  kind === "customers"
                    ? dialog === "edit"
                      ? UpdateCustomerDtoSchema
                      : customerCreateForm
                    : dialog === "edit"
                      ? UpdateProjectDtoSchema
                      : ProjectInputDtoSchema
                }
                values={
                  dialog === "edit" ? { version: row?.version } : undefined
                }
                pending={mutation.isPending}
                onValid={(body) =>
                  mutation.mutate({
                    path: kind + (dialog === "edit" ? "/" + id : ""),
                    method: dialog === "edit" ? "PATCH" : "POST",
                    body:
                      dialog === "edit"
                        ? {
                            ...changedFields(
                              body,
                              kind === "projects"
                                ? {
                                    ...row,
                                    customerIds:
                                      detailProject.data?.customers.map(
                                        (customer) => customer.id,
                                      ),
                                  }
                                : (row ?? {}),
                            ),
                            version: body.version,
                          }
                        : kind === "customers"
                          ? customerCreateBody(body)
                          : body,
                  })
                }
              >
                {kind === "customers" ? (
                  <WorkspaceCustomerFields
                    customer={
                      dialog === "edit" ? detailCustomer.data : undefined
                    }
                  />
                ) : (
                  <>
                    <WorkspaceField
                      placeholder={t("placeholders.project")}
                      name="name"
                      label={t("name")}
                      value={dialog === "edit" ? row?.name : ""}
                      required
                    />
                    <WorkspaceProjectCustomers
                      value={
                        dialog === "edit"
                          ? detailProject.data?.customers.map(
                              (customer) => customer.id,
                            )
                          : []
                      }
                    />
                    <WorkspaceField
                      placeholder={t("placeholders.site")}
                      name="site"
                      label={t("site")}
                      value={dialog === "edit" ? detailProject.data?.site : ""}
                    />
                  </>
                )}
              </WorkspaceForm>
            )
          )}
        </PanelContent>
      </Panel>
    </div>
  );
}
