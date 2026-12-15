import { getT } from "@/i18n/server";
import { randomUUIDv7 } from "node:crypto";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { bySlug, myCourses } from "@/features/courses/server";
import { art } from "@/features/courses/courses.types";
import { getSession } from "@/features/auth/server/get-session";
import { Checkout } from "@/features/courses/actions";
import { signInUrl } from "@/lib/course-hosts";

export default async function Details({
  params,
  searchParams,
}: {
  searchParams: Promise<{ seats?: string }>;
  params: Promise<{ slug: string }>;
}) {
  const t = await getT();

  const { slug } = await params;
  const [c, mine, session] = await Promise.all([
    bySlug(slug),
    myCourses(),
    getSession(),
  ]);
  const owned = mine.includes(c.slug);
  const { seats } = await searchParams;
  return (
    <>
      <Link className="back" href="/courses">
        <ArrowLeft /> {t("courses.catalog")}{" "}
      </Link>
      <div className="columns">
        <article>
          <p className="eyebrow">
            {art[c.slug].label} · {c.level}
          </p>
          <h1>{c.title}</h1>
          <p className="lead">{c.description}</p>
          <p>
            {art[c.slug].duration} {t("courses.language")}
          </p>
          <p>{art[c.slug].prerequisite}</p>
          <p className="pilot">{t("courses.pilot")} </p>
          {owned && (
            <Link className="cta" href={"/learn/" + c.slug}>
              {t("courses.openLesson")} <ArrowRight />
            </Link>
          )}
          <h2>{t("courses.syllabus")}</h2>
          <ol className="syllabus">
            {c.chapters.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
        </article>
        <Checkout
          seats={
            typeof seats === "string" && /^(?:[1-9][0-9]?|100)$/.test(seats)
              ? seats
              : undefined
          }
          course={c}
          requestId={randomUUIDv7()}
          owned={owned}
          login={session ? null : signInUrl("/courses/" + c.slug)}
        />
      </div>
    </>
  );
}
