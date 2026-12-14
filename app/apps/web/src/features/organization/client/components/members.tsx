"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import {
  EditorSheetContent,
  EditorSheetHeader,
} from "@/components/ui/editor-sheet";
import { useT } from "@/i18n/use-t";
import { useFormat } from "@/i18n/use-format";

import { useListQuery } from "@/hooks/use-list-query";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import {
  CaretLeftIcon,
  CaretRightIcon,
  DotsThreeIcon,
} from "@phosphor-icons/react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Required } from "@/components/ui/required";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient } from "@/features/auth/client/auth-client";
import {
  PAGE_SIZE,
  assignableRoles,
  memberRoleFilters,
  invitationStatuses,
  type ListedMember,
} from "../member.types";
import { InviteMemberSchema } from "../member.schemas";
import {
  hasOrgRole,
  OrgRole,
  type AssignableOrgRole,
} from "@/features/auth/shared/org-role.types";
import { useDebounce } from "@/hooks/use-debounce";

function initials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase());

  return letters.join("") || "R";
}

function RoleBadge({ role }: { role: string }) {
  const t = useTranslations("quotes.team.roles");
  return (
    <span>
      {role
        .split(",")
        .map((value) => (t.has(value.trim()) ? t(value.trim()) : value.trim()))
        .join(", ")}
    </span>
  );
}

function statusLabel(status: string) {
  return (
    invitationStatuses.find((item) => item.value === status)?.label ?? status
  );
}

function StatusBadge({ status }: { status: string }) {
  const t = useT();
  return <Badge variant="secondary">{t.dynamic(statusLabel(status))}</Badge>;
}

function byNewest<T extends { createdAt: Date | string }>(items: T[]) {
  return [...items].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

function pageList(page: number, pages: number) {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, index) => index + 1);
  }

  const items: Array<number | "ellipsis"> = [1];

  if (page > 3) {
    items.push("ellipsis");
  }

  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);

  for (let number = start; number <= end; number += 1) {
    items.push(number);
  }

  if (page < pages - 2) {
    items.push("ellipsis");
  }

  items.push(pages);
  return items;
}

function TablePager({
  page,
  total,
  onPageChange,
}: {
  page: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const t = useT();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        {total === 0
          ? t("app.features.organization.members.showing0")
          : t("app.features.organization.members.showing", {
              start,
              end,
              total,
            })}
      </p>
      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={page <= 1}
              aria-label={t("app.features.organization.members.previousPage")}
              onClick={() => onPageChange(page - 1)}
            >
              <CaretLeftIcon />
            </Button>
          </PaginationItem>
          {pageList(page, total === 0 ? 1 : pages).map((item, index) =>
            item === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <Button
                  type="button"
                  variant={item === page ? "outline" : "ghost"}
                  size="icon"
                  aria-current={item === page ? "page" : undefined}
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={page >= pages || total === 0}
              aria-label={t("app.features.organization.members.nextPage")}
              onClick={() => onPageChange(page + 1)}
            >
              <CaretRightIcon />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

async function loadMembers({
  organizationId,
  page,
  role,
  email,
  signal,
}: {
  signal: AbortSignal;
  organizationId: string;
  page: number;
  role: (typeof memberRoleFilters)[number]["value"];
  email: string;
}) {
  const emailOn = email.length > 0;
  const queried = await authClient.organization.listMembers(
    {
      query: {
        organizationId,
        limit: emailOn ? 100 : PAGE_SIZE,
        offset: emailOn ? 0 : (page - 1) * PAGE_SIZE,
        sortBy: "createdAt",
        sortDirection: "desc",
        ...(emailOn
          ? {
              filterField: "email",
              filterOperator: "contains" as const,
              filterValue: email,
            }
          : role !== "all"
            ? {
                filterField: "role",
                filterOperator: "eq" as const,
                filterValue: role,
              }
            : {}),
      },
    },
    { signal },
  );

  if (queried.error && emailOn) {
    const all = await authClient.organization.listMembers(
      {
        query: {
          organizationId,
          limit: 100,
          offset: 0,
          sortBy: "createdAt",
          sortDirection: "desc",
        },
      },
      { signal },
    );

    if (all.error || !all.data) {
      return {
        members: [] as ListedMember[],
        total: 0,
        error:
          all.error?.message ??
          "app.features.organization.members.couldNotLoadMembers",
      };
    }

    const matched = all.data.members.filter((member) => {
      const emailMatches = member.user.email
        .toLowerCase()
        .includes(email.toLowerCase());
      return (
        emailMatches && (role === "all" || hasOrgRole(member.role, [role]))
      );
    });

    return {
      members: matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: matched.length,
      error: null,
    };
  }

  if (queried.error || !queried.data) {
    return {
      members: [] as ListedMember[],
      total: 0,
      error:
        queried.error?.message ??
        "app.features.organization.members.couldNotLoadMembers",
    };
  }

  if (emailOn && role !== "all") {
    const matched = queried.data.members.filter((member) =>
      hasOrgRole(member.role, [role]),
    );
    return {
      members: matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: matched.length,
      error: null,
    };
  }

  if (emailOn) {
    const matched = queried.data.members;
    return {
      members: matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: queried.data.total,
      error: null,
    };
  }

  return {
    members: queried.data.members,
    total: queried.data.total,
    error: null,
  };
}

async function loadFilteredMembers(
  input: Omit<Parameters<typeof loadMembers>[0], "role"> & { role: string[] },
) {
  const roles = memberRoleFilters.filter(
    (item) => item.value !== "all" && input.role.includes(item.value),
  );
  if (!roles.length) return loadMembers({ ...input, role: "all" });
  const results = await Promise.all(
    roles.flatMap((role) =>
      Array.from({ length: input.page }, (_, index) =>
        loadMembers({ ...input, role: role.value, page: index + 1 }),
      ),
    ),
  );
  const members = byNewest(results.flatMap((result) => result.members));
  return {
    members: members.slice(
      (input.page - 1) * PAGE_SIZE,
      input.page * PAGE_SIZE,
    ),
    total: results
      .filter((_, index) => index % input.page === 0)
      .reduce((sum, result) => sum + result.total, 0),
    error: results.find((result) => result.error)?.error ?? null,
  };
}
export function OrganizationMembers() {
  const { date: formatDate } = useFormat();
  const t = useT();
  const validation = useTranslations("quotes");
  const cache = useQueryClient();
  const [invalidInvite, setInvalidInvite] = useState(false);
  const { data: organization, isPending } = authClient.useActiveOrganization();
  const { data: memberRole } = authClient.useActiveMemberRole();
  const canManage = hasOrgRole(memberRole?.role, [
    OrgRole.OWNER,
    OrgRole.ADMIN,
  ]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableOrgRole>(OrgRole.MEMBER);
  const [pending, setPending] = useState(false);
  const {
    search: memberEmail,
    setSearch: setMemberEmail,
    page: memberPage,
    setPage: setMemberPage,
    stage: roleFilter,
    setStage: setRoleFilter,
  } = useListQuery("members-", []);
  const {
    search: invitationEmail,
    setSearch: setInvitationEmail,
    page: invitationPage,
    setPage: setInvitationPage,
    status: statusFilter,
    setStatus: setStatusFilter,
  } = useListQuery("invitations-", []);
  const debouncedMemberEmail = useDebounce(memberEmail.trim());
  const debouncedInvitationEmail = useDebounce(invitationEmail.trim());

  const invitationNeedle = debouncedInvitationEmail.toLowerCase();
  const invitations = byNewest(
    (organization?.invitations ?? []).filter((invitation) => {
      const statusMatches =
        !statusFilter.length || statusFilter.includes(invitation.status);
      const emailMatches =
        !invitationNeedle ||
        invitation.email.toLowerCase().includes(invitationNeedle);
      return statusMatches && emailMatches;
    }),
  );
  const invitationPages = Math.max(
    1,
    Math.ceil(invitations.length / PAGE_SIZE),
  );
  const safeInvitationPage = Math.min(invitationPage, invitationPages);

  const visibleInvitations = invitations.slice(
    (safeInvitationPage - 1) * PAGE_SIZE,
    safeInvitationPage * PAGE_SIZE,
  );

  const memberQuery = useQuery({
    queryKey: [
      "team",
      organization?.id,
      "members",
      memberPage,
      roleFilter,
      debouncedMemberEmail,
    ],
    enabled: Boolean(organization?.id),
    queryFn: async ({ signal }) => {
      const result = await loadFilteredMembers({
        organizationId: organization?.id || "",
        page: memberPage,
        role: roleFilter,
        email: debouncedMemberEmail,
        signal,
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  const memberRows = memberQuery.data?.members ?? [];
  const memberTotal = memberQuery.data?.total ?? 0;
  const membersLoading = memberQuery.isPending;

  async function invite(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = InviteMemberSchema.safeParse({ email, role });
    setInvalidInvite(!parsed.success);
    if (!parsed.success) return;
    setPending(true);
    const { error } = await authClient.organization.inviteMember({
      email: parsed.data.email,
      role: parsed.data.role,
      organizationId: organization?.id,
    });
    setPending(false);

    if (error) {
      toast.error(
        t.dynamic(
          error.message ??
            "app.features.organization.members.couldNotSendInvitation",
        ),
        {
          id: "organization",
        },
      );
      return;
    }

    setEmail("");
    setRole(OrgRole.MEMBER);
    setInviteOpen(false);
    toast.success(t("app.features.organization.members.invitationSent"), {
      id: "organization",
    });
  }

  if (isPending) {
    return <Spinner />;
  }

  if (!organization) {
    return null;
  }

  return (
    <div className="workspace-team relative flex flex-col gap-10">
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">
            {t("quotes.team.title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("quotes.team.description")}
          </p>
        </div>
        {canManage ? (
          <Sheet
            open={inviteOpen}
            onOpenChange={(open) => {
              setInviteOpen(open);
              if (!open) {
                setEmail("");
                setInvalidInvite(false);
                setRole(OrgRole.MEMBER);
              }
            }}
          >
            <SheetTrigger render={<Button size="lg" />}>
              {t("app.features.organization.members.addMember")}
            </SheetTrigger>
            <EditorSheetContent>
              <EditorSheetHeader>
                <SheetTitle>
                  {t("app.features.organization.members.invite")}
                </SheetTitle>
              </EditorSheetHeader>
              <form
                noValidate
                onSubmit={invite}
                className="flex flex-col gap-4"
              >
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="invite-email">
                      <Required
                        text={t("app.features.auth.forgot-password-form.email")}
                      />
                    </FieldLabel>
                    <Input
                      id="invite-email"
                      aria-invalid={invalidInvite}
                      aria-describedby={
                        invalidInvite ? "invite-email-error" : undefined
                      }
                      disabled={pending}
                      type="email"
                      placeholder={t(
                        "app.features.auth.forgot-password-form.maxMustermannExampleCom",
                      )}
                      required
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setInvalidInvite(false);
                      }}
                    />
                    {invalidInvite && (
                      <FieldError id="invite-email-error">
                        {validation("invalid")}
                      </FieldError>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="invite-role">
                      <Required
                        text={t("app.features.organization.members.role")}
                      />
                    </FieldLabel>
                    <Select
                      value={role}
                      onValueChange={(value) => {
                        if (
                          value === OrgRole.MEMBER ||
                          value === OrgRole.ADMIN
                        ) {
                          setRole(value);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="invite-role"
                        className="w-full"
                        aria-required="true"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {assignableRoles.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {t.dynamic(item.label)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
                <SheetFooter className="p-0">
                  <Button type="submit" disabled={pending || !email.trim()}>
                    {pending ? <Spinner data-icon="inline-start" /> : null}
                    {t("app.features.organization.members.invite")}
                  </Button>
                </SheetFooter>
              </form>
            </EditorSheetContent>
          </Sheet>
        ) : null}
      </header>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-lg font-semibold">
            {t("app.features.organization.billing.members")}
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              className="w-full sm:w-80"
              value={memberEmail}
              placeholder={t("app.features.organization.members.searchByEmail")}
              onChange={(event) => {
                setMemberEmail(event.target.value);
                setMemberPage(1);
              }}
              aria-label={t("app.features.organization.members.searchByEmail2")}
            />
            <MultiSelectFilter
              label={t("app.features.organization.members.allRoles")}
              value={roleFilter}
              onChange={(value) => {
                setRoleFilter(value);
                setMemberPage(1);
              }}
              options={memberRoleFilters
                .filter((item) => item.value !== "all")
                .map((item) => ({
                  value: item.value,
                  label: t.dynamic(item.label),
                }))}
            />
          </div>
        </div>
        <div className="workshop-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  {t("app.features.auth.sign-up-form.name")}
                </TableHead>
                <TableHead>
                  {t("app.features.organization.members.role")}
                </TableHead>
                <TableHead>
                  {t("app.features.organization.members.joined")}
                </TableHead>
                {canManage ? <TableHead className="w-12" /> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersLoading ? (
                <TableRow>
                  <TableCell colSpan={canManage ? 4 : 3}>
                    <Spinner />
                  </TableCell>
                </TableRow>
              ) : null}
              {memberQuery.isError && (
                <TableRow>
                  <TableCell colSpan={canManage ? 4 : 3}>
                    <ErrorToast
                      message={t(
                        "app.features.organization.members.couldNotLoadMembers",
                      )}
                    />
                    <Button
                      variant="outline"
                      onClick={() => void memberQuery.refetch()}
                    >
                      {t("app.common.actions.retry")}
                    </Button>
                  </TableCell>
                </TableRow>
              )}
              {!membersLoading &&
              !memberQuery.isError &&
              memberRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 4 : 3}
                    className="text-muted-foreground"
                  >
                    {t("app.features.organization.members.noMembers")}
                  </TableCell>
                </TableRow>
              ) : null}
              {!membersLoading
                ? memberRows.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>
                              {initials(
                                member.user.name ||
                                  t(
                                    "app.features.organization.members.workspaceUser",
                                  ),
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex min-w-0 flex-col">
                            <Link
                              href={`/app/member-detail?id=${member.id}`}
                              className="truncate font-medium hover:underline"
                            >
                              {member.user.name ||
                                t(
                                  "app.features.organization.members.workspaceUser",
                                )}
                            </Link>
                            <span className="truncate text-muted-foreground">
                              {member.user.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={member.role} />
                      </TableCell>
                      <TableCell>{formatDate(member.createdAt)}</TableCell>
                      {canManage ? (
                        <TableCell className="text-right">
                          {hasOrgRole(member.role, [OrgRole.OWNER]) ? null : (
                            <MemberActions
                              memberId={member.id}
                              name={
                                member.user.name ||
                                t(
                                  "app.features.organization.members.workspaceUser",
                                )
                              }
                              email={member.user.email}
                              role={member.role}
                              organizationId={organization.id}
                              onChanged={() => {
                                setMemberPage(1);
                                void cache.invalidateQueries({
                                  queryKey: ["team", organization.id],
                                });
                              }}
                            />
                          )}
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))
                : null}
            </TableBody>
          </Table>
        </div>
        <TablePager
          page={memberPage}
          total={memberTotal}
          onPageChange={(page) => {
            setMemberPage(page);
          }}
        />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-lg font-semibold">
            {t("app.features.organization.members.invitations")}
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              className="w-full sm:w-80"
              value={invitationEmail}
              placeholder={t("app.features.organization.members.searchByEmail")}
              onChange={(event) => {
                setInvitationEmail(event.target.value);
                setInvitationPage(1);
              }}
              aria-label={t("app.features.organization.members.searchByEmail2")}
            />
            <MultiSelectFilter
              label={t("app.features.organization.members.allStatuses")}
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setInvitationPage(1);
              }}
              options={invitationStatuses
                .filter((item) => item.value !== "all")
                .map((item) => ({
                  value: item.value,
                  label: t.dynamic(item.label),
                }))}
            />
          </div>
        </div>
        <div className="workshop-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  {t("app.features.auth.forgot-password-form.email")}
                </TableHead>
                <TableHead>
                  {t("app.features.organization.members.role")}
                </TableHead>
                <TableHead>
                  {t("app.features.organization.billing.status")}
                </TableHead>
                <TableHead>
                  {t("app.features.organization.members.invited")}
                </TableHead>
                {canManage ? <TableHead className="w-12" /> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleInvitations.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 5 : 4}
                    className="text-muted-foreground"
                  >
                    {t("app.features.organization.members.noInvitations")}
                  </TableCell>
                </TableRow>
              ) : null}
              {visibleInvitations.map((invitation) => (
                <TableRow key={invitation.id}>
                  <TableCell>
                    <span className="font-medium">{invitation.email}</span>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={invitation.role ?? OrgRole.MEMBER} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={invitation.status} />
                  </TableCell>
                  <TableCell>{formatDate(invitation.createdAt)}</TableCell>
                  {canManage ? (
                    <TableCell className="text-right">
                      {invitation.status === "pending" ? (
                        <InvitationActions
                          invitationId={invitation.id}
                          email={invitation.email}
                        />
                      ) : null}
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <TablePager
          page={safeInvitationPage}
          total={invitations.length}
          onPageChange={setInvitationPage}
        />
      </div>
    </div>
  );
}

function MemberActions({
  memberId,
  name,
  email,
  role,
  organizationId,
  onChanged,
}: {
  memberId: string;
  name: string;
  email: string;
  role: string;
  organizationId: string;
  onChanged: () => void;
}) {
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [nextRole, setNextRole] = useState<AssignableOrgRole>(
    hasOrgRole(role, [OrgRole.ADMIN]) ? OrgRole.ADMIN : OrgRole.MEMBER,
  );
  const [pending, setPending] = useState(false);

  async function saveRole(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const { error } = await authClient.organization.updateMemberRole({
      memberId,
      role: nextRole,
      organizationId,
    });
    setPending(false);

    if (error) {
      toast.error(
        t.dynamic(
          error.message ??
            "app.features.organization.members.couldNotUpdateRole",
        ),
        {
          id: "organization",
        },
      );
      return;
    }

    setRoleOpen(false);
    onChanged();
  }

  async function removeMember() {
    setPending(true);
    const { error } = await authClient.organization.removeMember({
      memberIdOrEmail: memberId,
      organizationId,
    });
    setPending(false);

    if (error) {
      toast.error(
        t.dynamic(
          error.message ??
            "app.features.organization.members.couldNotRemoveMember",
        ),
        {
          id: "organization",
        },
      );
      return;
    }

    setRemoveOpen(false);
    onChanged();
    toast.success(t("app.features.organization.members.memberRemoved"), {
      id: "organization",
    });
  }

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger render={<Button variant="ghost" size="icon" />}>
          <DotsThreeIcon />
          <span className="sr-only">
            {t("app.features.organization.members.actions")}
          </span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-40 gap-1 p-1">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => {
              setNextRole(
                hasOrgRole(role, [OrgRole.ADMIN])
                  ? OrgRole.ADMIN
                  : OrgRole.MEMBER,
              );
              setMenuOpen(false);
              setRoleOpen(true);
            }}
          >
            {t("app.features.organization.members.changeRole")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start text-destructive"
            onClick={() => {
              setMenuOpen(false);
              setRemoveOpen(true);
            }}
          >
            {t("app.features.organization.members.remove")}
          </Button>
        </PopoverContent>
      </Popover>
      <Sheet open={roleOpen} onOpenChange={setRoleOpen}>
        <EditorSheetContent>
          <EditorSheetHeader>
            <SheetTitle>
              {t("app.features.organization.members.changeRole")}
            </SheetTitle>
          </EditorSheetHeader>
          <form onSubmit={saveRole} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-member-role">
                  <Required
                    text={t("app.features.organization.members.role")}
                  />
                </FieldLabel>
                <Select
                  value={nextRole}
                  onValueChange={(value) => {
                    if (value === OrgRole.MEMBER || value === OrgRole.ADMIN) {
                      setNextRole(value);
                    }
                  }}
                >
                  <SelectTrigger
                    id="edit-member-role"
                    className="w-full"
                    aria-required="true"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {assignableRoles.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {t.dynamic(item.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <SheetFooter className="p-0">
              <Button type="submit" disabled={pending}>
                {pending ? <Spinner data-icon="inline-start" /> : null}
                {t("app.common.actions.save")}
              </Button>
            </SheetFooter>
          </form>
        </EditorSheetContent>
      </Sheet>
      <AlertDialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("app.features.organization.members.remove")}
              {name}
            </AlertDialogTitle>
            <AlertDialogDescription>{email}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("app.common.actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() => void removeMember()}
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {t("app.features.organization.members.remove")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function InvitationActions({
  invitationId,
  email,
}: {
  invitationId: string;
  email: string;
}) {
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function cancelInvitation() {
    setPending(true);
    const { error } = await authClient.organization.cancelInvitation({
      invitationId,
    });
    setPending(false);

    if (error) {
      toast.error(
        t.dynamic(
          error.message ??
            "app.features.organization.members.couldNotCancelInvitation",
        ),
        {
          id: "organization",
        },
      );
      return;
    }

    setCancelOpen(false);
    toast.success(t("app.features.organization.members.invitationCanceled"), {
      id: "organization",
    });
  }

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger render={<Button variant="ghost" size="icon" />}>
          <DotsThreeIcon />
          <span className="sr-only">
            {t("app.features.organization.members.actions")}
          </span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-40 gap-1 p-1">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start text-destructive"
            onClick={() => {
              setMenuOpen(false);
              setCancelOpen(true);
            }}
          >
            {t("app.common.actions.cancel")}
          </Button>
        </PopoverContent>
      </Popover>
      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("app.features.organization.members.cancelInvitation")}
            </AlertDialogTitle>
            <AlertDialogDescription>{email}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("app.common.actions.back")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() => void cancelInvitation()}
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {t("app.common.actions.cancel")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
