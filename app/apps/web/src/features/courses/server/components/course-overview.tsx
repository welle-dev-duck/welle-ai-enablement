import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getT } from "@/i18n/server";
import type { ApiSchema } from "@/lib/api.types";
import type { Course } from "../../courses.types";
import { CourseHero } from "./course-hero";
import { Syllabus } from "../../client/components/syllabus";

export async function CourseOverview({
  course: c,
  player,
}: {
  course: Course;
  player: ApiSchema<"PlayerDto">;
}) {
  const t = await getT();
  const engineering = c.slug === "ai-engineering-crash-course";
  const foundation = c.slug === "llm-fundamentals";
  const requirements = player.status.requirements;
  const satisfied = requirements.filter((item) => item.satisfied).length;
  return (
    <div className="courseOverview">
      <CourseHero
        art={c.cover}
        eyebrow={"Welle " + c.label + "   /   " + t("courses.interactive")}
        title={
          !engineering && !foundation
            ? c.title
            : t(
                engineering
                  ? "courses.engineeringTitle"
                  : "courses.foundationTitle",
              )
        }
        accent={
          !engineering && !foundation
            ? "."
            : t(
                engineering
                  ? "courses.engineeringAccent"
                  : "courses.foundationAccent",
              )
        }
        description={engineering ? t("courses.introCadence") : c.description}
      >
        <Link className="cta" href={"/learn/" + c.slug}>
          {t("courses.resume")} <ArrowUpRight />
        </Link>
        <a className="heroLink" href="#tanmenet">
          {t("courses.syllabusTitle")}
          <ArrowUpRight />
        </a>
        <Link
          className="heroLink"
          href={engineering ? "/learn/" + c.slug + "?view=notes" : "/library"}
        >
          {t(engineering ? "courses.notesMode" : "courses.library")}
        </Link>
      </CourseHero>
      <div className="coursePlan">
        <div>
          <Syllabus course={c} outline={player.outline} current={player.id} />
          <div className="courseFacts">
            <h3>{c.title}</h3>
            <p>
              {c.duration} {t("courses.language", { language: c.language })}
            </p>
            <p>{c.prerequisite}</p>
            <p>{t("courses.lessonCount", { count: c.lessonCount })}</p>
          </div>
        </div>
        <aside>
          {requirements.length > 0 && (
            <section className="courseStatus">
              <div>
                <strong>{t("courses.yourProgress")}</strong>
                <b>
                  {satisfied} / {requirements.length}
                </b>
              </div>
              <progress
                max={requirements.length}
                value={satisfied}
                aria-label={t("courses.yourProgress")}
              />
              <details>
                <summary>{t("courses.requirements")}</summary>
                <ul>
                  {requirements.map((r) => (
                    <li key={r.id}>
                      {r.satisfied ? "✓ " : "○ "}
                      {r.title}
                      {r.threshold ? " · " + r.threshold + "%" : ""}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
