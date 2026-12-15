"use client";
import { useState } from "react";
import type { Lab } from "../../../shared/notebook.types";
import { MacWindow, CadenceRating } from "./examples";

function FolderLab() {
  const [step, setStep] = useState(0);
  const inside = step === 2 || step === 3;
  const lines = [
    "❯ ",
    "❯ ls\ncadence   Pictures",
    "❯ cd cadence",
    "❯ ls\npackage.json   app   scripts",
    "❯ cd ..",
  ];
  const results = [
    "Először nézd meg a mappa tartalmát.",
    "Az ls megmutatta a mappákat. A fájlt a cadence mappában keresd.",
    "A cd parancs mappát váltott. Most listázd ki, mi van benne.",
    "Megtaláltad! Az ls kiírta a fájl nevét. A fájl tartalma nem változott. Lépj vissza, ha újra kipróbálnád.",
    "A cd .. visszaléptetett a saját mappádba.",
  ];
  return (
    <>
      <p>
        Most a saját mappádban állsz. A cél, hogy a képernyőn megjelenjen a{" "}
        <code>package.json</code> fájl neve. Válassz az ablak alatti gombok
        közül.
      </p>
      <figure className="macScene">
        <MacWindow title="Terminal">
          <div className="nbPrompt">
            Aktuális mappa · Saját{inside ? " / cadence" : ""}
          </div>
          <pre>{lines[step]}</pre>
        </MacWindow>
      </figure>
      <div className="nbCommands">
        <button onClick={() => setStep(inside ? 3 : 1)}>
          Tartalom listázása
        </button>
        <button disabled={inside} onClick={() => setStep(2)}>
          Belépés a cadence mappába
        </button>
        <button disabled={!inside} onClick={() => setStep(4)}>
          Vissza egy szintet
        </button>
      </div>
      <output>{results[step]}</output>
    </>
  );
}
function TicketLab() {
  const [done, setDone] = useState<number[]>([]);
  const names = [
    "Alapozás",
    "Oldalváz",
    "Áttekintés",
    "Részletek",
    "Kvíz és országok",
  ];
  const prior = [-1, 0, 1, 1, 3];
  const ready = prior.map(
    (n, i) => !done.includes(i) && (n < 0 || done.includes(n)),
  );
  return (
    <>
      <p>
        Jelöld késznek a feladatokat egyenként. A következő lépés akkor nyílik
        meg, ha az előfeltétele kész.
      </p>
      <div className="nbTree">
        {names.map((name, i) => (
          <button
            key={i}
            disabled={!ready[i]}
            onClick={() => setDone([...done, i])}
          >
            #{i + 5} · {name}
            <span>
              {done.includes(i)
                ? "Kész"
                : ready[i]
                  ? "Indulhat"
                  : "Előfeltétel · #" + (prior[i] + 5)}
            </span>
          </button>
        ))}
      </div>
      <output>
        {done.length === 5
          ? "Mind az öt jegy kész. Most ellenőrizd együtt a két nézetet."
          : "Indítható feladatok · " +
            ready.flatMap((ok, i) => (ok ? ["#" + (i + 5)] : [])).join(", ")}
      </output>
      <button className="link" onClick={() => setDone([])}>
        Újrakezdem
      </button>
    </>
  );
}
function DecisionLab() {
  const tree: [string, number | string, number | string][] = [
    [
      "Másik embernek vagy másik programnak adod át?",
      "Átadás. Írd le a célt, a jelenlegi állapotot és a következő próbát.",
      1,
    ],
    [
      "Szükség lesz a mostani előzményre?",
      2,
      "Tiszta lap. Mentsd a kész munkát, majd új beszélgetésben kezdd a független feladatot.",
    ],
    [
      "Van elég hely, és ugyanitt szeretnéd folytatni?",
      "Folytatás. Maradj ebben a beszélgetésben, hogy a részletek kéznél legyenek.",
      3,
    ],
    [
      "Önállóan elvégezhető a következő feladat külön is?",
      "Subagent. Adj pontos megbízást, és kérj rövid jelentést a végén.",
      "Tömörítés. Rögzítsd a feltételeket, majd ellenőrizd a kivonatot, mielőtt továbblépsz.",
    ],
  ];
  const [path, setPath] = useState<{ question: string; answer: string }[]>([]);
  const [step, setStep] = useState<number | string>(0);
  const node = typeof step === "number" ? tree[step] : null;
  return (
    <>
      <p>
        Gondolj egy feladatra, amelyen épp dolgozol. A válaszok csak javaslatot
        adnak.
      </p>
      <div className="nbDecision">
        <strong aria-live="polite">{node ? node[0] : step}</strong>
        {["Igen", "Nem"].map((answer, i) => (
          <button
            className={i ? "link" : "primary"}
            key={answer}
            disabled={!node}
            onClick={() => {
              if (node) {
                setPath([...path, { question: node[0], answer }]);
                setStep(node[i + 1]);
              }
            }}
          >
            {answer}
          </button>
        ))}
        <button
          className="link"
          disabled={!path.length}
          onClick={() => {
            setPath([]);
            setStep(0);
          }}
        >
          Újrakezdem
        </button>
        <details>
          <summary>Eddigi válaszok ({path.length})</summary>
          {path.map(({ question, answer }) => (
            <p key={question}>
              {question} {answer}
            </p>
          ))}
        </details>
      </div>
    </>
  );
}
function MigrationLab() {
  const [stage, set] = useState(0);
  return (
    <>
      <p>
        Először készítsd el az új oszlop leírását, majd alkalmazd a mintatáblán.
        Figyeld, mikor jelenik meg a második oszlop.
      </p>
      <table>
        <thead>
          <tr>
            <th>Kurzus</th>
            {stage >= 2 && <th>Jegyzet</th>}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>TypeScript</td>
            {stage >= 2 && <td>{stage === 3 ? "Első lecke" : "—"}</td>}
          </tr>
        </tbody>
      </table>
      <button className="primary" onClick={() => set((stage + 1) % 4)}>
        {
          ["Leírás készítése", "Alkalmazás", "Jegyzet beírása", "Újrakezdem"][
            stage
          ]
        }
      </button>
      <output>
        {
          [
            "Egyetlen oszlop van.",
            "A leírás kész, az oszlop még hiányzik.",
            "A régi sor megmaradt, az új mező üres.",
            "A jegyzet most már olvasható.",
          ][stage]
        }
      </output>
    </>
  );
}
function Slider({ lab }: { lab: Extract<Lab, { kind: "number" }> }) {
  const [value, set] = useState(lab.start);
  const [percent, text] = lab.results[value - lab.min];
  return (
    <>
      <label>
        {lab.label}
        <input
          type="range"
          min={lab.min}
          max={lab.min + lab.results.length - 1}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <div className="nbMeter">
        <span style={{ width: Math.min(100, percent) + "%" }} />
      </div>
      <output>{text}</output>
    </>
  );
}
function Choices({ lab }: { lab: Extract<Lab, { kind: "select" }> }) {
  const [checked, set] = useState<number[]>([]);
  const [feedback, report] = useState("");
  const mismatch = lab.items.find(
    ([, correct], i) => checked.includes(i) !== Boolean(correct),
  );
  return (
    <>
      <p>{lab.task}</p>
      {lab.items.map(([label], i) => (
        <label className="nbTick" key={i}>
          <input
            type="checkbox"
            checked={checked.includes(i)}
            onChange={(e) => {
              set(
                e.target.checked
                  ? [...checked, i]
                  : checked.filter((v) => v !== i),
              );
              report("");
            }}
          />
          {label}
        </label>
      ))}
      <button
        className="primary"
        onClick={() =>
          report(
            mismatch
              ? "Nézd meg ezt a sort még egyszer. " + mismatch[2]
              : "Sikerült. " + lab.explanation,
          )
        }
      >
        Ellenőrzés
      </button>
      <output>{feedback}</output>
    </>
  );
}
export function NotebookLab({ lab }: { lab: Lab }) {
  switch (lab.kind) {
    case "folder":
      return <FolderLab />;
    case "decision":
      return <DecisionLab />;
    case "rating":
      return <CadenceRating compact />;
    case "tickets":
      return <TicketLab />;
    case "migration":
      return <MigrationLab />;
    case "number":
      return <Slider lab={lab} />;
    case "select":
      return <Choices lab={lab} />;
  }
}
