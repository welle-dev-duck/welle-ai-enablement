"use client";
import { useState, type ReactNode, Fragment } from "react";

export function MacWindow({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="macShell">
      <div className="macBar">
        <i aria-hidden="true" />
        {title}
      </div>
      <div className="macBody">{children}</div>
    </div>
  );
}
export function CopyRequest({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  return (
    <button
      className="link"
      onClick={async (e) => {
        const sample =
          e.currentTarget.parentElement?.parentElement?.querySelector(
            ".nbExample",
          );
        try {
          await navigator.clipboard.writeText(text);
          setStatus("Másolva");
        } catch {
          if (sample) {
            window.getSelection()?.selectAllChildren(sample);
            setStatus("Kijelölve");
          }
        }
      }}
      onBlur={() => setStatus("")}
    >
      {status || "Másolás"}
    </button>
  );
}
export function SkillTree({
  skills,
  examples,
}: {
  skills: string[];
  examples: string[];
}) {
  const [active, setActive] = useState(0);
  return (
    <>
      <figure className="macScene" lang="en">
        <MacWindow title="cadence — zsh">
          <pre>
            <span className="nbPrompt">❯ </span>
            <b>tree</b> -d skills{"\n"}
            <span>skills</span>
            {"\n"}
            {skills.map((name, i) => (
              <Fragment key={name}>
                <em>{i === skills.length - 1 ? "└──" : "├──"}</em>{" "}
                <button
                  data-skill={i}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                >
                  {name}
                </button>
                {"\n"}
              </Fragment>
            ))}
            {"\n"}
            {skills.length} directories{"\n"}
            <span className="nbPrompt">❯ </span>
            <i className="nbCursor" />
          </pre>
          <div className="nbExample" aria-live="polite">
            <b>/{skills[active]}</b> {examples[active]}
          </div>
        </MacWindow>
      </figure>
      <div className="nbTip">
        Válassz egy mappát a mintakéréshez.
        <CopyRequest text={"/" + skills[active] + " " + examples[active]} />
      </div>
      <p>
        A <strong>skill</strong> egy újrahasználható munkamódszer. A hozzá
        tartozó <code>SKILL.md</code> fájl írja le az agentnek, hogyan végezze
        el a feladatot. A fenti öt mappa a fejlesztés öt lépését követi.
      </p>
    </>
  );
}
export function AgentPicker() {
  const [active, setActive] = useState("claude");
  return (
    <figure className="nbAgents">
      <div
        className="nbChooser"
        role="group"
        aria-label="Agent kiválasztása a terminálpéldához"
      >
        {[
          ["Claude Code", "claude"],
          ["Codex", "codex"],
          ["OpenCode", "opencode"],
          ["GitHub Copilot", "copilot"],
          ["Gemini CLI", "gemini"],
        ].map(([label, cmd]) => (
          <button
            key={cmd}
            aria-pressed={active === cmd}
            onClick={() => setActive(cmd)}
          >
            {label}
          </button>
        ))}
      </div>
      <MacWindow title="cadence — zsh">
        <span className="nbPrompt">❯ </span>cd ~/repos/cadence
        <br />
        <span className="nbPrompt">❯ </span>
        <span id="nbCli" aria-live="polite">
          {active}
        </span>
        <i className="nbCursor" />
      </MacWindow>
    </figure>
  );
}
export function CadenceRating({ compact = false }: { compact?: boolean }) {
  const [rating, setRating] = useState(0);
  const count = rating ? 3 : 2;
  const average = ((9 + rating) / count).toLocaleString("hu-HU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const votes = (
    <div role="group" aria-label="A te értékelésed">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          data-rating={n}
          aria-label={n + " csillag"}
          aria-pressed={rating === n}
          onClick={() => setRating(n)}
        >
          {rating >= n ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
  if (compact)
    return (
      <>
        <p>
          Korábban két diák 4 és 5 csillagot adott. Válassz értéket kétszer.
          Figyeld meg a lista és az adatlap átlagát.
        </p>
        <div className="nbTree">
          <div>
            Kurzuslista<b>{average} / 5</b>
          </div>
          <div>
            Adatlap<b>{average} / 5</b>
          </div>
        </div>
        <div className="nbRate">{votes}</div>
        <output>
          {count} értékelés.{" "}
          {rating
            ? "A saját szavazatod " + rating + " csillag."
            : "Te még nem szavaztál."}
        </output>
      </>
    );
  return (
    <figure
      className="macScene nbSite"
      aria-label="A Cadence értékelésének kipróbálása"
    >
      <div className="macShell">
        <div className="macBar">
          <i aria-hidden="true" />
          <span>cadence.local</span>
        </div>
        <div className="nbWeb">
          <div className="nbWebMenu">
            <b>Cadence</b>Kurzusok　 Belépés
          </div>
          <div className="nbWebHero">
            <strong>
              TypeScript
              <br />
              alapok
            </strong>
            <span>Két korábbi értékelés · 4 és 5</span>
          </div>
          <div className="nbVote">
            {votes}
            <output aria-live="polite">
              Átlag {average} / 5 · {count} értékelés
            </output>
            <button
              className="nbReset"
              disabled={!rating}
              onClick={() => setRating(0)}
            >
              Alaphelyzet
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
