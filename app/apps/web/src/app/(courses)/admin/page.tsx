import { Publication } from "@/features/courses/client/components/publication";
import { Grant } from "@/features/courses/client/components/grant";
import { StaffAccess } from "@/features/courses/client/components/staff-access";
import Link from "next/link";
import { z } from "zod";
import { courseRead, requireLearner, catalog } from "@/features/courses/server";
import { StaffLink } from "@/features/courses/client/components/staff-link";
import { forints } from "@/features/courses/courses.types";
import { getT } from "@/i18n/server";
import { courseOrigin } from "@/lib/course-hosts";
import {
  CourseSummaryDtoSchema,
  StaffDtoSchema,
  AuditPageDtoSchema,
  SupportAccountDtoSchema,
} from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const current = await requireLearner("/admin");
  const t = await getT();
  const staff = await courseRead("/staff", StaffDtoSchema);
  if (!staff) return <h1>{t("courses.staffDenied")}</h1>;
  const query = await searchParams;
  const email = z.email().max(254).safeParse(query.email);
  const filter = email.success ? "email=" + encodeURIComponent(email.data) : "";
  const suffix = (section: string) => {
    if (query.section !== section) return "";
    for (const key of ["before", "cursor"]) {
      const value = z.uuidv7().safeParse(query[key]);
      if (value.success) return "&" + key + "=" + value.data;
    }
    return "";
  };
  const [account, audit, courses] = await Promise.all([
    filter
      ? courseRead(
          "/staff/lookup?" + filter + suffix("orders"),
          SupportAccountDtoSchema,
          "empty",
        )
      : null,
    courseRead("/staff/audit?" + suffix("audit").slice(1), AuditPageDtoSchema),
    staff.role === "super"
      ? courseRead("/staff/catalog", CourseSummaryDtoSchema.array()).then(
          (data) => data ?? [],
        )
      : catalog(),
  ]);
  const paging = (
    section: string,
    p: ApiSchema<"CursorPaginationMetadataResponseDto">,
  ) => {
    const url = "/admin?" + filter + "&section=" + section;
    return (
      <div className="row">
        {p.previous_cursor && (
          <Link href={url + "&before=" + p.previous_cursor + "#" + section}>
            {t("courses.newer")}
          </Link>
        )}
        {p.next_cursor && (
          <Link href={url + "&cursor=" + p.next_cursor + "#" + section}>
            {t("courses.older")}
          </Link>
        )}
      </div>
    );
  };
  const actions: Record<string, string> = {
    "catalog.update": t("courses.publishOffer"),
    "license.grant": t("courses.grantSubmit"),
    "link.replace": t("courses.staffActionReplace"),
    "access.support": t("courses.grantSupport"),
    "access.super": t("courses.grantSuper"),
    "access.revoke": t("courses.revokeStaff"),
    "access.suspend": t("courses.suspendUser"),
    "access.restore": t("courses.restoreUser"),
  };
  const time = (s: string) =>
    new Date(s).toLocaleString("hu-HU", { timeZone: "Europe/Budapest" });
  return (
    <>
      <p className="eyebrow">
        {staff.role === "super"
          ? t("courses.staffSuper")
          : t("courses.staffPosition")}
      </p>
      <h1>{t("courses.staffTitle")}</h1>
      <section className="box">
        <form className="teams" action="/admin">
          <label>
            {t("courses.staffEmail")}
            <input
              name="email"
              type="email"
              defaultValue={email.data}
              required
              maxLength={254}
            />
          </label>
          <button className="cta ink">{t("courses.staffSearch")}</button>
        </form>
        {query.email && !account && (
          <p role="alert">{t("courses.staffMissing")}</p>
        )}
      </section>
      {account && (
        <section className="box" key={account.id}>
          <h2>{account.email}</h2>
          <p>{account.id}</p>
          <p>
            {account.role === "super"
              ? t("courses.staffSuper")
              : account.role === "support"
                ? t("courses.staffPosition")
                : t("courses.noStaff")}{" "}
            {account.suspended && t("courses.suspendedUser")}
          </p>
          {staff.role === "super" && account.id !== current.user.id && (
            <StaffAccess
              account={{
                id: account.id,
                email: account.email,
                role: account.role,
                suspended: account.suspended,
              }}
            />
          )}
          <h3>{t("courses.staffTeams")}</h3>
          {account.teams.map((team) => (
            <p key={team.id}>
              {team.name} ·{" "}
              {team.role === "owner"
                ? t("courses.teamOwner")
                : team.role === "admin"
                  ? t("courses.inviteAdmin")
                  : t("courses.inviteMember")}{" "}
              · {team.id}
            </p>
          ))}
          <h3>{t("courses.staffClaims")}</h3>
          {account.claims.map((c) => (
            <p key={c.course}>
              {courses.find((item) => item.id === c.course)?.title ?? c.course}{" "}
              · {time(c.claimedAt)} · {c.orderId ?? t("courses.grantOrigin")}
            </p>
          ))}
          {staff.role === "super" && (
            <Grant
              userId={account.id}
              email={account.email}
              options={courses
                .filter(
                  (item) => !account.claims.some((c) => c.course === item.id),
                )
                .map((c) => ({ id: c.id, title: c.title }))}
            />
          )}
          <h3 id="orders">{t("courses.staffOrders")}</h3>
          {account.orders.data.map((o) => (
            <article key={o.id} className="row">
              <strong>
                {o.course} · {o.team ?? t("courses.staffPersonal")}
              </strong>
              <span>
                {o.id} · {time(o.createdAt)}
              </span>
              <span>
                {o.status === "completed"
                  ? t("courses.staffPaid")
                  : o.status === "canceled"
                    ? t("courses.staffCanceled")
                    : t("courses.staffUnpaid")}{" "}
                · {forints(o.total)}
              </span>
              {o.remaining !== null && (
                <>
                  <span>
                    {t("courses.remaining", { count: o.remaining })} ·{" "}
                    {t("courses.claimed", {
                      count: o.quantity,
                      used: o.quantity - o.remaining,
                    })}
                  </span>
                  {o.disabled && <span>{t("courses.staffDisabled")}</span>}
                  <StaffLink order={o.id} origin={courseOrigin} />
                </>
              )}
            </article>
          ))}
          {paging("orders", account.orders.pagination)}
        </section>
      )}
      {staff.role === "super" && (
        <section className="box">
          <h2>{t("courses.privateOffers")}</h2>
          <p>{t("courses.pilotOnly")}</p>
          {courses.map((c) => (
            <Publication course={c} key={c.id + c.version} />
          ))}
        </section>
      )}{" "}
      {audit && (
        <section className="box" id="audit">
          <h2>{t("courses.staffAudit")}</h2>
          {audit.data.map((item) => (
            <div key={item.id} className="row">
              <strong>
                {actions[item.action] ?? item.action} ·{" "}
                {item.outcome === "success"
                  ? t("courses.staffSuccess")
                  : item.outcome === "existing"
                    ? t("courses.grantExisting")
                    : t("courses.staffFailure")}
              </strong>
              <time>{time(item.createdAt)}</time>
              <span>{t("courses.staffActor", { id: item.actor })}</span>
              <span>{t("courses.staffTarget", { id: item.target })}</span>
            </div>
          ))}
          {paging("audit", audit.pagination)}
        </section>
      )}
    </>
  );
}
