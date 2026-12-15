"use client";
import { useState } from "react";
import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { useT } from "@/i18n/use-t";
import type { ApiSchema } from "@/lib/api.types";
import type { Course } from "../../courses.types";

export function Syllabus({
  course,
  outline,
  current,
}: {
  course: Pick<Course, "id" | "chapters" | "lessonCount">;
  outline: ApiSchema<"PlayerDto">["outline"];
  current: string;
}) {
  const t = useT();
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase("hu");
  const matches = (value: string) =>
    value.toLocaleLowerCase("hu").includes(query);
  const placeholder = t("courses.lessonSearch");
  const numbered = outline.map((lesson, index) => ({
    ...lesson,
    number: index + 1,
  }));
  const chapters = course.chapters
    .map((title, i) => {
      const lessons = numbered.filter((item) => item.chapter === title);
      const here = lessons.some((item) => item.id === current);
      return {
        title,
        i,
        here,
        lessons: lessons.filter(
          (item) => matches(title) || matches(item.title),
        ),
      };
    })
    .filter(({ title, lessons }) => matches(title) || lessons.length);
  return (
    <section className="plan" id="tanmenet">
      <div className="planTop">
        <h2>{t("courses.syllabusTitle")}</h2>
        <span>
          {t("courses.chapters", { count: course.chapters.length })} ·{" "}
          {t("courses.lessons", { count: course.lessonCount })}
        </span>
      </div>
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder + "…"}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {!chapters.length && <p role="status">{t("courses.noMatch")}</p>}
      <ol className="lessonList">
        {chapters.map(({ title, i, lessons, here }) => (
          <li key={title} data-number={String(i + 1).padStart(2, "0")}>
            {lessons.length ? (
              <details open={Boolean(query) || here}>
                <summary>
                  <b>{title}</b>
                  <small>
                    {here && !query
                      ? t("courses.here")
                      : t("courses.lessons", { count: lessons.length })}
                  </small>
                  <Plus size={20} />
                </summary>
                {lessons.map((item) => (
                  <Link
                    key={item.id}
                    prefetch={false}
                    aria-current={current === item.id ? "page" : undefined}
                    href={"/learn/" + course.id + "?lesson=" + item.id}
                  >
                    <span>{String(item.number).padStart(2, "0")}</span>
                    {item.title}
                    {item.completed && (
                      <Check size={17} aria-label={t("courses.finished")} />
                    )}
                  </Link>
                ))}
              </details>
            ) : (
              <b>{title}</b>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
