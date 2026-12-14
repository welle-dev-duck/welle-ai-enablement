"use client";
import { useState } from "react";
import { Icon, Fold } from "./icons";
import type { PageSlug, WorkshopCase } from "./landing.types";
import { Close, showDemo, closeOutside } from "./actions";
import { money } from "./estimate";

export function Method({
  slug,
  articles,
  cases,
  example,
  demoAction,
}: {
  slug: PageSlug;
  articles: { title: string; description: string }[];
  cases: WorkshopCase[];
  example: string;
  demoAction: string;
}) {
  const [topic, setTopic] = useState(0);
  const current = cases[topic];
  const descriptions = current
    ? [current.situation, current.prompt, current.check]
    : articles.map((a) => a.description);
  return (
    <>
      {current && (
        <div className="topicList" role="group" aria-label="Vezetői feladatok">
          {cases.map(({ title }, i) => (
            <button
              key={title}
              aria-pressed={i === topic}
              onClick={() => setTopic(i)}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      <div className="folds" aria-live="polite" aria-atomic="true">
        {articles.map(({ title }, i) => (
          <article key={title}>
            <Fold index={i} />
            <h3>{title}</h3>
            <p>{descriptions[i]}</p>
          </article>
        ))}
      </div>
      {slug === "engineering" ? (
        <a className="pill light" href="#tananyag">
          {example} <Icon direction="ne" />
        </a>
      ) : (
        <>
          <button className="pill light" onClick={showDemo}>
            {example} <Icon direction="ne" />
          </button>
          <dialog id="demo" aria-labelledby="demoTitle" onClick={closeOutside}>
            <Close />
            {current ? (
              <>
                <h2 id="demoTitle">
                  Mit javítanál <em>rajta?</em>
                </h2>
                <label htmlFor="managerTopic">Vezetői feladat</label>
                <select
                  id="managerTopic"
                  value={topic}
                  onChange={(e) => setTopic(Number(e.target.value))}
                >
                  {cases.map(({ title }, i) => (
                    <option key={title} value={i}>
                      {title}
                    </option>
                  ))}
                </select>
                <p id="situation">{current.situation}</p>
                <div className="answer">
                  <strong>AI-mintaválasz</strong>
                  <p id="exampleReply">{current.reply}</p>
                </div>
                <details key={topic} className="prompt" id="hintManager">
                  <summary>
                    Mit érdemes észrevenni? <Icon name="plus" />
                  </summary>
                  <p id="feedback">{current.feedback}</p>
                  {current.title === "Riportolás" && <Check manager />}
                  <strong>Így pontosíthatod a kérést</strong>
                  <p id="betterPrompt">{current.prompt}</p>
                </details>
                <small>
                  Előre megírt példák a workshop módszerének kipróbálásához.
                </small>
              </>
            ) : slug === "executive" ? (
              <Executive />
            ) : (
              <Automation />
            )}
            <button
              className="pill primary"
              onClick={(event) => {
                event.currentTarget.closest("dialog")?.close();
                const offer =
                  document.querySelector<HTMLDetailsElement>(
                    "#offers details",
                  )!;
                offer.open = true;
                offer.querySelector("summary")?.focus({ preventScroll: true });
                offer.scrollIntoView({ block: "center" });
              }}
            >
              {demoAction} <Icon direction="se" />
            </button>
          </dialog>
        </>
      )}
    </>
  );
}

function Automation() {
  const [index, setIndex] = useState(0);
  const [id, quantity, verdict, detail] = [
    [
      "AK-18",
      "24 darab ",
      "Egy új feladat az értékesítőnek.",
      "24 darab · pénteki szállítás. Az ajánlat kiküldése jóváhagyásra vár.",
    ],
    [
      "AK-19",
      "",
      "Pontosítás szükséges.",
      "A mennyiség hiányzik. A kolléga ellenőrzi a visszakérdezést. Új feladatok száma 0.",
    ],
    [
      "AK-17",
      "12 darab ",
      "A kérés már szerepel.",
      "Az üzenet a meglévő ügyhöz kerül. Új feladatok száma 0.",
    ],
  ][index];
  return (
    <>
      <h2 id="demoTitle">
        Levélből <em>feladat.</em>
      </h2>
      <p>
        Próbáld ki, mi történik egy beérkező ajánlatkéréssel. A bemutató helyben
        fut mintaadatokkal, külső rendszert nem módosít.
      </p>
      <label htmlFor="requestType">Beérkező üzenet</label>
      <select
        id="requestType"
        onChange={(e) => setIndex(e.target.selectedIndex)}
      >
        <option>Új ajánlatkérés</option>
        <option>Hiányzó mennyiség</option>
        <option>Ismételt beküldés</option>
      </select>
      <p id="requestBody">
        {id} · „Kérünk ajánlatot {quantity}irodai székre, pénteki szállítással.”
      </p>
      <div className="answer" aria-live="polite">
        <strong id="verdict">{verdict}</strong>
        <p id="arithmetic">{detail}</p>
      </div>
    </>
  );
}
function Executive() {
  const [full, setFull] = useState(false);
  return (
    <>
      <h2 id="demoTitle">
        Hogyan <em>kérdeznél?</em>
      </h2>
      <p>
        Az új ajánlatból hiányzik az adatköltöztetés díja. Próbáld ki, hogyan
        változik az AI válasza, ha pontosítod a kérésed.
      </p>
      <div className="compare">
        <div>
          <span>Jelenlegi partner</span>
          <b>420 000 Ft/hó</b>
          <span>Egyszeri díj nélkül</span>
        </div>
        <div>
          <span>Új partner</span>
          <b>365 000 Ft/hó</b>
          <span>+ 480 000 Ft átállás</span>
        </div>
      </div>
      <div
        className="questionsToAI"
        role="group"
        aria-label="Válassz egy kérdést"
      >
        <button aria-pressed={!full} onClick={() => setFull(false)}>
          Melyik ajánlat olcsóbb?
        </button>
        <button aria-pressed={full} onClick={() => setFull(true)}>
          Hasonlítsd össze a teljes első évet. Melyik díj hiányzik, és mekkora
          összegnél változna a sorrend?
        </button>
      </div>
      <div className="answer" aria-live="polite">
        <strong>AI-mintaválasz</strong>
        <p id="exampleReply">
          {full
            ? "Az első év jelenleg 5 040 000 Ft. Az új ajánlat 4 860 000 Ft az átállással együtt, plusz az ismeretlen költöztetési díj. 180 000 Ft-os díjnál az éves költség azonos."
            : "Az új partner havidíja 55 000 Ft-tal alacsonyabb."}
        </p>
      </div>
      <p id="coach">
        {full
          ? "Ellenőrizd a számítást. A havi különbség 12 × 55 000 Ft, ebből vond le a 480 000 Ft-os átállást. A hiányzó díjra kérj írásos árat."
          : "A havidíj helyes, de az átállás kimaradt. Próbáld ki a második kérdést."}
      </p>
      {full && <Check />}
      <small>A két válasz előre megírt oktatási példa.</small>
    </>
  );
}
function Check({ manager = false }: { manager?: boolean }) {
  const [fee, setFee] = useState(manager ? 6 : 240000);
  const label = manager ? fee + " db" : money(fee);
  const oldCost = 420000 * 12,
    newCost = 365000 * 12 + 480000 + fee,
    difference = oldCost - newCost;
  return (
    <div id={manager ? "reportExample" : "selfCheck"}>
      <label htmlFor="migration">
        {manager ? "Téves jelzések" : "Próbáld ki más költöztetési díjjal"}{" "}
        <output id="cost" htmlFor="migration">
          {label}
        </output>
      </label>
      <input
        type="range"
        min={0}
        max={manager ? 16 : 360000}
        step={manager ? 1 : 10000}
        value={fee}
        aria-valuetext={label}
        id="migration"
        onChange={(e) => setFee(e.target.valueAsNumber)}
      />
      <div aria-live="polite" className={manager ? "answer" : ""}>
        <strong id="verdict">
          {manager
            ? "A tényleges arány " + (16 - fee) + "%."
            : difference === 0
              ? "Az első évben ugyanannyiba kerülnek."
              : (difference > 0 ? "Váltással" : "A jelenlegi partnerrel") +
                " az első évben " +
                money(Math.abs(difference)) +
                " a megtakarítás."}
        </strong>
        <p id="arithmetic">
          {manager
            ? fee === 8
              ? "Nincs változás a múlt héthez képest."
              : Math.abs(8 - fee) +
                " százalékponttal " +
                (fee < 8 ? "magasabb" : "alacsonyabb") +
                " a múlt hetinél."
            : "Jelenlegi partner " +
              money(oldCost) +
              " · Új partner " +
              money(newCost)}
        </p>
      </div>
    </div>
  );
}
