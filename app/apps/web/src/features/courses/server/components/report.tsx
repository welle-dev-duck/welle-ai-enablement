import type { Batch } from "../../courses.types";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { catalog, courseRead } from "../../server";
import { ReportPageDtoSchema } from "@/generated/api.schemas";
import { z } from "zod";

export async function Report({
  query,
  team,
  batches,
}: {
  team: string;
  batches: Batch[];
  query: Record<string, string | string[] | undefined>;
}) {
  const t = await getT();
  const courses = (await catalog()).map(({ id, title }) => ({ id, title }));
  for (const batch of batches) {
    if (!courses.some((c) => c.id === batch.courseId))
      courses.push({ id: batch.courseId, title: batch.title });
  }
  const status = {
    new: t("courses.notStarted"),
    started: t("courses.started"),
    completed: t("courses.reportCompleted"),
  };
  if (query.expectedTeam && query.expectedTeam !== team)
    return (
      <section className="box" id="report">
        <Link href="/team">{t("courses.reloadReport")}</Link>
      </section>
    );
  const filter = new URLSearchParams({ expectedTeam: team });
  if (
    typeof query.course === "string" &&
    courses.some((c) => c.id === query.course)
  )
    filter.set("course", query.course);
  if (typeof query.status === "string" && Object.hasOwn(status, query.status))
    filter.set("status", query.status);
  if (
    typeof query.limit === "string" &&
    /^(?:[1-9][0-9]?|100)$/.test(query.limit)
  )
    filter.set("limit", query.limit);
  const params = new URLSearchParams(filter);
  if (query.section === "report")
    for (const key of ["cursor", "before"]) {
      const value = z.uuidv7().safeParse(query[key]);
      if (value.success) {
        params.set(key, value.data);
        break;
      }
    }
  const page = await courseRead(
    "/reports?" + params.toString(),
    ReportPageDtoSchema,
  );
  if (!page) return null;
  const { seats, data, pagination } = page;
  function date(value: string | null) {
    return value
      ? new Date(value).toLocaleDateString("hu-HU", {
          timeZone: "Europe/Budapest",
        })
      : "—";
  }
  const next = "/team?section=report&" + filter.toString();
  return (
    <section id="report" className="box">
      <h2>{t("courses.reportTitle")}</h2>
      <form method="get" action="/team#report" className="row teams">
        <input type="hidden" name="expectedTeam" value={team} />
        <label>
          {t("courses.reportCourse")}
          <select name="course" defaultValue={filter.get("course") ?? ""}>
            <option value="">{t("courses.allCourses")}</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("courses.reportStatus")}
          <select name="status" defaultValue={filter.get("status") ?? ""}>
            <option value="">{t("courses.allStatuses")}</option>
            {Object.entries(status).map(([key, title]) => (
              <option value={key} key={key}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <button className="cta ink">{t("courses.applyFilters")}</button>
      </form>
      <a
        className="textButton"
        download
        href={"/api/courses/reports/csv?" + filter.toString()}
      >
        {t("courses.downloadCsv")}
      </a>
      <p>{t("courses.reportSeats", seats)}</p>
      <p>{t("courses.reportPrivacy")}</p>
      {!data.length && <p>{t("courses.noReportRows")}</p>}
      {data.map((row) => (
        <article key={row.id} className="row">
          <strong>{row.email}</strong>
          <span>{row.course}</span>
          <span>
            {status[row.status]} · {row.progress}%
          </span>
          <span>
            {t("courses.lastActivity", { date: date(row.lastActivity) })}
          </span>
          <span>
            {t("courses.finishDate", { date: date(row.completedAt) })}
          </span>
        </article>
      ))}
      <div className="row">
        {pagination.previous_cursor && (
          <Link
            href={next + "&before=" + pagination.previous_cursor + "#report"}
          >
            {t("courses.newer")}
          </Link>
        )}
        {pagination.next_cursor && (
          <Link href={next + "&cursor=" + pagination.next_cursor + "#report"}>
            {t("courses.older")}
          </Link>
        )}
      </div>
    </section>
  );
}
