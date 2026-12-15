"use client";
import { useState, useRef } from "react";
import { useCoursePage } from "../use-course-page";
import { useT } from "@/i18n/use-t";
import { apiJson } from "@/lib/api-client";
import {
  AssessmentInputDtoSchema,
  AssessmentResultDtoSchema,
  AssessmentHistoryDtoSchema,
} from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";

// The questions mount after the native details toggle, once the quiz has its full height.
function showFirstQuestion(question: HTMLFieldSetElement | null) {
  question?.scrollIntoView({ block: "start" });
}

export function Assessment({
  refresh,
  course,
  item,
  version,
  standalone = false,
}: {
  refresh: () => Promise<void>;
  course: string;
  item: ApiSchema<"AssessmentDto">;
  version: number;
  standalone?: boolean;
}) {
  const t = useT();
  const url = "/api/courses/" + course + "/assessments/" + item.id;
  const [answers, setAnswers] = useState<number[]>(
    item.questions.map(() => -1),
  );
  const [open, setOpen] = useState(standalone);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const key = useRef(item.requestId);
  const {
    data: history,
    loading,
    error,
    load,
  } = useCoursePage(url, AssessmentHistoryDtoSchema, open);
  const pagination = history?.pagination;
  async function submit() {
    setBusy(true);
    setFailed(false);

    try {
      const input = AssessmentInputDtoSchema.parse({
        requestId: key.current,
        version,
        answers,
      });
      const result = await apiJson(url, AssessmentResultDtoSchema, {
        method: "POST",
        body: JSON.stringify(input),
      });
      key.current = result.id;
      void refresh();
      await load();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  const content = (
    <>
      <p>
        {item.threshold === null
          ? t("courses.assessmentDiagnostic")
          : t("courses.assessmentTarget", { percent: item.threshold })}
      </p>
      {item.questions.some((q) => q.milestone) && (
        <p>{t("courses.milestoneRule")}</p>
      )}
      {open &&
        item.questions.map(({ prompt, options, milestone }, i) => (
          <fieldset
            key={i}
            ref={
              !standalone && item.kind === "quiz" && i === 0
                ? showFirstQuestion
                : undefined
            }
            disabled={busy}
          >
            <legend>
              {milestone ? t("courses.milestoneQuestion") + " · " : ""}
              {i + 1}. {prompt}
            </legend>
            {options.map((value, j) => (
              <label key={j}>
                <input
                  type="radio"
                  name={item.id + "-" + i}
                  checked={answers[i] === j}
                  onChange={() =>
                    setAnswers(
                      answers.map((answer, k) => (k === i ? j : answer)),
                    )
                  }
                />
                <span>{value}</span>
              </label>
            ))}
          </fieldset>
        ))}
      <button
        className="cta ink"
        disabled={busy || answers.includes(-1)}
        onClick={() => void submit()}
      >
        {t("courses.assessmentSubmit")}
      </button>
      {loading && <p role="status">{t("courses.loadingStudy")}</p>}
      {(failed || error) && <p role="alert">{t("courses.assessmentError")}</p>}
      {history && history.data.length > 0 && (
        <div aria-live="polite">
          <h3>{t("courses.assessmentHistory")}</h3>
          {history.data.map((a) => (
            <div key={a.id} className="attempt">
              <strong>
                {a.score}%{" "}
                {a.passed === null
                  ? ""
                  : t(
                      a.passed
                        ? "courses.assessmentPass"
                        : "courses.assessmentMiss",
                    )}
              </strong>
              <small>
                {new Date(a.createdAt).toLocaleString("hu-HU")} ·{" "}
                {t("courses.assessmentVersion", { version: a.version })}
              </small>
            </div>
          ))}
          {pagination?.previous_cursor && (
            <button
              className="textButton"
              onClick={() => void load("?before=" + pagination.previous_cursor)}
            >
              {t("courses.studyPrevious")}
            </button>
          )}
          {pagination?.next_cursor && (
            <button
              className="textButton"
              onClick={() => void load("?cursor=" + pagination.next_cursor)}
            >
              {t("courses.studyNext")}
            </button>
          )}
        </div>
      )}
    </>
  );
  return standalone ? (
    <section className="assessment" data-assessment={item.kind}>
      {content}
    </section>
  ) : (
    <details
      className="assessment"
      id={"assessment-" + item.id}
      data-assessment={item.kind}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{item.title}</summary>
      {content}
    </details>
  );
}
