"use client";
import { useReading } from "../use-reading";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpen,
  Presentation,
  Notebook,
  Check,
  SquareCheck,
  Headphones,
} from "lucide-react";
import { useT } from "@/i18n/use-t";
import { CourseProgressDtoSchema } from "@/generated/api.schemas";
import { apiJson } from "@/lib/api-client";
import { Requirements } from "./requirements";
import type { ApiSchema } from "@/lib/api.types";

import { Assessment } from "./assessment";
import { StudyTools } from "./study-tools";
import { Narration } from "./narration";
import { LessonTerms } from "./lecture";
import { LessonBlock, TermNumbers } from "./lesson-block";
import { IllustratedNotebook } from "./notebook/notebook";
import { GuideFigure } from "./notebook/scene";
import type { Notebook as NotebookData } from "../../shared/notebook.types";
import { modes } from "../../shared/reading.types";
export function LessonPlayer({
  course,
  homeUrl,
  slug,
  notebook,
  quizId,
  startAtTop,
  startNotes,
  lesson,
}: {
  course: string;
  homeUrl: string;
  slug: string;
  notebook?: NotebookData;
  quizId?: string;
  startAtTop: boolean;
  startNotes: boolean;
  lesson: ApiSchema<"PlayerDto">;
}) {
  const t = useT();
  const {
    data: status,
    isError: stale,
    refetch,
  } = useQuery({
    queryKey: ["courses", course, "progress", lesson.id],
    queryFn: ({ signal }) =>
      apiJson("/api/courses/" + course + "/progress", CourseProgressDtoSchema, {
        signal,
      }),
    initialData: lesson.status,
    staleTime: 0,
    retry: false,
  });
  async function refresh() {
    await refetch();
  }
  const [settings, setSettings] = useState(false);
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false);
  const [spoken, setSpoken] = useState(-1);
  const [follow, setFollow] = useState(true);
  const reader = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);
  const activeChapter = useRef<HTMLElement>(null);
  useEffect(() => {
    if (rail.current && activeChapter.current) {
      rail.current.scrollTop = activeChapter.current.offsetTop;
      const link = rail.current.querySelector<HTMLElement>(
        "[aria-current=page]",
      );
      if (
        link &&
        link.getBoundingClientRect().bottom >
          rail.current.getBoundingClientRect().bottom
      )
        rail.current.scrollTop = link.offsetTop - 64;
    }
  }, [open, folded]);
  const { completed, failed, save, mode, changeMode, active, showPassage } =
    useReading(
      course,
      lesson,
      startAtTop ? 0 : lesson.position,
      !!notebook,
      startNotes,
    );
  const inNotebook = mode === "notes" && !!notebook;
  const { outline } = lesson;
  const index = outline.findIndex((item) => item.id === lesson.id);
  const href = (id: string) =>
    "/learn/" + course + "?lesson=" + id + (inNotebook ? "&view=notes" : "");
  const chapters = [...new Set(outline.map((item) => item.chapterId))];
  const chapterIndex = chapters.indexOf(lesson.chapterId);
  const quiz = lesson.assessments.find((item) => item.id === quizId);
  const assessments = lesson.assessments.filter((item) => {
    if (!notebook) return true;
    if (item.kind === "quiz") return item.id === quizId;
    if (item.kind === "diagnostic") return index === 0;
    return status.requirements.every(
      (requirement) => requirement.id === item.id || requirement.satisfied,
    );
  });
  function openQuiz(id: string) {
    setOpen(false);
    if (mode !== "reading") changeMode("reading");
    requestAnimationFrame(() => {
      const panel = document.getElementById(
        "assessment-" + id,
      ) as HTMLDetailsElement | null;
      if (!panel) return;
      panel.querySelector("summary")?.focus({ preventScroll: true });
      if (panel.open)
        panel.querySelector("fieldset")?.scrollIntoView({ block: "start" });
      else panel.open = true;
    });
  }
  const required = new Set(status.requirements.map((item) => item.id));
  const designated = notebook
    ? outline.filter((item) => required.has(item.id))
    : [];
  const counted = designated.length ? designated : outline;
  const completedCount = counted.filter((item) =>
    item.id === lesson.id ? completed : item.completed,
  ).length;
  // Keep the overview graphic after the introduction in reading mode.
  // Bookmarks and slides still refer to the original passage numbers.
  const passages = lesson.blocks.map((block, i) => ({ block, i }));
  if (
    !notebook &&
    mode === "reading" &&
    passages[1]?.block.kind === "diagram" &&
    passages[2]?.block.kind === "heading"
  ) {
    const [graphic] = passages.splice(1, 1);
    const nextSection = passages.findIndex(
      ({ block }, i) => i > 1 && block.kind !== "paragraph",
    );
    passages.splice(
      nextSection < 0 ? passages.length : nextSection,
      0,
      graphic,
    );
  }

  // The notebook overview and exercises are separate from the narrated text.
  // Preserve the catalog indices for bookmarks and saved positions.
  const lecture = !!notebook && mode === "slides";
  const extra = notebook
    ? passages.filter(
        ({ block, i }) =>
          i === 1 ||
          (notebook.type !== "intro" && (i === 2 || i === 3)) ||
          [
            "explanation",
            "exercise",
            "scenario",
            "prompt",
            "solution",
          ].includes(block.kind),
      )
    : [];
  const body = passages.filter((item) => !extra.includes(item));
  const terms = notebook
    ? [
        ...new Map(
          body
            .flatMap(({ block }) => block.terms ?? [])
            .map((term) => [term.term, term]),
        ).values(),
      ]
    : [];
  const numbers = notebook
    ? new Map(terms.map(({ term }, i) => [term, i + 1]))
    : null;
  function renderPassages(items: typeof passages) {
    return items.map(({ block, i }) => (
      <div
        className="passage"
        data-kind={block.kind}
        tabIndex={-1}
        data-passage={i}
        key={i}
        hidden={!lecture && mode === "slides" && i !== active}
      >
        {i === 0 && block.kind === "paragraph" && mode === "reading" && (
          <span className="goalLabel">{t("courses.goal")}</span>
        )}
        {mode === "reading" &&
        notebook &&
        block.kind === "diagram" &&
        notebook.type === "intro" ? (
          <div className="nbText lessonTree">{notebook.tree}</div>
        ) : mode === "reading" &&
          notebook &&
          notebook.type !== "intro" &&
          block.frames?.length ? (
          <div className="nbText">
            <GuideFigure type={notebook.type} block={block} />
          </div>
        ) : (
          <LessonBlock
            refresh={refresh}
            course={course}
            block={block}
            spoken={i === readingIndex ? sentence : undefined}
          />
        )}
      </div>
    ));
  }
  const sentence = lesson.sentences[spoken];
  const readingIndex = sentence
    ? lesson.blocks.findIndex((block) => block.text.includes(sentence))
    : -1;
  useEffect(() => {
    if (!follow || spoken < 0) return;
    if (lecture) {
      const pane = reader.current?.querySelector<HTMLElement>(".transcript");
      const mark = pane?.querySelector("mark");
      if (!pane) return;
      if (spoken === 0) pane.scrollTop = 0;
      else if (spoken === lesson.sentences.length - 1)
        pane.scrollTop = pane.scrollHeight;
      else if (mark)
        pane.scrollTop +=
          mark.getBoundingClientRect().top -
          pane.getBoundingClientRect().top -
          (pane.clientHeight - mark.getBoundingClientRect().height) / 2;
      return;
    }
    if (spoken < 1 || mode !== "reading") return;
    const line = reader.current?.querySelector("mark");
    if (!line) return;
    const rect = line.getBoundingClientRect();
    const top =
      reader.current?.querySelector(".narration")?.getBoundingClientRect()
        .bottom ?? 0;
    if (rect.top < top + 8 || rect.bottom > window.innerHeight - 32)
      line.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [follow, spoken, mode, lecture, lesson.sentences.length]);
  const heading = (
    <h1>
      {sentence === lesson.title ? <mark>{lesson.title}</mark> : lesson.title}
    </h1>
  );
  const text = !inNotebook && (
    <div className="passages">
      <TermNumbers.Provider value={numbers}>
        {renderPassages(body)}
      </TermNumbers.Provider>
    </div>
  );
  return (
    <>
      {notebook && (
        <header className="engineeringHeader">
          <a
            className="brand"
            href={homeUrl}
            aria-label={t("courses.homeLogo")}
          >
            <Image src="/assets/welle.svg" width={43} height={36} alt="" />
            Welle <small>Engineering</small>
          </a>
          <nav aria-label={t("courses.lectureMenu")}>
            <Link href={"/learn/" + slug + "?view=outline#tanmenet"}>
              {t("courses.syllabusTitle")}
            </Link>
            <a
              href="#results"
              onClick={() => {
                if (inNotebook) changeMode("reading");
                requestAnimationFrame(() =>
                  document
                    .getElementById("results")
                    ?.scrollIntoView({ block: "start" }),
                );
              }}
            >
              {t("courses.lectureResults")}
            </a>
            <Link href="/team#report">{t("courses.lectureReport")}</Link>
          </nav>
          {lesson.recordings.length > 0 && (
            <button
              title={t("courses.voiceSettings")}
              aria-label={t("courses.voiceSettings")}
              onClick={() => setSettings(true)}
            >
              <Headphones size={22} strokeWidth={1.8} />
            </button>
          )}
        </header>
      )}
      <article
        className="lessonPlayer"
        ref={reader}
        data-engineering={!!notebook}
        data-folded={folded}
        data-open={open}
      >
        <div className="lessonTools">
          <div className="lessonRail">
            <Link
              className="back"
              prefetch={false}
              href={"/learn/" + slug + "?view=outline"}
            >
              <ArrowLeft />
              {t("courses.allChapters")}
            </Link>
            <button
              className="wideToggle"
              aria-label={t(folded ? "courses.expand" : "courses.fold")}
              aria-expanded={!folded}
              aria-controls="outline"
              onClick={() => setFolded(!folded)}
            >
              {folded ? <PanelLeftOpen /> : <PanelLeftClose />}
              {t("courses.syllabusTitle")}
            </button>
            <button
              className="lessonToggle"
              aria-label={t("courses.outline")}
              aria-expanded={open}
              aria-controls="outline"
              onClick={() => setOpen(!open)}
            >
              {open ? <PanelLeftClose /> : <PanelLeftOpen />}
              {t("courses.syllabusTitle")}
            </button>
          </div>
          <div className="lessonLabel">
            {String(index + 1).padStart(2, "0")} / {outline.length}
            <span> ·  {lesson.chapter}</span>
          </div>
          <div className="modeBar" role="group" aria-label={t("courses.view")}>
            {modes.map((view) => (
              <button
                type="button"
                key={view}
                aria-pressed={mode === view}
                aria-label={
                  view === "notes" && notebook
                    ? t("courses.notesMode")
                    : undefined
                }
                onClick={() => changeMode(view)}
              >
                {view === "reading" ? (
                  <BookOpen />
                ) : view === "notes" ? (
                  <Notebook />
                ) : (
                  <Presentation />
                )}
                {t(
                  view === "reading"
                    ? "courses.reading"
                    : view === "notes"
                      ? notebook
                        ? "courses.studyNote"
                        : "courses.notesMode"
                      : "courses.slides",
                )}
              </button>
            ))}
          </div>
        </div>
        <nav id="outline" ref={rail} aria-label={t("courses.outline")}>
          {chapters.map((chapterId, i) => {
            if (notebook && i !== chapterIndex) return null;
            const items = outline.filter(
              (item) => item.chapterId === chapterId,
            );
            return (
              <section
                key={chapterId}
                ref={i === chapterIndex ? activeChapter : null}
              >
                <div className="chapterRow">
                  <b>
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(chapters.length).padStart(2, "0")}
                  </b>
                  <small>
                    {t(
                      designated.length
                        ? "courses.designated"
                        : "courses.progress",
                      {
                        count: completedCount,
                        total: counted.length,
                      },
                    )}
                  </small>
                </div>
                <progress
                  max={counted.length}
                  value={completedCount}
                  aria-label={t("courses.yourProgress")}
                />
                <h3>{items[0].chapter}</h3>
                {items.map((item) => (
                  <Link
                    key={item.id}
                    prefetch={false}
                    aria-current={item.id === lesson.id ? "page" : undefined}
                    href={href(item.id)}
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      {String(outline.indexOf(item) + 1).padStart(2, "0")}
                    </span>
                    <strong>{item.title}</strong>
                    {(item.id === lesson.id ? completed : item.completed) ? (
                      <Check size={16} aria-label={t("courses.finished")} />
                    ) : item.added ? (
                      <small>{t("courses.added")}</small>
                    ) : null}
                  </Link>
                ))}
                {i === chapterIndex && quiz && (
                  <button
                    className="chapterQuiz"
                    onClick={() => openQuiz(quiz.id)}
                  >
                    <SquareCheck size={18} />
                    {t("courses.chapterQuiz")}
                    <small>
                      {t("courses.quizQuestions", {
                        count: quiz.questions.length,
                      })}
                    </small>
                  </button>
                )}
              </section>
            );
          })}
        </nav>
        <div className="reading" data-mode={lecture ? "presentation" : mode}>
          {inNotebook && (
            <IllustratedNotebook
              note={notebook}
              lesson={lesson}
              course={course}
              refresh={refresh}
              read={(i) => changeMode("reading", i)}
            />
          )}
          <div className="lessonContent" hidden={inNotebook}>
            <div className={lecture ? "lecture" : "studyPane"}>
              {lesson.recordings.length > 0 && (
                <Narration
                  key={lesson.id}
                  course={course}
                  lesson={lesson}
                  startAtTop={startAtTop}
                  onSentence={setSpoken}
                  follow={follow}
                  onFollow={setFollow}
                  lecture={lecture}
                  settings={settings}
                  closeSettings={() => setSettings(false)}
                />
              )}

              <div className={lecture ? "lectureBody" : "transcript"}>
                {lecture ? (
                  <div
                    className="transcript"
                    role="region"
                    aria-label={t("courses.textWindow")}
                    tabIndex={0}
                  >
                    {heading}
                    {text}
                  </div>
                ) : (
                  heading
                )}
                <StudyTools
                  key={lesson.id}
                  course={course}
                  lesson={lesson}
                  active={active}
                  jump={showPassage}
                />

                {!lecture && text}
              </div>
            </div>
            {notebook && !inNotebook && (
              <>
                <LessonTerms terms={terms} />
                <div className="passages supplements" hidden={lecture}>
                  {renderPassages(extra)}
                </div>
              </>
            )}
            {lecture && (
              <button
                className="textButton lecturePractice"
                onClick={() => changeMode("reading", extra[0]?.i ?? 0)}
              >
                {t("courses.jumpToTasks")}
              </button>
            )}
            {!lecture && mode === "slides" && (
              <div className="slideControls">
                <button
                  type="button"
                  onClick={() => showPassage(active - 1)}
                  disabled={active === 0}
                  aria-label={t("courses.previousSlide")}
                >
                  <ArrowLeft />
                </button>
                <span aria-live="polite">
                  {active + 1} / {lesson.blocks.length}
                </span>
                <button
                  type="button"
                  onClick={() => showPassage(active + 1)}
                  disabled={active === lesson.blocks.length - 1}
                  aria-label={t("courses.nextSlide")}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
            <div id="results">
              <Requirements status={status} />
            </div>
            {stale && (
              <button className="textButton" onClick={() => void refresh()}>
                {t("courses.requirementFailed")} {t("courses.tryAgain")}
              </button>
            )}
            <div className="readingProgress">
              {completed ? (
                <strong role="status">{t("courses.lessonDone")}</strong>
              ) : (
                <button
                  className="cta ink"
                  onClick={() => void save(true).then(refresh)}
                >
                  {t("courses.finishLesson")}
                </button>
              )}
              {failed && (
                <p role="alert">
                  {t("courses.saveFailed")}{" "}
                  <button
                    className="textButton"
                    onClick={() => void save().then(refresh)}
                  >
                    {t("courses.tryAgain")}
                  </button>
                </p>
              )}
            </div>
            {assessments.map((item) => (
              <Assessment
                refresh={refresh}
                key={item.id}
                item={item}
                course={course}
                version={lesson.version}
              />
            ))}
          </div>
          <div className="lessonSteps">
            {index > 0 && (
              <Link href={href(outline[index - 1].id)}>
                <ArrowLeft size={18} />
                {t("courses.previousLesson")}
              </Link>
            )}
            {index + 1 < outline.length && (
              <Link className="cta" href={href(outline[index + 1].id)}>
                {t("courses.nextLesson")}
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
