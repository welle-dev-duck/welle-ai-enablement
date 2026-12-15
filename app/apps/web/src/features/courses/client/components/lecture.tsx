"use client";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/use-t";
import type { ApiSchema } from "@/lib/api.types";
import { ArrowUp } from "lucide-react";

const sizeKey = "welle.presentation.fontSize";

function defaultFont() {
  if (typeof window === "undefined") return 22;
  return Math.max(
    18,
    Math.min(28, 2 * Math.round((window.innerWidth * 0.0165) / 2)),
  );
}

export function FontTools() {
  const t = useT();
  const [normal, setNormal] = useState(defaultFont);
  const [chosen, setChosen] = useState<number | undefined>(() => {
    try {
      const saved = Number(localStorage.getItem(sizeKey));
      if (Number.isInteger(saved) && saved >= 14 && saved <= 48) return saved;
    } catch {
      /* Storage is optional. */
    }
    return undefined;
  });
  const size = chosen ?? normal;
  useEffect(() => {
    function resize() {
      setNormal(defaultFont());
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    const pane = document.querySelector<HTMLElement>(".lecture .transcript");
    pane?.style.setProperty("--slide-font", size + "px");
    return () => {
      pane?.style.removeProperty("--slide-font");
    };
  }, [size]);
  function change(next?: number) {
    setChosen(next);
    try {
      if (next === undefined) localStorage.removeItem(sizeKey);
      else localStorage.setItem(sizeKey, String(next));
    } catch {
      /* The current session still uses the selected size. */
    }
  }
  return (
    <div className="fontTools">
      <button
        aria-label={t("courses.decreaseText")}
        disabled={size <= 14}
        onClick={() => change(Math.max(14, size - 2))}
      >
        A−
      </button>
      <button aria-label={t("courses.resetText")} onClick={() => change()}>
        {size} px
      </button>
      <button
        aria-label={t("courses.increaseText")}
        disabled={size >= 48}
        onClick={() => change(Math.min(48, size + 2))}
      >
        A+
      </button>
    </div>
  );
}

export function LessonTerms({ terms }: { terms: ApiSchema<"TermDto">[] }) {
  const t = useT();
  if (!terms.length) return null;
  return (
    <section className="lessonTerms">
      <h2>{t("courses.lectureTerms")}</h2>
      <ol>
        {terms.map(({ term, definition }, i) => (
          <li key={term}>
            <b>{i + 1}</b>
            <div>
              <strong>{term}</strong>
              <p>{definition}</p>
            </div>
            <button
              aria-label={t("courses.returnToTerm") + " · " + term}
              onClick={() => {
                const match = document.querySelector<HTMLElement>(
                  '.transcript [data-term="' + (i + 1) + '"]',
                );
                match?.focus({ preventScroll: true });
                match?.scrollIntoView({ block: "center" });
              }}
            >
              <ArrowUp size={17} />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
