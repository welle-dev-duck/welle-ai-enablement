"use client";
import type { ReadingMode } from "../shared/reading.types";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiJson } from "@/lib/api-client";
import {
  ReadingDtoSchema,
  SaveReadingDtoSchema,
} from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";

export function useReading(
  course: string,
  lesson: ApiSchema<"PlayerDto">,
  startPosition: number,
  illustrated = false,
  startNotes = false,
) {
  const [completed, setCompleted] = useState(lesson.completed);
  const [failed, setFailed] = useState(false);
  const position = useRef(startPosition);
  const [mode, setMode] = useState<ReadingMode>(
    startNotes ? "notes" : "reading",
  );
  const [active, setActive] = useState(startPosition);
  const presenting = useRef(illustrated && startNotes);
  const pendingCompletion = useRef(false);
  const save = useCallback(
    async (complete = false) => {
      if (complete) pendingCompletion.current = true;
      try {
        const data = SaveReadingDtoSchema.parse({
          lesson: lesson.id,
          position: position.current,
          complete: pendingCompletion.current,
        });
        const saved = await apiJson(
          "/api/courses/" + course + "/progress",
          ReadingDtoSchema,
          { method: "PUT", body: JSON.stringify(data), keepalive: true },
        );
        if (saved.completed) {
          pendingCompletion.current = false;
          setCompleted(true);
        }
        setFailed(false);
      } catch {
        setFailed(true);
      }
    },
    [course, lesson.id],
  );
  useEffect(() => {
    const reading = document.querySelector<HTMLElement>(
      ".lessonPlayer .reading",
    );
    const dock = reading?.querySelector(".narration");
    const passages = reading?.getElementsByClassName("passage");
    const mounted = requestAnimationFrame(() => {
      if (startPosition === 0 || presenting.current)
        window.scrollTo({ top: 0, behavior: "instant" });
      else
        document
          .querySelector<HTMLElement>('[data-passage="' + startPosition + '"]')
          ?.scrollIntoView({ block: "start" });
      void save();
    });
    let timer: number | undefined;
    function flush() {
      if (timer === undefined) return;
      window.clearTimeout(timer);
      timer = undefined;
      void save();
    }
    function scroll() {
      if (presenting.current || !passages) return;
      const threshold = Math.max(
        window.innerHeight * 0.35,
        (dock?.getBoundingClientRect().bottom ?? 0) + 24,
      );
      const current = Array.from(passages).findLast(
        (node) => node.getBoundingClientRect().top <= threshold,
      );
      const next = Number(current?.getAttribute("data-passage") ?? 0);
      if (position.current === next) return;
      position.current = next;
      setActive(next);
      window.clearTimeout(timer);
      timer = window.setTimeout(flush, 650);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    reading?.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(mounted);
      window.removeEventListener("scroll", scroll);
      reading?.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [startPosition, save]);
  function changeMode(view: ReadingMode, current = position.current) {
    const notebook = illustrated && view === "notes";
    presenting.current = view === "slides" || notebook;
    if (notebook) {
      document.querySelector<HTMLAudioElement>(".lessonPlayer audio")?.pause();
      setMode(view);
      requestAnimationFrame(() => window.scrollTo(0, 0));
      return;
    }
    setMode(view);
    if (illustrated && view === "slides") {
      requestAnimationFrame(() => {
        const frame = document.querySelector<HTMLElement>(".lecture");
        const pane = frame?.querySelector<HTMLElement>(".transcript");
        const target = pane?.querySelector<HTMLElement>(
          '[data-passage="' + current + '"]',
        );
        if (pane && target && current > 0 && !pane.querySelector("mark"))
          pane.scrollTop +=
            target.getBoundingClientRect().top -
            pane.getBoundingClientRect().top -
            20;
        if (
          frame &&
          frame.getBoundingClientRect().top <
            (document.querySelector(".lessonTools")?.getBoundingClientRect()
              .bottom ?? 0)
        )
          frame.scrollIntoView({ block: "start" });
      });
      return;
    }
    if (illustrated && current === 0) {
      requestAnimationFrame(() => window.scrollTo(0, 0));
      return;
    }
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>('[data-passage="' + current + '"]')
        ?.scrollIntoView({ block: "start" }),
    );
  }
  function showPassage(index: number) {
    if (index < 0 || index >= lesson.blocks.length) return;
    position.current = index;
    setActive(index);
    void save();
  }
  return { completed, failed, save, mode, changeMode, active, showPassage };
}
