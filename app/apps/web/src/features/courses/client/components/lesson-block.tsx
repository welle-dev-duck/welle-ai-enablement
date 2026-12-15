"use client";
import { TokenDemo, ContextDemo, ApprovalDemo } from "./demos";
import { Practice } from "./practice";
import { MaterialBlock } from "./material-block";
import { createPortal } from "react-dom";
import {
  useEffect,
  createContext,
  useContext,
  useId,
  useState,
  useRef,
} from "react";
import { ArrowRight } from "lucide-react";
import { useT } from "@/i18n/use-t";
import type { ApiSchema } from "@/lib/api.types";

export const TermNumbers = createContext<ReadonlyMap<string, number> | null>(
  null,
);
export function Term({ entry }: { entry: ApiSchema<"TermDto"> }) {
  const t = useT();
  const id = useId();
  const number = useContext(TermNumbers)?.get(entry.term);
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [host, setHost] = useState<Element | null>(null);
  useEffect(() => {
    if (host) dialog.current?.showModal();
  }, [host]);
  return (
    <>
      <button
        type="button"
        ref={button}
        className="term"
        data-term={number}
        aria-label={t("courses.term", { term: entry.term })}
        aria-haspopup="dialog"
        onClick={(e) =>
          setHost(e.currentTarget.closest(".reading") ?? document.body)
        }
      >
        {entry.term}
        {number && <sup>{number}</sup>}
      </button>
      {host &&
        createPortal(
          <dialog
            aria-labelledby={id}
            ref={dialog}
            className="termDialog"
            onClose={() => {
              setHost(null);
              button.current?.focus({ preventScroll: true });
            }}
          >
            <strong id={id}>{entry.term}</strong>
            <span>{entry.definition}</span>
            <button
              type="button"
              className="cta"
              onClick={() => dialog.current?.close()}
            >
              {t("courses.backToLesson")}
            </button>
          </dialog>,
          host,
        )}
    </>
  );
}

function RichText({
  block,
  spoken,
}: {
  block: ApiSchema<"LessonBlockDto">;
  spoken?: string;
}) {
  const { text, terms, emphasis } = block;
  if (spoken && text.includes(spoken)) {
    const start = text.indexOf(spoken);
    const part = (value: string) => (
      <RichText block={{ ...block, text: value }} />
    );
    return (
      <>
        {part(text.slice(0, start))}
        <mark>{part(spoken)}</mark>
        {part(text.slice(start + spoken.length))}
      </>
    );
  }
  const matches = (terms ?? []).map((entry) => ({
    offset: text.indexOf(entry.term),
    value: entry.term,
    entry,
  }));
  const ranges = [
    ...matches,
    ...(emphasis
      ? [{ offset: text.indexOf(emphasis), value: emphasis, entry: null }]
      : []),
  ].sort((a, b) => a.offset - b.offset);
  let cursor = 0;
  const parts = [];
  for (const { offset, value, entry } of ranges) {
    if (offset < cursor) continue;
    parts.push(text.slice(cursor, offset));
    parts.push(
      entry ? (
        <Term key={offset} entry={entry} />
      ) : (
        <strong key={offset}>{value}</strong>
      ),
    );
    cursor = offset + value.length;
  }
  return (
    <>
      {parts}
      {text.slice(cursor)}
    </>
  );
}
function IllustratedGuide({ block }: { block: ApiSchema<"LessonBlockDto"> }) {
  const [active, setActive] = useState(0);
  const frame = block.frames![active];
  return (
    <figure className="lessonDiagram guideSteps">
      <figcaption>{block.text}</figcaption>
      <div>
        {block.steps?.map((title, i) => (
          <button
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            key={i}
          >
            {title}
          </button>
        ))}
      </div>
      <section aria-live="polite">
        <pre>{frame.screen}</pre>
        {frame.percent !== undefined && (
          <meter
            min={0}
            max={100}
            value={frame.percent}
            aria-label={frame.screen}
          />
        )}
        <p>{frame.explanation}</p>
      </section>
    </figure>
  );
}
export function LessonBlock({
  refresh,
  spoken,
  course,
  block,
}: {
  refresh: () => Promise<void>;
  spoken?: string;
  course: string;
  block: ApiSchema<"LessonBlockDto">;
}) {
  const t = useT();
  const { kind, text, steps } = block;
  switch (kind) {
    case "tokens":
      return <TokenDemo initial={text} />;
    case "context":
      return <ContextDemo prompt={text} messages={steps ?? []} />;
    case "approval":
      return <ApprovalDemo prompt={text} />;
    case "heading":
      return (
        <h2>
          <RichText block={block} spoken={spoken} />
        </h2>
      );
    case "solution":
      return (
        <details className="box">
          <summary>{t("courses.practiceSolution")}</summary>
          <div style={{ whiteSpace: "pre-wrap" }}>
            <RichText block={block} spoken={spoken} />
          </div>
        </details>
      );
    case "code":
      return (
        <pre className="lessonCode">
          <code>{text}</code>
        </pre>
      );
    case "scenario":
    case "exercise":
      return block.practice ? (
        <Practice
          refresh={refresh}
          course={course}
          prompt={text}
          task={block.practice}
          code={kind === "exercise"}
        />
      ) : null;
    case "video":
    case "download":
    case "prompt":
      return <MaterialBlock block={block} />;
    case "diagram":
      if (block.frames) return <IllustratedGuide block={block} />;
      return (
        <figure className="lessonDiagram">
          <ol>
            {steps?.map((step, index) => (
              <li key={index}>
                <span>{step}</span>
                {index < steps.length - 1 && (
                  <ArrowRight aria-hidden="true" size={18} />
                )}
              </li>
            ))}
          </ol>
          <figcaption>{text}</figcaption>
        </figure>
      );
    case "example":
      return (
        <blockquote>
          <RichText block={block} spoken={spoken} />
        </blockquote>
      );
    case "question":
      return (
        <>
          <h2>{t("courses.try")}</h2>
          <p>
            <RichText block={block} spoken={spoken} />
          </p>
        </>
      );
    case "explanation":
      return (
        <details className="box">
          <summary>{t("courses.explanation")}</summary>
          <p>
            <RichText block={block} spoken={spoken} />
          </p>
        </details>
      );
    case "paragraph":
      return (
        <div className="lessonText">
          <RichText block={block} spoken={spoken} />
        </div>
      );
  }
}
