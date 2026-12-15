"use client";
import Link from "next/link";
import { useLayoutEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useT } from "@/i18n/use-t";
import type { ApiSchema } from "@/lib/api.types";
import { useCourseProgress, finalAvailable } from "../use-course-progress";
import { Assessment } from "./assessment";

export function ChapterQuiz({
  course,
  lessonId,
  initialStatus,
  version,
  quiz,
  finalExam,
  backHref,
}: {
  course: string;
  lessonId: string;
  initialStatus: ApiSchema<"PlayerDto">["status"];
  version: number;
  quiz: ApiSchema<"AssessmentDto">;
  finalExam?: ApiSchema<"AssessmentDto">;
  backHref: string;
}) {
  const t = useT();
  const { status, refresh, stale } = useCourseProgress(
    course,
    lessonId,
    initialStatus,
  );
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const back = (
    <Link className="back" href={backHref}>
      <ArrowLeft size={18} />
      {t("courses.backToLesson")}
    </Link>
  );
  return (
    <article className="quizPage">
      {back}
      <h1>{quiz.title}</h1>
      <Assessment
        standalone
        course={course}
        version={version}
        item={quiz}
        refresh={refresh}
      />
      {stale && (
        <button className="textButton" onClick={() => void refresh()}>
          {t("courses.requirementFailed")} {t("courses.tryAgain")}
        </button>
      )}
      {finalExam && finalAvailable(status, finalExam.id) && (
        <Assessment
          course={course}
          version={version}
          item={finalExam}
          refresh={refresh}
        />
      )}
      {back}
    </article>
  );
}
