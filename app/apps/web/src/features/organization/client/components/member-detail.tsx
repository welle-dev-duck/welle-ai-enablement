"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import Link from "next/link";
import { useCursorListQuery } from "@/hooks/use-cursor-list-query";
import { memberActivityLink } from "@/starter/workspace-navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { authClient } from "@/features/auth/client/auth-client";
import { hasOrgRole, OrgRole } from "@/features/auth/shared/org-role.types";
import { MemberActivityPageResponseDtoSchema } from "@/generated/api.schemas";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { workspaceRequest } from "@/lib/workspace-api";
import {
  WorkspaceForm,
  WorkspaceOption,
  WorkspaceSelect,
} from "@/components/ui/workspace-form";
import { MemberActivityKeys } from "../member.types";

import { MemberRoleSchema } from "../member.schemas";
export function MemberDetail({ id }: { id: string }) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const router = useRouter();
  const cache = useQueryClient();
  const { data: organization } = authClient.useActiveOrganization();
  const { data: activeRole } = authClient.useActiveMemberRole();
  const { search, setSearch, window, next, previous } = useCursorListQuery(
    "activity-",
    [],
  );
  const [removeOpen, setRemoveOpen] = useState(false);
  const debounced = useDebounce(search);
  const scope = ["team", organization?.id];
  const member = useQuery({
    queryKey: [...scope, "member", id],
    queryFn: async ({ signal }) => {
      const result = await authClient.organization.listMembers(
        {
          query: {
            organizationId: organization?.id,
            filterField: "id",
            filterOperator: "eq",
            filterValue: id,
            limit: 1,
          },
        },
        { signal },
      );
      if (result.error) throw new Error(result.error.message);
      const subject = result.data?.members.find((member) => member.id === id);
      if (!subject) throw new Error(t("requestError"));
      return {
        id: subject.id,
        userId: subject.userId,
        name: subject.user.name,
        email: subject.user.email,
        role: subject.role,
        joinedAt: new Date(subject.createdAt).toISOString(),
      };
    },
    enabled: Boolean(organization?.id),
  });
  const activity = useQuery({
    queryKey: [...scope, "activity", id, debounced, window],
    queryFn: ({ signal }) =>
      workspaceRequest(
        `organizations/members/${id}/activity?` +
          new URLSearchParams({ search: debounced, ...window }),
        MemberActivityPageResponseDtoSchema,
        { signal },
      ),
    enabled: Boolean(organization?.id),
  });
  const role = useMutation({
    mutationFn: async (input: Record<string, unknown>) => {
      const parsed = MemberRoleSchema.parse(input);
      const result = await authClient.organization.updateMemberRole({
        organizationId: organization?.id,
        memberId: id,
        role: parsed.role,
      });
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: () => cache.invalidateQueries({ queryKey: scope }),
    retry: false,
  });
  const remove = useMutation({
    mutationFn: async () => {
      const result = await authClient.organization.removeMember({
        organizationId: organization?.id,
        memberIdOrEmail: id,
      });
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: scope });
      router.push("/app/team");
    },
    retry: false,
  });
  if (member.isPending) return <Spinner />;
  if (member.isError)
    return (
      <>
        <ErrorToast message={t("requestError")} />
        <Button variant="outline" onClick={() => void member.refetch()}>
          {t("retry")}
        </Button>
      </>
    );
  const data = member.data;
  const owner = hasOrgRole(data.role, [OrgRole.OWNER]);
  const canEdit =
    !owner && hasOrgRole(activeRole?.role, [OrgRole.OWNER, OrgRole.ADMIN]);
  const date = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  return (
    <div className="space-y-7">
      <header className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">
            {data.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.email} · {organization?.name}
          </p>
        </div>
        <Link
          href="/app/team"
          className={buttonVariants({ variant: "outline" })}
        >
          {t("team.back")}
        </Link>
      </header>
      {(role.error || remove.error) && (
        <ErrorToast message={t("mutationError")} />
      )}
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
        <section className="space-y-5">
          <h2 className="font-heading text-lg font-semibold">
            {t("team.profileAccess")}
          </h2>
          <dl className="workspace-details text-sm">
            <div>
              <dt className="text-muted-foreground">{t("name")}</dt>
              <dd className="mt-1">{data.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("email")}</dt>
              <dd className="mt-1 break-all">{data.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("team.joined")}</dt>
              <dd className="mt-1">{date(data.joinedAt)}</dd>
            </div>
          </dl>
          <WorkspaceForm
            key={data.role}
            schema={MemberRoleSchema}
            values={{
              role: owner
                ? OrgRole.OWNER
                : hasOrgRole(data.role, [OrgRole.ADMIN])
                  ? OrgRole.ADMIN
                  : OrgRole.MEMBER,
            }}
            onValid={(input) => role.mutate(input)}
            pending={role.isPending}
            disabled={!canEdit}
            submitLabel={t("team.saveRole")}
          >
            <WorkspaceSelect
              name="role"
              label={t("team.role")}
              value={data.role}
              disabled={!canEdit || role.isPending}
              required
            >
              {owner && (
                <WorkspaceOption value={OrgRole.OWNER}>
                  {t("team.roles.owner")}
                </WorkspaceOption>
              )}
              <WorkspaceOption value={OrgRole.ADMIN}>
                {t("team.roles.admin")}
              </WorkspaceOption>
              <WorkspaceOption value={OrgRole.MEMBER}>
                {t("team.roles.member")}
              </WorkspaceOption>
            </WorkspaceSelect>
          </WorkspaceForm>
          {canEdit && (
            <Button variant="destructive" onClick={() => setRemoveOpen(true)}>
              {t("team.removeAccess")}
            </Button>
          )}
        </section>
        <section className="min-w-0 space-y-5">
          <h2 className="font-heading text-lg font-semibold">
            {t("team.activity")}
          </h2>
          <Input
            type="search"
            aria-label={t("team.searchActivity")}
            placeholder={t("team.searchActivity")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
          {activity.isError ? (
            <ErrorToast message={t("requestError")} />
          ) : activity.isPending ? (
            <Spinner />
          ) : (
            <>
              <ol className="divide-y">
                {activity.data.data.map((event) => {
                  const link = memberActivityLink(event);
                  return (
                    <li key={event.id} className="space-y-2 py-4 text-sm">
                      <div className="flex flex-wrap justify-between gap-3">
                        <strong>
                          {t(
                            "team.events." +
                              (MemberActivityKeys[event.action] || "changed"),
                          )}
                        </strong>
                        <time
                          className="text-xs text-muted-foreground"
                          dateTime={event.createdAt}
                        >
                          {date(event.createdAt)}
                        </time>
                      </div>
                      {link ? (
                        <Link
                          className="text-primary underline underline-offset-4"
                          href={link.href}
                        >
                          {event.target || t(link.label)}
                        </Link>
                      ) : (
                        <p className="text-muted-foreground">
                          {event.action === "member.role.changed" &&
                          Object.values(OrgRole).some(
                            (role) => role === event.target,
                          )
                            ? t("team.roles." + event.target)
                            : event.target || t("team.historicalRecord")}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
              {!activity.data.data.length && (
                <p className="text-sm text-muted-foreground">{t("empty")}</p>
              )}
              <div className="flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  disabled={
                    !activity.data.pagination.previous_cursor ||
                    search !== debounced
                  }
                  onClick={() =>
                    previous(activity.data.pagination.previous_cursor)
                  }
                >
                  {t("back")}
                </Button>
                <Button
                  variant="outline"
                  disabled={
                    !activity.data.pagination.next_cursor ||
                    search !== debounced
                  }
                  onClick={() => next(activity.data.pagination.next_cursor)}
                >
                  {t("next")}
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
      <Dialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("team.removeAccess")}</DialogTitle>
            <DialogDescription>{t("team.removeHint")}</DialogDescription>
          </DialogHeader>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            {t("team.confirmRemove")}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
