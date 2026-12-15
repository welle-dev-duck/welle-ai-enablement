"use client";
import { useState } from "react";
import { useT } from "@/i18n/use-t";

export function TokenDemo({ initial }: { initial: string }) {
  const t = useT();
  const [value, setValue] = useState(initial);
  const units =
    value.normalize().match(/[\p{L}\p{M}\p{N}]{1,4}|[^\s\p{L}\p{M}\p{N}]/gu) ??
    [];
  return (
    <section className="lessonDemo" data-demo="tokens">
      <h3>{t("courses.demoTokenTitle")}</h3>
      <p>{t("courses.demoTokenHint")}</p>
      <textarea
        rows={2}
        maxLength={300}
        aria-label={t("courses.demoTokens")}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="tokenStrip">
        {units.map((unit, i) => (
          <span key={i}>{unit}</span>
        ))}
      </div>
      <output>{t("courses.demoCount", { count: units.length })}</output>
      <button className="textButton" onClick={() => setValue(initial)}>
        {t("courses.demoReset")}
      </button>
    </section>
  );
}

export function ContextDemo({
  prompt,
  messages,
}: {
  prompt: string;
  messages: string[];
}) {
  const t = useT();
  const [count, setCount] = useState(0);
  return (
    <section className="lessonDemo" data-demo="context">
      <h3>{t("courses.demoContext")}</h3>
      <p>{prompt}</p>
      <ol>
        {messages.slice(Math.max(0, count - 3), count).map((text, i) => (
          <li key={i}>{text}</li>
        ))}
      </ol>
      <p role="status">
        {count > 3
          ? t("courses.demoDropped")
          : t("courses.demoWindow", { count })}
      </p>
      <button
        className="cta ink"
        onClick={() => setCount(count + 1)}
        disabled={count >= messages.length}
      >
        {t("courses.demoAdd")}
      </button>
      <button className="textButton" onClick={() => setCount(0)}>
        {t("courses.demoReset")}
      </button>
    </section>
  );
}

export function ApprovalDemo({ prompt }: { prompt: string }) {
  const t = useT();
  const [approved, decide] = useState<boolean | null>(null);
  return (
    <section className="lessonDemo" data-demo="approval">
      <h3>{t("courses.demoAction")}</h3>
      <p>{prompt}</p>
      <p role="status">
        {t(
          approved === null
            ? "courses.demoIdle"
            : approved
              ? "courses.demoYes"
              : "courses.demoNo",
        )}
      </p>
      <button
        className="cta ink"
        disabled={approved !== null}
        onClick={() => decide(false)}
      >
        {t("courses.demoReject")}
      </button>
      <button
        className="cta"
        disabled={approved !== null}
        onClick={() => decide(true)}
      >
        {t("courses.demoApprove")}
      </button>
      <button className="textButton" onClick={() => decide(null)}>
        {t("courses.demoReset")}
      </button>
    </section>
  );
}
