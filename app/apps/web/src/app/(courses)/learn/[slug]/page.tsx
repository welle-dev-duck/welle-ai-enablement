import { getT } from "@/i18n/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { bySlug, courseRead, requireLearner } from "@/features/courses/server";
import { PilotLessonDtoSchema } from "@/generated/api.schemas";
export default async function Lesson({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const t = await getT();

  const { slug } = await params;
  await requireLearner("/learn/" + slug);
  const course = await bySlug(slug);
  const lesson = await courseRead(
    "/" + course.slug + "/lesson",
    PilotLessonDtoSchema,
  );
  if (!lesson) redirect("/courses/" + course.slug);
  return (
    <article className="reading">
      <Link className="back" href="/library">
        <ArrowLeft /> {t("courses.library")}{" "}
      </Link>
      <p className="eyebrow">
        {course.title} {t("courses.sample")}
      </p>
      <h1>{lesson.title}</h1>
      <p>{lesson.introduction}</p>
      <blockquote>{lesson.example}</blockquote>
      <h2>{t("courses.try")}</h2>
      <p>{lesson.question}</p>
      <details className="box">
        <summary>{t("courses.explanation")}</summary>
        <p>{lesson.answer}</p>
      </details>
    </article>
  );
}
