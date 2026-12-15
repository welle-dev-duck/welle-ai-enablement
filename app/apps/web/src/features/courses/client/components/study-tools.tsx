"use client";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useCoursePage } from "../use-course-page";
import { useConfirmation, useDraftGuard } from "./confirmation";
import Markdown from "react-markdown";
import { NotebookPen } from "lucide-react";
import { useT } from "@/i18n/use-t";
import { apiJson, apiRequest } from "@/lib/api-client";
import {
  StudyPageDtoSchema,
  StudyEntryDtoSchema,
  WriteStudyDtoSchema,
} from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";

export function StudyTools({
  course,
  lesson,
  active,
  jump,
}: {
  course: string;
  lesson: ApiSchema<"PlayerDto">;
  active: number;
  jump: (index: number) => void;
}) {
  const t = useT();
  const url = "/api/courses/" + course + "/study/" + lesson.id;
  const [open, setOpen] = useState(false);
  const ask = useConfirmation();
  const {
    data: list,
    loading,
    error,
    load,
  } = useCoursePage(url, StudyPageDtoSchema, open);
  const {
    register,
    reset: setDraft,
    setFocus,
    control,
    formState: { isDirty },
  } = useForm<ApiSchema<"WriteStudyDto">>({
    defaultValues: { position: active, kind: "note", text: "" },
  });
  const draft = useWatch({ control });
  useDraftGuard(isDirty);
  const [editing, setEditing] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  function reset() {
    setEditing("");
    setDraft({ position: active, kind: "note", text: "" });
  }
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    const data = WriteStudyDtoSchema.parse(draft);
    await apiJson(url + (editing ? "/" + editing : ""), StudyEntryDtoSchema, {
      method: editing ? "PUT" : "POST",
      body: JSON.stringify(data),
    });
    reset();
    await load();
  }
  async function remove(id: string) {
    if (!(await ask(t("courses.deleteStudy")))) return;
    await apiRequest(url + "/" + id, { method: "DELETE" });
    if (editing === id) reset();
    await load();
  }
  function go(position: number) {
    const index = Math.min(position, lesson.blocks.length - 1);
    jump(index);
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(
        '[data-passage="' + index + '"]',
      );
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }
  const pagination = list?.pagination;
  return (
    <section className="studyTools">
      <button
        className="textButton"
        aria-expanded={open}
        title={t("courses.studyTitle")}
        aria-label={t("courses.studyTitle")}
        onClick={() => {
          setOpen(!open);
          if (!open) {
            if (!isDirty && !editing) reset();
          }
        }}
      >
        <NotebookPen size={18} />
        <span>{t("courses.studyTitle")}</span>
      </button>
      {open && (
        <div>
          <p>{t("courses.studyHelp")}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(save);
            }}
          >
            <fieldset disabled={busy}>
              <select aria-label={t("courses.studyType")} {...register("kind")}>
                <option value="note">{t("courses.studyNote")}</option>
                <option value="bookmark">{t("courses.studyMark")}</option>
              </select>
              <select
                aria-label={t("courses.studyPosition")}
                {...register("position", { valueAsNumber: true })}
              >
                {lesson.blocks.map((block, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {block.text.slice(0, 42)}
                  </option>
                ))}
              </select>
              <textarea
                {...register("text")}
                rows={3}
                maxLength={10000}
                required={draft.kind === "note"}
                aria-label={t("courses.studyText")}
                placeholder={t("courses.studyText")}
              />
              <button
                className="cta ink"
                disabled={draft.kind === "note" && !draft.text?.trim()}
              >
                {t("courses.studySave")}
              </button>
              {editing && (
                <button
                  type="button"
                  className="textButton"
                  onClick={async () => {
                    if (!isDirty || (await ask(t("courses.discardStudy"))))
                      reset();
                  }}
                >
                  {t("courses.studyCancel")}
                </button>
              )}
            </fieldset>
          </form>
          {loading && <p role="status">{t("courses.loadingStudy")}</p>}
          {(failed || error) && <p role="alert">{t("courses.studyFailed")}</p>}
          {list?.data.length === 0 && <p>{t("courses.studyEmpty")}</p>}
          {list?.data.map((entry) => (
            <div key={entry.id} className="studyEntry">
              <small>
                {t(
                  entry.kind === "note"
                    ? "courses.studyNote"
                    : "courses.studyMark",
                )}{" "}
                · {entry.position + 1}
              </small>
              <Markdown
                skipHtml
                disallowedElements={["img", "a"]}
                unwrapDisallowed
              >
                {entry.text}
              </Markdown>
              <div>
                <button onClick={() => go(entry.position)}>
                  {t("courses.studyJump")}
                </button>
                <button
                  disabled={busy}
                  onClick={async () => {
                    if (isDirty && !(await ask(t("courses.discardStudy"))))
                      return;
                    setEditing(entry.id);
                    setDraft({
                      position: Math.min(
                        entry.position,
                        lesson.blocks.length - 1,
                      ),
                      text: entry.text,
                      kind: entry.kind,
                    });
                    requestAnimationFrame(() => setFocus("text"));
                  }}
                >
                  {t("courses.studyEdit")}
                </button>
                <button
                  disabled={busy}
                  onClick={() => void run(() => remove(entry.id))}
                >
                  {t("courses.studyDelete")}
                </button>
              </div>
            </div>
          ))}
          {pagination?.previous_cursor && (
            <button
              disabled={busy}
              onClick={() =>
                void run(() => load("?before=" + pagination.previous_cursor))
              }
            >
              {t("courses.studyPrevious")}
            </button>
          )}
          {pagination?.next_cursor && (
            <button
              disabled={busy}
              onClick={() =>
                void run(() => load("?cursor=" + pagination.next_cursor))
              }
            >
              {t("courses.studyNext")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
