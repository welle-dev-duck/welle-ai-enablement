"use client";
import { useEffect, useRef, useState } from "react";
import type { ApiSchema } from "@/lib/api.types";
import type { NoteSection, Notebook } from "../../../shared/notebook.types";
import { GuideFigure } from "./scene";
import { NotebookLab } from "./labs";
import { CopyRequest } from "./examples";
import { Term } from "../lesson-block";
import { Practice } from "../practice";

export function IllustratedNotebook({
  note,
  lesson,
  course,
  refresh,
  read,
}: {
  note: Notebook;
  lesson: ApiSchema<"PlayerDto">;
  course: string;
  refresh: () => Promise<void>;
  read: (index: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const { blocks } = lesson;
  const terms = Array.from(
    new Map(
      blocks.flatMap((b) => b.terms ?? []).map((term) => [term.term, term]),
    ).values(),
  );
  const heads = blocks.flatMap((b, i) =>
    b.kind === "heading" ? [{ i, title: b.text }] : [],
  );
  const diagram = blocks.find((b) => b.frames?.length);
  const prompt = blocks.findLast((b) => b.kind === "prompt")?.text;
  const check = blocks.findLast((b) => b.kind === "scenario");
  const explanation = blocks.findLast((b) => b.kind === "explanation");
  const practice = blocks.findIndex((b) => b.practice);
  const [word, ...meaning] = (blocks[3]?.text ?? "").split(" · ");
  const intro = note.type === "intro" ? note.intro : blocks[2]?.text;
  const parts: NoteSection[] =
    note.type === "intro"
      ? note.parts
      : [
          {
            key: "fogalom",
            name: word,
            body: (
              <>
                <p>{meaning.join(" · ")}</p>
                {terms.length > 0 && (
                  <details className="nbWords">
                    <summary>Szómagyarázatok a leckéhez</summary>
                    <dl>
                      {terms.slice(0, 8).map((entry) => (
                        <div key={entry.term}>
                          <dt>
                            <Term entry={entry} />
                          </dt>
                          <dd>{entry.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </>
            ),
          },
          ...(diagram
            ? [
                {
                  key: "pelda",
                  name: diagram.text,
                  body: (
                    <>
                      <p className="nbHelp">
                        {note.type === "bars"
                          ? "Válassz egy sávot, és olvasd el alatta, mit jelent."
                          : "Kattints a feliratokra, vagy haladj a Következő gombbal."}{" "}
                        A példa csak itt változik, a gépeden nem indít
                        parancsot.
                      </p>
                      <GuideFigure block={diagram} type={note.type} />
                    </>
                  ),
                },
              ]
            : []),
          ...(note.lab
            ? [
                {
                  key: "proba",
                  name: note.lab.title,
                  body: (
                    <div className="nbLab">
                      <NotebookLab lab={note.lab} />
                    </div>
                  ),
                },
              ]
            : []),
          ...(prompt
            ? [
                {
                  key: "keres",
                  name: "Így kérhetsz segítséget",
                  body: (
                    <div className="nbRequest">
                      <blockquote className="nbExample">{prompt}</blockquote>
                      <CopyRequest text={prompt} />
                    </div>
                  ),
                },
              ]
            : []),
          ...(check?.practice
            ? [
                {
                  key: "ellenorzes",
                  name: "Ellenőrizd magad",
                  body: (
                    <Practice
                      refresh={refresh}
                      course={course}
                      prompt={check.text}
                      task={check.practice}
                      code={false}
                    />
                  ),
                },
              ]
            : []),
          {
            key: "tovabb",
            name: "A lecke részletei",
            body: (
              <>
                {explanation && <p>{explanation.text}</p>}
                <div className="nbShortcuts">
                  <button className="link" onClick={() => read(0)}>
                    Teljes lecke és felolvasás
                  </button>
                  {practice >= 0 && (
                    <button className="link" onClick={() => read(practice)}>
                      Gyakorlat megnyitása
                    </button>
                  )}
                </div>
                {heads.length > 0 && (
                  <details className="nbWords">
                    <summary>Ugrás a tananyag egy részéhez</summary>
                    {heads.map(({ i, title }) => (
                      <button key={i} onClick={() => read(i)}>
                        {title}
                      </button>
                    ))}
                  </details>
                )}
              </>
            ),
          },
        ];
  useEffect(() => {
    const headings =
      root.current?.querySelectorAll<HTMLElement>(".nbText>section>h2");
    const toolbar = root.current
      ?.closest(".lessonPlayer")
      ?.querySelector(".lessonTools");
    function sync() {
      if (!headings) return;
      const limit = (toolbar?.getBoundingClientRect().bottom ?? 0) + 64;
      setActive(
        Array.from(headings).findLast(
          (h) => h.getBoundingClientRect().top <= limit,
        )?.id ?? "",
      );
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  function jump(id: string) {
    const heading = document.getElementById(id);
    heading?.focus({ preventScroll: true });
    if (id === "nbStart") window.scrollTo(0, 0);
    else heading?.scrollIntoView({ block: "start" });
    setActive(id);
  }
  return (
    <div id="notebook" ref={root}>
      <div className="nbLayout">
        <div className="nbIntro">
          <h1 tabIndex={-1} id="nbStart">
            {lesson.title}
            {note.type === "intro" ? "?" : ""}
          </h1>
          <p>{intro}</p>
        </div>
        <nav className="nbToc" aria-label="Ezen az oldalon">
          <b>Ezen az oldalon</b>
          {parts.map(({ key, name }, i) => (
            <button
              key={key}
              aria-current={active === key ? "location" : undefined}
              onClick={() => jump(key)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {name}
            </button>
          ))}
          <button onClick={() => jump("nbStart")}>↑　A lap tetejére</button>
        </nav>
        <div className="nbText">
          {note.type === "intro" && note.tree}
          {parts.map(({ key, name, body }) => (
            <section key={key}>
              <h2 tabIndex={-1} id={key}>
                {name}
              </h2>
              {body}
            </section>
          ))}
          <button className="link nbTop" onClick={() => jump("nbStart")}>
            ↑　Vissza a tartalomjegyzékhez
          </button>
        </div>
      </div>
    </div>
  );
}
