import { z } from "zod";
import { notFound, redirect } from "next/navigation";
import {
  catalog,
  licensedOffers,
  courseRead,
  requireLearner,
} from "@/features/courses/server";
import { PlayerDtoSchema } from "@/generated/api.schemas";
import { CourseOverview } from "@/features/courses/server/components/course-overview";
import {
  chapterQuizzes,
  notebookFor,
} from "@/features/courses/server/notebook/guides";
import { LessonPlayer } from "@/features/courses/client/components/lesson-player";
import { homeUrl } from "@/lib/course-hosts";

export default async function Lesson({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string; view?: string }>;
}) {
  const { slug } = await params;
  const { lesson, view } = await searchParams;
  if (lesson !== undefined && !z.uuidv7().safeParse(lesson).success) notFound();
  const overview = view === "outline" && !lesson;
  const suffix = lesson ? "?lesson=" + lesson : "";
  const notes = view === "notes";
  const query = overview
    ? "?view=outline"
    : suffix + (notes ? (lesson ? "&" : "?") + "view=notes" : "");
  await requireLearner("/learn/" + slug + query);
  const course =
    (await licensedOffers()).find((c) => c.id === slug || c.slug === slug) ??
    (await catalog()).find((c) => c.id === slug || c.slug === slug) ??
    notFound();
  const player = await courseRead(
    "/" + course.id + "/player" + suffix,
    PlayerDtoSchema,
  );
  if (!player) redirect("/courses/" + course.slug);
  if (overview) return <CourseOverview course={course} player={player} />;
  return (
    <LessonPlayer
      key={player.id + (notes ? "-notes" : "")}
      homeUrl={homeUrl}
      notebook={notebookFor(player)}
      quizId={chapterQuizzes[player.chapterId]}
      startAtTop={lesson !== undefined}
      startNotes={notes}
      course={course.id}
      slug={course.slug}
      lesson={player}
    />
  );
}
