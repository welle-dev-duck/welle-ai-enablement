import "server-only";
import { Term } from "../../client/components/lesson-block";
import type { ApiSchema } from "@/lib/api.types";
import type { Notebook } from "../../shared/notebook.types";
import {
  AgentPicker,
  CadenceRating,
  SkillTree,
} from "../../client/components/notebook/examples";

const skills = [
  "grill-me",
  "to-spec",
  "to-tickets",
  "implement",
  "code-review",
];
const examples = [
  "Ask me one question at a time about course ratings. Start with who can rate a course.",
  "Write a spec for one rating per student and course. Include changing a rating from four to five stars.",
  "Split the spec into two testable tickets for adding a rating and updating it.",
  "Implement the first ticket. Run the tests and report the results.",
  "Check that changing a rating updates the original record. Verify the count and the average.",
];
const steps = [
  [
    "Kifaggatás",
    "Ki értékelhet egy kurzust? Módosíthatja később a szavazatát?",
  ],
  [
    "Specifikáció",
    "Rögzíted, hogy egy diák kurzusonként egy értékelést adhat, egytől öt csillagig.",
  ],
  [
    "Feladatbontás",
    "Külön feladatot írsz az első értékelésre és a módosítására.",
  ],
  [
    "Megvalósítás",
    "Az agent elkészíti az első változatot, majd lefuttatja a teszteket.",
  ],
  [
    "Átnézés",
    "Négy csillagról ötre váltasz. Ellenőrzöd, hogy továbbra is egy szavazatod van.",
  ],
];
function ProcessSteps({
  skills,
  steps,
}: {
  skills: string[];
  steps: string[][];
}) {
  return (
    <figure className="nbProcess">
      <ol>
        {steps.map(([name, detail], i) => (
          <li key={name}>
            <div>
              <b>{name}</b>
              <code>/{skills[i]}</code>
            </div>
            {detail}
          </li>
        ))}
      </ol>
    </figure>
  );
}
export function introNotebook(term?: ApiSchema<"TermDto">): Notebook {
  return {
    type: "intro",
    intro: (
      <>
        Hogyan lesz egy ötletből működő funkció? A{" "}
        {term ? <Term entry={term} /> : "Cadence"} kurzusplatform példáján
        kipróbálod, hogyan dolgozhatsz együtt egy kódoló agenttel. Ez egy
        AI-segítő, amely kérésedre elolvassa, módosítja és ellenőrzi a program
        kódját.
      </>
    ),
    tree: <SkillTree skills={skills} examples={examples} />,
    parts: [
      {
        key: "modszer",
        name: "Mit tanulsz meg?",
        body: (
          <>
            <p>
              Egy ötletből öt lépésben jutsz el az ellenőrzött funkcióig. Nézzük
              meg, hogyan működik ez a Cadence csillagos értékelésénél.
            </p>
            <ProcessSteps skills={skills} steps={steps} />
          </>
        ),
      },
      {
        key: "kontextus",
        name: "A munka felosztása",
        body: (
          <>
            <p>
              Az agent egyszerre csak véges mennyiségű szöveggel dolgozhat. Ebbe
              a <strong>kontextusablakba</strong> kerül a beszélgetés, a
              beolvasott kód és a tesztek kimenete is.
            </p>
            <p>
              Ha az értékelés mentése már működik, a következő lépéshez elég
              lehet a mentés szabályait és a teszteredményeket átadni. A
              kurzusban megtanulod, mikor érdemes folytatni, tömöríteni vagy új
              munkamenetet indítani.
            </p>
          </>
        ),
      },
      {
        key: "cadence",
        name: "A Cadence projekt",
        body: (
          <>
            <p>
              A Cadence egy TypeScript és Node.js alapú oktatási alkalmazás. A
              diákok kurzust vásárolhatnak, leckéket nézhetnek meg és kvízeket
              tölthetnek ki.
            </p>
            <p>
              Adj négy csillagot a TypeScript-kurzusnak, majd módosítsd ötre.
              Figyeld meg, hogyan változik az átlag és az értékelések száma.
            </p>
            <CadenceRating />
            <p>
              A böngészős gyakorlatokban mintaadatokkal próbálod ki a csillagos
              értékelést, a hozzászólásokat és az oktatói statisztikákat.
            </p>
          </>
        ),
      },
      {
        key: "ugynok",
        name: "Melyik agentet használd?",
        body: (
          <>
            <p>
              A bemutatókban a Claude Code-ot látod. A terminál egy ablak, ahol
              szöveges utasításokkal irányíthatod a számítógépet.
            </p>
            <p className="nbHelp">
              Kattints egy névre, és nézd meg, hogyan változik az indítóparancs
              az ablak utolsó sorában. Ez csak egy minta, semmit sem kell
              begépelned.
            </p>
            <AgentPicker />
            <h3>Az első kérés a Claude Code-ban</h3>
            <p>
              Először derítsd ki, hogyan működik a meglévő kód. Az alábbi
              példában azt kérjük az agenttől, hogy keresse meg, hol ellenőrzi a
              rendszer a lecke elérését.
            </p>
            <figure className="macScene" lang="en">
              <div className="macShell">
                <div className="macBar">
                  <i aria-hidden="true"></i>cadence — Claude Code
                </div>
                <div className="macBody">
                  <div className="nbClaude">
                    <b>✳ Claude Code</b>
                    <span>~/repos/cadence</span>
                  </div>
                  <div className="nbQuery">
                    <span className="nbPrompt">❯</span> Where does Cadence check
                    lesson access? Show me the relevant code without editing any
                    files.<i className="nbCursor"></i>
                  </div>
                  <div className="nbMode">plan mode on</div>
                </div>
              </div>
            </figure>
            <p>
              Ha most ismerkedsz a Claude Code-dal, a harmadik fejezetben külön
              végigmegyünk a használatán.
            </p>
          </>
        ),
      },
      {
        key: "alapok",
        name: "Mit kell tudnod előre?",
        body: (
          <>
            <p>
              <strong>Kódolvasás.</strong> Elég, ha egy rövid függvényről el
              tudod mondani, milyen adatot kap, és mit ad vissza.
            </p>
            <p>
              <strong>Terminálhasználat.</strong> Jó, ha tudod, hogy a{" "}
              <code>cd</code> parancs könyvtárat vált, az <code>ls</code> pedig
              kilistázza a tartalmát. A helyi kurzushoz semmit sem kell
              telepítened.
            </p>
          </>
        ),
      },
      {
        key: "eredmeny",
        name: "Hova jutsz el?",
        body: (
          <>
            <p>
              A kurzus végére önállóan is fel tudsz bontani egy funkciót kisebb
              feladatokra. Minden lépésnél meg tudod mondani, mire van szüksége
              az agentnek, és milyen próbával ellenőrzöd az eredményt.
            </p>
            <p>
              Ha egy diák négy csillagról ötre vált, miből derül ki, hogy a régi
              értékelése módosult?
            </p>
            <details>
              <summary>Válasz ellenőrzése</summary>
              <p>
                A példában az átlag 4,33-ról 4,67-re nő, az értékelések száma
                három marad. A diákhoz és a kurzushoz továbbra is egyetlen
                értékelés tartozik, az értéke pedig öt.
              </p>
            </details>
          </>
        ),
      },
    ],
  };
}
