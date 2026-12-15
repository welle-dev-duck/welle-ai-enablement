"use client";
import { useState } from "react";
import { useT } from "@/i18n/use-t";
import { apiJson } from "@/lib/api-client";
import {
  PracticeInputDtoSchema,
  PracticeResultDtoSchema,
} from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";

export function Practice({
  refresh,
  course,
  prompt,
  task,
  code,
}: {
  refresh: () => Promise<void>;
  course: string;
  prompt: string;
  task: ApiSchema<"PracticeDto">;
  code: boolean;
}) {
  const t = useT();
  const [result, setResult] = useState(task.latest);
  const [choice, setChoice] = useState(
    task.latest?.choice ?? (task.mode === "spec" ? 0 : -1),
  );
  const [order, setOrder] = useState<number[]>(
    task.mode === "sequence" && task.latest
      ? String(task.latest.choice)
          .split("")
          .map((n) => Number(n) - 1)
      : [],
  );
  function arrange(next: number[]) {
    setOrder(next);
    setChoice(
      next.length === task.options.length
        ? Number(next.map((i) => i + 1).join(""))
        : -1,
    );
  }
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  async function submit() {
    setPending(true);
    setError(false);
    try {
      const data = PracticeInputDtoSchema.parse({
        choice,
        version: task.version,
      });
      setResult(
        await apiJson(
          "/api/courses/" + course + "/practice/" + task.id,
          PracticeResultDtoSchema,
          { method: "POST", body: JSON.stringify(data) },
        ),
      );
      void refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="practice" data-mode={task.mode}>
      <fieldset disabled={pending}>
        <legend>{prompt}</legend>
        {task.mode === "sequence" ? (
          <>
            <p>{t("courses.pickStep")}</p>
            <ol>
              {order.map((i) => (
                <li key={i}>{task.options[i]}</li>
              ))}
            </ol>
            {task.options.map((step, i) => (
              <button
                type="button"
                className="textButton"
                data-step={i + 1}
                disabled={order.includes(i)}
                key={step}
                onClick={() => arrange([...order, i])}
              >
                {step}
              </button>
            ))}
            <button
              type="button"
              className="textButton"
              onClick={() => arrange([])}
            >
              {t("courses.resetOrder")}
            </button>
          </>
        ) : task.mode === "spec" ? (
          <>
            <label>
              {t("courses.practiceIncome")}
              <select
                value={choice < 0 ? 0 : Math.floor(choice / 2)}
                onChange={(e) =>
                  setChoice(
                    2 * Number(e.target.value) + (Math.max(choice, 0) % 2),
                  )
                }
              >
                {[0, 2].map((n, i) => (
                  <option value={i} key={i}>
                    {task.options[n].split(" · ")[0]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("courses.practiceProgress")}
              <select
                value={choice < 0 ? 0 : choice % 2}
                onChange={(e) =>
                  setChoice(
                    2 * Math.floor(Math.max(choice, 0) / 2) +
                      Number(e.target.value),
                  )
                }
              >
                {[0, 1].map((n) => (
                  <option value={n} key={n}>
                    {task.options[n].split(" · ")[1]}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          task.options.map((option, i) => (
            <label key={i}>
              <input
                type="radio"
                name={task.id}
                checked={choice === i}
                onChange={() => setChoice(i)}
              />
              {code ? <code>{option}</code> : <span>{option}</span>}
            </label>
          ))
        )}
        <button
          className="cta ink"
          disabled={choice < 0}
          onClick={() => void submit()}
        >
          {t("courses.checkPractice")}
        </button>
      </fieldset>
      {error && <p role="alert">{t("courses.practiceError")}</p>}
      {result && (
        <div key={result.id}>
          <strong role="status">
            {t(result.passed ? "courses.practicePass" : "courses.practiceFail")}
          </strong>
          <ul>
            {result.tests.map((test, i) => (
              <li data-pass={test.passed} key={i}>
                {t(test.passed ? "courses.practiceOk" : "courses.practiceMiss")}{" "}
                · {test.label}
              </li>
            ))}
          </ul>
          <details>
            <summary>{t("courses.practiceSolution")}</summary>
            <small>{t("courses.practiceAnswer")}</small>
            <pre>{result.answer}</pre>
            <p>{result.solution}</p>
          </details>
        </div>
      )}
    </div>
  );
}
