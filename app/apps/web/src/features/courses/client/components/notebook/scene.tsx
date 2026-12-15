"use client";
import { useState, Fragment } from "react";
import type { ApiSchema } from "@/lib/api.types";
import { sceneNames, type Scene } from "../../../shared/notebook.types";
import { MacWindow } from "./examples";

function Picture({ type, screen }: { type: Scene; screen: string }) {
  const lines = screen.split("\n");
  switch (type) {
    case "term":
      return (
        <pre>
          <span className="nbPrompt">❯ </span>
          <b>{lines[0]}</b>
          {"\n"}
          {lines.slice(1).join("\n")}
          {"\n"}
          <span className="nbPrompt">❯ </span>
          <i className="nbCursor" />
        </pre>
      );
    case "files":
      return (
        <div className="nbPaper">
          <b>{lines[0]}</b>
          {lines.slice(1).map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      );
    case "diff":
      return (
        <pre>
          {lines.map((l, i) => (
            <span
              key={i}
              className={
                l.startsWith("+")
                  ? "nbPlus"
                  : l.startsWith("-")
                    ? "nbMinus"
                    : "nbSame"
              }
            >
              {l}
            </span>
          ))}
        </pre>
      );
    case "path":
      return (
        <div className="nbRoute">
          {lines[0].split(" › ").map((label, i) => (
            <Fragment key={i}>
              {i > 0 && <span aria-hidden="true">→</span>}
              <strong>{label}</strong>
            </Fragment>
          ))}
        </div>
      );
    case "chat":
      return (
        <div className="nbBubbles">
          {lines.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
      );
    case "bars":
      return <strong>{lines[0]}</strong>;
  }
}

export function GuideFigure({
  block,
  type,
}: {
  block: ApiSchema<"LessonBlockDto">;
  type: Scene;
}) {
  const [active, setActive] = useState(0);
  const { steps, frames } = block;
  if (!frames?.length || !steps?.length) return null;
  const buttons = steps.map((label, i) => (
    <button key={i} onClick={() => setActive(i)} aria-pressed={i === active}>
      {label}
      {type === "bars" && (
        <span>
          <i style={{ width: frames[i].percent + "%" }} />
        </span>
      )}
    </button>
  ));
  const panels = (
    <div className="nbStack">
      {frames.map((frame, i) => (
        <div key={i} inert={active !== i}>
          <Picture type={type} screen={frame.screen} />
        </div>
      ))}
    </div>
  );
  return (
    <figure
      className={"macScene nbWalk illustratedSteps nb-" + type}
      aria-label={block.text}
    >
      <MacWindow title={sceneNames[type]}>
        {type !== "bars" && (
          <div className="nbSteps" role="group" aria-label="A példa részei">
            {buttons}
          </div>
        )}
        <div className="nbDisplay">
          <div className="nbScreen">
            {type === "bars" ? (
              <div className="nbChart">
                {panels}
                {buttons}
              </div>
            ) : (
              panels
            )}
          </div>
          <div className="nbWhy" aria-live="polite">
            <div className="nbStack">
              {frames.map((frame, i) => (
                <div key={i} inert={active !== i}>
                  <b>{steps[i]}</b>
                  {frame.explanation}
                </div>
              ))}
            </div>
          </div>
        </div>
      </MacWindow>
      <figcaption className="nbPager">
        <button disabled={active === 0} onClick={() => setActive(active - 1)}>
          Előző
        </button>
        <span>
          {active + 1} / {frames.length}
        </span>
        <button
          disabled={active === frames.length - 1}
          onClick={() => setActive(active + 1)}
        >
          Következő
        </button>
      </figcaption>
    </figure>
  );
}
