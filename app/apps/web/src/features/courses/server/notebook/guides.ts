import "server-only";
import type { ApiSchema } from "@/lib/api.types";
import type { Lab, Notebook } from "../../shared/notebook.types";
import { introNotebook } from "./intro";

// The original notebook numbers are mapped to stable lesson IDs, independent of catalog order.
type Guide = Exclude<Notebook, { type: "intro" }>;
function numberLab(
  title: string,
  label: string,
  min: number,
  max: number,
  start: number,
  calculate: (n: number) => [number, string],
): Lab {
  return {
    kind: "number",
    title,
    label,
    min,
    start,
    results: Array.from({ length: max - min + 1 }, (_, i) =>
      calculate(min + i),
    ),
  };
}
function selectLab(
  title: string,
  task: string,
  items: [string, number, string][],
  explanation: string,
): Lab {
  return { kind: "select", title, task, items, explanation };
}
const guides: Record<string, Guide> = {
  // 2 · Előfizetés és modell kiválasztása
  "01a2776c-d1d4-7103-8871-b9ff8ea2bcd5": {
    type: "bars",
    lab: numberLab(
      "Marad elég a tesztre?",
      "Az első válasz ára 1 és 10 pont között",
      1,
      10,
      5,
      (n) => [
        10 * n,
        `Az első válasz ${n} pont, így ${10 - n} marad. ${n <= 7 ? "A 3 pontos ellenőrzés még belefér." : "A 3 pontos ellenőrzéshez már kevés a maradék."}`,
      ],
    ),
  },
  // 3 · A projekt beállítása
  "01a277b3-726e-7c57-b641-2f38764e48bb": {
    type: "term",
    lab: { kind: "folder", title: "Keresd meg a projekt fájlját" },
  },
  // 4 · A Claude Code telepítése
  "01a277b3-726f-7656-a11f-c0f0ad4e12e1": { type: "term" },
  // 5 · A gyakorlatok futtatása
  "01a277b3-7270-741c-b328-fa59f6bd0c27": { type: "files" },
  // 6 · Adatbázis-migrációk
  "01a277b3-7272-7d90-b15f-feda91266e2f": {
    type: "files",
    lab: { kind: "migration", title: "Egészítsd ki a táblázatot" },
  },
  // 7 · Visszaállás tiszta lapra
  "01a277b3-7273-7d18-b75a-344571e8a9b2": {
    type: "files",
    lab: selectLab(
      "Mit vinnél át a próbába?",
      "Jelöld be, mi kell az elkülönített próbához.",
      [
        [
          "A beállítások listája",
          1,
          "Lista nélkül nehéz megmondani, mi változott.",
        ],
        ["A személyes profil törlése", 0, "Az eredeti profilt tartsd meg."],
        [
          "Ellenőrzött másolat",
          1,
          "A másolatból vissza is kell tudni olvasni a beállításokat.",
        ],
      ],
      "Most már van összehasonlítási alapod, és az eredeti is megmaradt.",
    ),
  },
  // 8 · A Request Logger telepítése
  "01a277b3-7274-7e2f-aafc-ce520b48d9ba": { type: "term" },
  // 9 · Eligazodás a Discordon
  "01a277b3-7275-709d-9cbe-7d5fd760470a": {
    type: "chat",
    lab: selectLab(
      "Mit írnál a segítségkérésbe?",
      "Válaszd ki, mit tennél a közös üzenetbe.",
      [
        [
          "A lecke száma és az elvárt eredmény",
          1,
          "A címzettnek tudnia kell, mit szerettél volna elérni.",
        ],
        [
          "A teljes személyes napló",
          0,
          "Csak az átnézett, szükséges részletet oszd meg.",
        ],
        [
          "A hiba rövid leírása adatok nélkül",
          1,
          "Írd le, mi jelent meg a várt eredmény helyett.",
        ],
      ],
      "A többiek látják a célt és a hibát is.",
    ),
  },
  // 10 · Modellek, harnessek, agentek, környezetek
  "01a277b3-7276-771d-9f5b-8f427955be6c": { type: "path" },
  // 11 · Nem-determinizmus
  "01a277b3-7277-7b9d-8d67-253d752db47e": { type: "chat" },
  // 12 · Körök és modellszolgáltatói kérések
  "01a277b3-7278-75db-be74-3e2647d1ead8": { type: "path" },
  // 13 · Munkamenetek és a kontextus
  "01a277b3-7279-78c5-9a56-e8792b45ec39": {
    type: "bars",
    lab: numberLab(
      "Mekkora fájl fér még be?",
      "A hozzáadott napló mérete",
      0,
      80,
      40,
      (n) => [
        45 + n,
        `45 + ${n} = ${45 + n} egység. ${n > 55 ? "A keretet " + (n - 55) + " egységgel túllépted. Rövidítsd a naplót." : 55 - n + " hely marad a válaszra."}`,
      ],
    ),
  },
  // 14 · Smart Zone / Dumb Zone
  "01a277b3-727a-7a20-a0b2-6c66fe5e470a": {
    type: "bars",
    lab: numberLab(
      "Hány kapcsolatot kell követni?",
      "Csapatok száma egy bajnokságban",
      2,
      16,
      5,
      (n) => [
        (100 * n * (n - 1)) / 240,
        `${n} csapatnál ${n} × ${n - 1} / 2 = ${(n * (n - 1)) / 2} különböző párosítás van. Ez a kapcsolatok növekedését szemlélteti, a modell hibaarányát nem méri.`,
      ],
    ),
  },
  // 15 · Állapotmentesség
  "01a277b3-727b-7325-be3f-1753ee5a78d3": { type: "files" },
  // 16 · Mennyibe került?
  "01a277b3-727c-7a37-ad1b-e371bca347d2": {
    type: "bars",
    lab: numberLab(
      "Mennyit ér az újrafelhasználás?",
      "A 20 egységből ennyi olvasható olcsóbban",
      0,
      20,
      10,
      (n) => [
        (100 * (40 - n)) / 40,
        `Új rész: ${20 - n} × 2 pont. Ismételt rész: ${n} × 1 pont. A háttér összesen ${40 - n} játékpontba kerül. A kérdés és a válasz díját külön számolnánk.`,
      ],
    ),
  },
  // 17 · Hallucináció
  "01a277b3-727f-7963-a9fa-03c6b4664ccd": { type: "chat" },
  // 18 · Effort
  "01a277b3-7281-7127-92f2-6360e538546e": {
    type: "path",
    lab: numberLab(
      "Változtasd meg a szállítmányt",
      "Ennyi alma érkezik",
      0,
      15,
      6,
      (n) => [
        (100 * (3 + n)) / 18,
        `A 23 almából 20 elfogyott. A maradék 3 mellé ${n} érkezett. Így most ${3 + n} alma van.`,
      ],
    ),
  },
  // 19 · Modellválasztás
  "01a277b3-7282-70c1-86b7-46fa0b21436d": {
    type: "bars",
    lab: numberLab(
      "Mikor fordul meg a sorrend?",
      "Az A modell újrapróbálkozásainak száma",
      0,
      5,
      3,
      (n) => [
        (100 * (2 + 2 * n)) / 12,
        `A teljes költsége ${2 + 2 * n} pont. B költsége 5 pont. Ha a két eredmény egyformán jó, ${n >= 2 ? "B" : "A"} az olcsóbb.`,
      ],
    ),
  },
  // 20 · Subagentek
  "01a277b3-7283-7657-8b33-0e9226307393": {
    type: "bars",
    lab: numberLab(
      "Mit kérsz vissza a segítőtől?",
      "A jelentés hossza a fő ablakban",
      1,
      80,
      5,
      (n) => [
        10 + n,
        `10 + ${n} = ${10 + n} egység a fő ablakban. ${n < 70 ? 70 - n + " egységet spórolsz a 80-hoz képest." : "Már nem takarítasz meg helyet. Kérj rövidebb jelentést."}`,
      ],
    ),
  },
  // 21 · Bevezető
  "01a277ba-138c-7cf3-9740-e9f135fad480": { type: "files" },
  // 22 · A Claude Code munkamenet kezelése
  "01a277ba-138d-71fd-a75c-dbfd9dd610e4": { type: "term" },
  // 23 · Promptolás a terminálban
  "01a277ba-138f-77d6-9d32-5cd48af4b68b": {
    type: "term",
    lab: selectLab(
      "Pontosítsd a kérést",
      "Mely sorok teszik ellenőrizhetővé a címcserét?",
      [
        [
          "A fájl neve @app/home.tsx",
          1,
          "A hely megjelölése nélkül több oldal is szóba jöhet.",
        ],
        ["Legyen nagyon jó!", 0, "Ebből nem derül ki, mi számít késznek."],
        [
          "Csak a főcím változzon My courses szövegre.",
          1,
          "Add meg a pontos új szöveget és a módosítás határát.",
        ],
      ],
      "A hely, a cél és a határ is világos.",
    ),
  },
  // 24 · Claude és a fejlesztőkörnyezeted
  "01a277ba-1390-7807-af3b-30f830bd0fc8": { type: "diff" },
  // 25 · Előre és vissza az időben
  "01a277ba-1390-774f-acd6-e2cd5e0f7673": { type: "files" },
  // 26 · Bash parancsok futtatása
  "01a277ba-1392-7cb0-9947-ad0a7fb17c4a": { type: "term" },
  // 27 · Engedélyek
  "01a277ba-1393-724d-b60e-1f46fe346519": {
    type: "chat",
    lab: selectLab(
      "Mennyi hozzáférés elég?",
      "A cél az ismertető megértése. Válaszd a legszűkebb elegendő műveletet.",
      [
        [
          "A README.md egyszeri elolvasása",
          1,
          "A kérdéshez magát a fájlt kell megismerni.",
        ],
        [
          "Az egész projekt átírása",
          0,
          "Az összefoglaláshoz nem kell módosítani.",
        ],
        ["A mappa elküldése másnak", 0, "A fájlt helyben is el lehet olvasni."],
      ],
      "Az egyszeri olvasás elég a magyarázathoz.",
    ),
  },
  // 28 · A kiinduló kontextusod
  "01a277ba-1394-7858-9c7e-fbc8959f7a31": { type: "bars" },
  // 29 · Mi foglal feleslegesen helyet a kontextusban?
  "01a277ba-1396-79b2-bd35-5a83a91d65de": {
    type: "bars",
    lab: selectLab(
      "Mit hagynál bekapcsolva?",
      "A feladat egy márkanév javítása a szövegben. Jelöld a szükséges elemeket.",
      [
        ["Szövegszerkesztő", 1, "Valamivel át kell írni az elgépelést."],
        ["Rajzeszköz", 0, "Ezúttal nem kell ábrát rajzolni."],
        [
          "A márkanév helyes írásmódja",
          1,
          "Minta nélkül nem tudod biztosan, hogyan írják a nevet.",
        ],
      ],
      "Kisebb lett a kérés, és megmaradt minden, ami a javításhoz kell.",
    ),
  },
  // 30 · A kontextus megjelenítése az állapotsorban
  "01a277ba-1397-7cc4-b3b4-c501115905b5": {
    type: "bars",
    lab: numberLab(
      "Olvasd le a szabad helyet",
      "A foglalt keret százaléka",
      0,
      100,
      60,
      (n) => [
        n,
        `${n}% foglalt, ${10000 - n * 100} egység szabad. ${n <= 50 ? "Az 5000 egységnyi fájl még elfér. A válaszra is hagyj helyet." : "Egy 5000 egységnyi fájlhoz már kevés a hely."}`,
      ],
    ),
  },
  // 31 · A kódbázis felderítése
  "01a277ba-1398-7a44-b0f6-7405d4872656": { type: "files" },
  // 32 · A /teach skill
  "01a277ba-139a-7607-8ed1-2ceadb402c62": { type: "path" },
  // 33 · Építs egy funkciót
  "01a277ba-139b-71c4-8c94-9337278f1a98": {
    type: "diff",
    lab: { kind: "rating", title: "Módosítsd a szavazatodat" },
  },
  // 34 · Miért gyenge a Plan Mode
  "01a277ba-139c-7c57-a075-52db8aac1f4c": { type: "chat" },
  // 35 · Grill → Execute → Clear
  "01a277ba-139d-7e26-ac9f-86b819b7044c": { type: "chat" },
  // 36 · Tömörítés
  "01a277ba-139f-7c0b-bdf9-b094f6c12dca": {
    type: "files",
    lab: selectLab(
      "Készíts pontos kivonatot",
      "Őrizd meg a két jóváhagyott szabályt.",
      [
        ["Bárki írhat.", 0, "A beiratkozás feltétele kimaradt."],
        [
          "Csak beiratkozott diák írhat kérdést.",
          1,
          "A hozzáférés feltételét is meg kell őrizni.",
        ],
        ["Az oktató válaszolhat.", 1, "A másik szereplőnek külön joga van."],
      ],
      "Az új beszélgetésben is eldönthető, ki mit tehet.",
    ),
  },
  // 37 · Átadás
  "01a277ba-13a2-730e-b25d-8094edde943d": {
    type: "files",
    lab: selectLab(
      "Csomagold össze az átadót",
      "Mit küldenél a következő munkatársnak?",
      [
        [
          "Cél és érintett fájl",
          1,
          "A címzettnek tudnia kell, mihez és hol fogjon hozzá.",
        ],
        [
          "A már lefuttatott próba eredménye",
          1,
          "Különítsd el az ellenőrzött állapotot az elképzeléstől.",
        ],
        [
          "Az összes félbehagyott színötlet",
          0,
          "A színválasztás most nem része a kérdésnek.",
        ],
        [
          "A következő próba és a várt eredmény",
          1,
          "Ettől lesz egyértelmű a folytatás.",
        ],
      ],
      "A címzett új beszélgetésből is folytathatja.",
    ),
  },
  // 38 · Törlés, tömörítés, átadás vagy subagent
  "01a277ba-13a4-7bc2-8ed3-fe1efe62aed5": {
    type: "path",
    lab: { kind: "decision", title: "Dönts a következő lépésről" },
  },
  // 39 · Automatikus tömörítés
  "01a277ba-13a5-7fa3-9f78-df89f80e7233": {
    type: "bars",
    lab: numberLab(
      "Mennyit adnál még hozzá?",
      "A következő rész mérete száz egységből",
      0,
      50,
      12,
      (n) => [
        65 + n,
        `65 + ${n} = ${65 + n}. ${n >= 35 ? "A mintakeretben nem marad hely a válaszra. Tarts szünetet és rögzítsd a döntéseket." : 35 - n + " egység marad. Gondold végig, mire lesz még szükség."}`,
      ],
    ),
  },
  // 40 · Az irányítás térképe
  "01a277bd-761c-74f5-b2cf-c45f0dec4bc2": { type: "bars" },
  // 41 · Irányítás mutatóval
  "01a277bd-761d-785f-98f9-c5bf802a6f46": { type: "files" },
  // 42 · Mik azok az agent skillek?
  "01a277bd-761f-77a7-bd29-105efb379514": { type: "files" },
  // 43 · Írj skillt
  "01a277bd-7620-7319-9856-80878a9c8c9b": { type: "diff" },
  // 44 · Felhasználói vagy projektszintű skillek
  "01a277bd-7621-70ca-ac41-4ba8a45103dd": { type: "path" },
  // 45 · Navigációs mutatók
  "01a277bd-7622-799a-9370-134811bef726": { type: "files" },
  // 46 · Metszés
  "01a277bd-7623-7530-9fc6-8ccbe20e421c": { type: "diff" },
  // 47 · A metszés kipróbálása
  "01a277bd-7624-752e-93e9-e2fbe95da132": {
    type: "files",
    lab: selectLab(
      "Válogasd ki a fontos sorokat",
      "Jelöld meg, mi maradjon a rövid projektútmutatóban.",
      [
        [
          "Az összes mappa felsorolása",
          0,
          "A fájllista eleve megmutatja a mappákat.",
        ],
        [
          "401 esetén válassz mintafelhasználót.",
          1,
          "Ez a projekt saját megoldása, nehéz kitalálni.",
        ],
        [
          "A formázó teljes beállításfájlja",
          0,
          "Az eredeti beállításfájl maradjon a forrás.",
        ],
        [
          "Kvízeknél ellenőrizd a scripts/seed.ts fájlt is.",
          1,
          "A kapcsolatot könnyű kihagyni a felderítésből.",
        ],
      ],
      "Két konkrét, könnyen kihagyható lépést őriztél meg.",
    ),
  },
  // 48 · A Claude Code automatikus memóriája
  "01a277bd-7625-797a-a420-6ea8c05a6ee1": { type: "files" },
  // 49 · Hogyan birkózz meg óriási feladatokkal
  "01a277bd-7626-72df-ae6e-8bf727b5627d": { type: "path" },
  // 50 · Az issue tracker beállítása
  "01a277bd-7627-7925-a101-6dfdab967586": { type: "files" },
  // 51 · Írj remek speceket ezzel a skillel
  "01a277bd-7628-7220-93d0-1e1874236b50": {
    type: "files",
    lab: numberLab(
      "Számold ki az oktató részét",
      "Tényleges befizetés 0 és 120 között",
      0,
      120,
      100,
      (n) => {
        const fmt = (x: number) =>
          x.toLocaleString("hu-HU", { maximumFractionDigits: 2 });
        return [
          (100 * n) / 120,
          `Befizetés: ${n}. A platform része ${fmt(n * 0.2)}, az oktatóé ${fmt(n * 0.8)}. A 120-as listaár változatlan.`,
        ];
      },
    ),
  },
  // 52 · Bontsd a funkciót kontextusablakokra ticketekkel
  "01a277bd-7629-7e8b-8c83-e5e09ae9c80d": {
    type: "path",
    lab: { kind: "tickets", title: "Melyik jegy indulhat?" },
  },
  // 53 · A ticketek végrehajtása
  "01a277bd-762a-7fe9-8d49-b74e0e329b68": { type: "term" },
  // 54 · Megtartsd-e a speceket?
  "01a277bd-762b-7094-9285-ef19e2390373": { type: "files" },
  // 55 · Újratervezés: amikor megváltozik a célállomás
  "01a277bd-762c-764e-882b-8040a2683e3c": { type: "path" },
  // 56 · A /goal parancs
  "01a277bd-762d-7fbf-9121-36f07cdd2e7b": { type: "term" },
  // 57 · Érvényesítsd a kódolási szabványaidat
  "01a277bd-762e-7d87-9a42-568a19bc2fd6": {
    type: "files",
    lab: selectLab(
      "Mit vizsgáljon az ember?",
      "Most csak azokat válaszd ki, amelyeknél felhasználói ítéletre van szükség.",
      [
        [
          "A cím érthető egy új oktatónak.",
          1,
          "Ezt az oktatótól érdemes megkérdezni.",
        ],
        [
          "A változónév szerepel a programban.",
          0,
          "A név megléte automatikusan ellenőrizhető.",
        ],
        [
          "Könnyű megtalálni a kurzusváltót.",
          1,
          "A megoldást valódi használat közben lehet megítélni.",
        ],
      ],
      "Az emberi próba a használhatóságra összpontosít.",
    ),
  },
  // 58 · Az /implement-spec skill
  "01a277bd-7630-741a-a954-b6ef118c0df5": {
    type: "path",
    lab: { kind: "tickets", title: "Melyik jegy indulhat?" },
  },
  // 59 · Az /ask-matt skill
  "01a277bd-7631-76b0-8233-21bbc0a3b4fc": { type: "chat" },
  // 60 · Merre tovább
  "01a277bd-7632-709c-bb56-8be5ec97c21b": { type: "path" },
  // 61 · További gyakorlatok
  "01a277bd-7633-763f-8a9c-9c982725bdc1": {
    type: "files",
    lab: selectLab(
      "Mi tartozik az első változatba?",
      "Egy diák ugyanazon a leckén elmenti és újra megnyitja a saját privát jegyzetét.",
      [
        [
          "Mentés és visszaolvasás",
          1,
          "Az újranyitás bizonyítja, hogy maradt tartalom.",
        ],
        [
          "Közzététel a teljes csoportnak",
          0,
          "A feladat személyes jegyzetet kér.",
        ],
        [
          "Próba másik diákkal",
          1,
          "A második diák nem láthatja az első feljegyzését.",
        ],
      ],
      "A kész változathoz mindkét felhasználó nézetét ellenőrizd.",
    ),
  },
};
export function notebookFor(
  lesson: ApiSchema<"PlayerDto">,
): Notebook | undefined {
  const { id } = lesson;
  return id === "01a2771f-00a5-75bb-98bd-b40f3e91ad60"
    ? introNotebook(lesson.blocks[0].terms?.find((t) => t.term === "Cadence"))
    : guides[id];
}

export const chapterQuizzes: Record<string, string> = {
  "01a2771f-00a5-7198-954c-5e235b01bcae":
    "01a277b3-7263-73c0-b77b-1d26b7a39e7f",
  "01a2771f-00a5-75c8-a49d-fecec487995f":
    "01a277b3-7263-795e-ba35-0b94a750ffa1",
  "01a2771f-00a5-72f5-88d7-8ae41563efaf":
    "01a277ba-138b-7d9e-88d0-e2a406a5ae62",
  "01a2771f-00a5-7824-b4cd-41b7eacfdba9":
    "01a277ba-138b-723d-a381-1c87a1499133",
  "01a2771f-00a5-754a-85f1-5dff5aad7122":
    "01a277bd-761b-713c-811b-96e3da64268e",
  "01a2771f-00a5-73ca-bd1b-b46cbaec1c41":
    "01a277bd-761b-7340-85cb-84d6c3d63718",
};
