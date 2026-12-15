import type { Lesson, Assessment } from './types/course.types.js';
export const firstLessons: Lesson[] = [
  {
    required: true,
    id: '01a2771f-00a5-7ee8-a7c2-5beeb18a8a7d',
    title: 'Mit lát a nyelvi modell?',
    chapterId: '01a2771f-00a5-7e4c-88d1-e2f458e9ea1d',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Képzeld el, hogy egy kollégád egy másik irodában ül. Üzenetet írhatsz neki, de a képernyődet nem látja. Egy nyelvi modell is csak a kérésben kapott információkból és a tanulás során elsajátított mintákból tud kiindulni.',
        emphasis: 'a képernyődet nem látja',
        terms: [
          {
            term: 'nyelvi modell',
            definition:
              'Szövegmintákból tanult rendszer, amely egy adott szöveg folytatásához valószínűségeket rendel. A szöveget kisebb egységekben, tokenekben dolgozza fel. Minden lépésben kiválaszt egy következő tokent, és azt is figyelembe veszi a folytatáskor. Egy megbeszélés összefoglalásához szüksége van például a jegyzőkönyvre. A kérés elküldése önmagában nem biztosít hozzáférést a naptáradhoz vagy a fájljaidhoz. Ha a használt alkalmazás hozzáfér ezekhez az adatokhoz, ellenőrizd, mely forrásokat csatolta a kérésedhez.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Hogyan jut el a jegyzet a válaszig?',
        steps: ['Jegyzet', 'Kérés a modellhez', 'Összefoglaló'],
      },
      {
        kind: 'example',
        text: '„Foglald össze a múlt heti megbeszélést, és sorold fel a felelősöket!”',
      },
      {
        kind: 'question',
        text: 'Mi hiányzik ahhoz, hogy a modell megbízhatóan válaszoljon erre a kérésre?',
      },
      {
        kind: 'explanation',
        text: 'A megbeszélés tartalma. Mellékeld az erre a célra megosztható jegyzetet, és kérd meg a modellt, hogy jelölje a hiányzó adatokat. Egyes alkalmazások maguk is lekérhetik a jegyzetet. Az eszközöket kezelő és az eredményeket a modellhez továbbító környezetet nevezzük harnessnek.',
      },
      {
        kind: 'video',
        text: 'Hogyan lesz a jegyzetből feladat?',
        asset: 'jegyzet.webm',
      },
      {
        kind: 'prompt',
        text: 'Foglald össze az alábbi jegyzetet.\n\nMinden feladathoz add meg a felelőst és a határidőt.\nA hiányzó adatokat jelöld ismeretlenként.\n\nJegyzet\n[Ide másold a megosztható szöveget.]',
      },
      {
        kind: 'download',
        text: 'Munkalap letöltése',
        asset: 'megbeszeles-munkalap.txt',
      },
      {
        kind: 'tokens',
        text: 'Dóra holnap ismét egyeztet.',
      },
      {
        kind: 'context',
        text: 'Képzeld el, hogy egy asszisztens egyszerre csak három rövid üzenetet lát. Melyik részletet felejti el először?',
        steps: [
          'A címzett Dóra.',
          'A feladat az árajánlat bekérése.',
          'A határidő péntek.',
          'Kérj visszaigazolást is!',
          'Kinek küldenéd a levelet?',
        ],
      },
      {
        kind: 'approval',
        text: 'A segéd levelet küldene Dórának az árajánlatról. A határidőt csütörtökre írta. A jegyzetben péntek szerepel. Engedélyezed a küldést?',
      },
      {
        kind: 'paragraph',
        text: 'Szánj két percet egy saját feladatra. Másold ki egy képzeletbeli megbeszélés két mondatát, és írd mellé, hogy ki olvassa majd az összefoglalót. Húzd alá, amit a jegyzet biztosan állít. Minden más részletnél kérj pontosítást. Ezzel elválasztod a forrást a kéréstől.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7a0d-82af-421422b33793',
    chapterId: '01a2771f-00a5-7e4c-88d1-e2f458e9ea1d',
    title: 'Hogyan lesz a szövegből token?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A modell számsorokat kap. A szöveget előbb egy tokenizáló bontja darabokra, majd minden darabhoz számot rendel. A gyakori szavak sokszor egyben maradnak. Egy ritka családnév vagy egy hosszú cikkszám több darabot is elfoglalhat.',
        terms: [
          {
            term: 'token',
            definition:
              'A szöveg feldolgozásához használt egység. Lehet írásjel, egy szó része, sőt egy szóközzel együtt tárolt szó is.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Hogyan lesz a szövegből token',
        steps: ['Szöveg', 'Darabok', 'Számok'],
      },
      {
        kind: 'example',
        text: 'A tavasz és a tavasziasan ugyanazzal a hat betűvel indul. A toldalék megváltoztathatja a darabok számát, akkor is, ha mindkettőt egy szónak számolod.',
      },
      {
        kind: 'question',
        text: 'Melyik foglalhat több helyet a bemenetből, tíz rövid szó vagy tíz hosszú azonosító?',
      },
      {
        kind: 'explanation',
        text: 'Ezt a valódi tokenizálóval lehet pontosan megmondani. Az azonosítók ritka karakterláncai gyakran több részre esnek. A szavak száma önmagában kevés a becsléshez.',
      },
      {
        kind: 'paragraph',
        text: 'Két percben próbáld ki az alábbi szemléltetőt. Írd be a tó szót, majd írd hozzá, hogy partján. Illessz a végére három pontot. Jegyezd fel, hogy melyik művelet mennyivel változtatta a számlálót. A valódi modell másképp is darabolhat.',
      },
      {
        kind: 'tokens',
        text: 'Dóra holnap ismét egyeztet.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7efa-a99b-20e36f8087c9',
    chapterId: '01a2771f-00a5-7e4c-88d1-e2f458e9ea1d',
    title: 'Hogyan születik a folytatás?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Az inferencia során a modell a rendelkezésére álló szöveg után lehetséges folytatásokat számol. A rendszer kiválaszt egy tokent, a bemenethez fűzi, majd ismét számol. Ezért egy korai választás megváltoztathatja az egész válasz irányát.',
        terms: [
          {
            term: 'inferencia',
            definition:
              'A már betanított modell alkalmazása új bemenetre. A válasz készítése közben a modell a következő token lehetőségeit értékeli.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Hogyan születik a folytatás',
        steps: [
          'Előzmény',
          'Lehetséges folytatások',
          'Kiválasztás',
          'Új előzmény',
        ],
      },
      {
        kind: 'example',
        text: 'A pénteki szállítás után az elmarad és a megérkezik egyaránt nyelvtanilag jó folytatás. A futár friss értesítése nélkül egyik sem biztos tény.',
      },
      {
        kind: 'question',
        text: 'Mitől lesz pontosabb egy ügyfélnek szánt értesítés?',
      },
      {
        kind: 'explanation',
        text: 'Illeszd be a fiktív futárüzenetet, és kérd a bizonytalan dátumok jelölését. A választás változatosságát csökkentő beállítás önmagában nem szolgáltat adatot a csomagról.',
      },
      {
        kind: 'paragraph',
        text: 'Írj három különböző befejezést ugyanahhoz a fél mondathoz. Ezután adj hozzá egy konkrét dátumot tartalmazó forrást. Két perc alatt húzd át azokat a változatokat, amelyek a forrással már ellentmondásban állnak.',
      },
    ],
  },
  {
    id: '01a2776c-d1d4-78ba-ba47-b7010c387c8c',
    chapterId: '01a2771f-00a5-72d6-b911-a1eb149fb71d',
    title: 'Miért érdemes ellenőrizni a választ?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egy gördülékeny válaszban is lehet téves következtetés. Minden fontos állításhoz keress egy mondatot az eredeti jegyzetben, amely alátámasztja.',
        emphasis: 'téves következtetés',
        terms: [
          {
            term: 'következtetés',
            definition:
              'Új állítás levezetése ismert állításokból. Egy valószínű magyarázat és a forrásból szükségszerűen következő állítás eltérhet.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Ellenőrzés állításonként',
        steps: ['Állítás', 'Forrásmondat', 'Bizonyíték vagy hiány'],
      },
      {
        kind: 'example',
        text: 'A jegyzetben az áll, hogy Dóra péntekig egyeztet a szállítóval. Az összefoglaló szerint pénteken megérkezik a csomag.',
      },
      {
        kind: 'question',
        text: 'Biztosan megígérheted az ügyfélnek a pénteki szállítást?',
      },
      {
        kind: 'explanation',
        text: 'Csak az egyeztetés határidejét ismered. Kérd meg a modellt, hogy a kiszállítás dátumát jelölje ismeretlenként.',
      },
      {
        kind: 'paragraph',
        text: 'Két percben ellenőrizd a mai próbaösszefoglalódat. Minden mondat mellé tedd oda az eredeti szöveg egy idézetét. Ha két tény közé saját feltevés került, azt külön jelöld. Ha egyetlen mondat sem támasztja alá a határidőt, az összefoglalóban is maradjon nyitott kérdés.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-72ee-9f7e-cc8ce11533ee',
    chapterId: '01a2771f-00a5-72d6-b911-a1eb149fb71d',
    title: 'Biztos válasz vagy jó becslés?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A hallucináció gyakran ott marad észrevétlen, ahol egy üres mezőt hihető adattal tölt ki a modell. A nyelvtani pontosság ilyenkor félrevezető lehet. Előre szabd meg, hogyan jelölje a hiányt, és ellenőrizd külön a fontos neveket és számokat.',
        terms: [
          {
            term: 'hallucináció',
            definition:
              'Meggyőzően hangzó, de hibás vagy kitalált részlet, amelyet a modell valós adatként ad elő.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Biztos válasz vagy jó becslés',
        steps: ['Hiányos forrás', 'Hihető kiegészítés', 'Ellenőrzött hiányjel'],
      },
      {
        kind: 'example',
        text: 'Egy ajánlatban szerepel az egységár, de a mennyiség hiányzik. A válasz mégis tíz darab árával számol.',
      },
      {
        kind: 'question',
        text: 'Hogyan kérnél olyan táblázatot, amely láthatóvá teszi a bizonytalanságot?',
      },
      {
        kind: 'explanation',
        text: 'Kérj három oszlopot az adatnak, az értéknek és a szó szerinti forrásnak. Forrás nélkül az érték legyen ismeretlen. Az idézetet is keresd meg az eredetiben.',
      },
      {
        kind: 'paragraph',
        text: 'Próbáld ki papíron. Írj két rövid, kitalált megrendelést, az egyikből hagyd ki a dátumot. Készítsd el a táblázatot két perc alatt. Ellenőrizd, hogy nem kölcsönöztél-e adatot a másik rendelésből.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7200-80f5-a62c54baefd7',
    chapterId: '01a2771f-00a5-72d6-b911-a1eb149fb71d',
    title: 'Ellenőrzés egy ellenpéldával',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egyetlen ellenpélda elég egy túl tág állítás cáfolatához. Ha egy modell összetett szabályt fogalmaz át, keresd meg a határesetet. Vizsgáld külön az időpontokat, a kivételeket és az üres bemenetet.',
        terms: [
          {
            term: 'ellenpélda',
            definition:
              'Olyan konkrét eset, amely megmutatja, hogy egy általános állítás legalább egy helyzetben hamis.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Ellenőrzés egy ellenpéldával',
        steps: ['Szabály', 'Határeset', 'Javított megfogalmazás'],
      },
      {
        kind: 'example',
        text: 'A hirdetés szerint tízezer forint felett ingyenes a szállítás. Az összefoglaló már tízezer forinttól ingyenességet ígér.',
      },
      {
        kind: 'question',
        text: 'Mi történik egy pontosan tízezer forintos kosárral?',
      },
      {
        kind: 'explanation',
        text: 'A felett szigorú határt jelent. Az eredeti szabály alapján a pontosan tízezer forintos kosár még nem jogosult. Ez a próba egyetlen szó pontatlanságát teszi láthatóvá.',
      },
      {
        kind: 'paragraph',
        text: 'Készíts három próbát a határ alatti, a pontos és a fölötte lévő összeggel. Írd mindegyikhez a várt döntést. Két perc múlva ellenőrizd, hogy az átfogalmazás mindhárom esetben ugyanazt adja-e.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-77bc-8925-aba1fc03a494',
    chapterId: '01a2771f-00a5-7f60-8eac-477344e2a6c0',
    title: 'Mi fér be a kontextusablakba?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A kontextusablak véges. A kérdésed mellett az alkalmazás útmutatása, a csatolt szöveg és a válasz számára fenntartott hely is számít. Egy hosszú beszélgetés elejét az alkalmazás rövidítheti vagy elhagyhatja.',
        terms: [
          {
            term: 'kontextusablak',
            definition:
              'Az egy modellhívásban kezelhető tokenek kerete. Az alkalmazás utasításai, az előzmény és az eszközök válaszai is helyet foglalhatnak benne.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Mi fér be a kontextusablakba',
        steps: ['Korábbi üzenetek', 'Megmaradt részletek', 'Aktuális kérés'],
      },
      {
        kind: 'example',
        text: 'Egy ügyfél nevét a beszélgetés legelején írod le. Később hosszú táblázatokat küldesz, majd csak annyit kérsz, hogy címezd neki a levelet.',
      },
      {
        kind: 'question',
        text: 'Melyik információt kell megismételned, ha a korábbi üzenet már nem látszik?',
      },
      {
        kind: 'explanation',
        text: 'Add meg újra a címzettet és az aktuális feladatot. Ha a modell nem látja az eredeti adatot, a megfelelő viselkedés az, hogy visszakérdez.',
      },
      {
        kind: 'paragraph',
        text: 'Léptesd az ablakot az utolsó kérdésig. Két perc alatt írj olyan rövid új üzenetet, amely minden szükséges adatot visszaad, de nem ismétli meg az egész beszélgetést.',
      },
      {
        kind: 'context',
        text: 'Képzeld el, hogy egy asszisztens egyszerre csak három rövid üzenetet lát. Melyik részletet felejti el először?',
        steps: [
          'A címzett Dóra.',
          'A feladat az árajánlat bekérése.',
          'A határidő péntek.',
          'Kérj visszaigazolást is!',
          'Kinek küldenéd a levelet?',
        ],
      },
    ],
  },
  {
    id: '01a277a6-6eb4-79b0-8fdf-6dd6ab5d3ea4',
    chapterId: '01a2771f-00a5-7f60-8eac-477344e2a6c0',
    title: 'Mit őriz meg a memória?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A memória az alkalmazás egyik lehetséges funkciója. Egy új beszélgetéskor az alkalmazás előkereshet bizonyos beállításokat, például a válasz kívánt nyelvét. A korábbi fájlokat és beszélgetéseket ettől még nem feltétlenül küldi el újra.',
        terms: [
          {
            term: 'memória',
            definition:
              'Az alkalmazás által külön eltárolt információ, amelyet később újra a modell rendelkezésére bocsáthat.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Mit őriz meg a memória',
        steps: ['Mentett beállítás', 'Előkeresés', 'Új kérés'],
      },
      {
        kind: 'example',
        text: 'Egy új beszélgetésben magyarul kapsz választ, de az előző heti ajánlat száma hiányzik.',
      },
      {
        kind: 'question',
        text: 'Bizonyítja-e a magyar válasz, hogy az ajánlatot is látja a modell?',
      },
      {
        kind: 'explanation',
        text: 'A válasz nyelve következhet külön tárolt beállításból vagy a mostani kérdés nyelvéből is. Az ajánlat számát hiteles forrásból add meg, ha a feladat megkívánja.',
      },
      {
        kind: 'paragraph',
        text: 'Két percben oszd három csoportba egy fiktív projekt adatait. Mi maradhat általános beállítás, mi kell csak ehhez a feladathoz, és mit nem szeretnél átadni egyáltalán?',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-73f5-b652-771fe2455fc1',
    chapterId: '01a2771f-00a5-7f60-8eac-477344e2a6c0',
    title: 'Átadás új beszélgetésbe',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egy jó átadási jegyzet a következő munkamenetnek készül. A döntéseket különítsd el az ötletektől. Írd le, melyik forrást kell ismét mellékelni, és mi az első elvégzendő feladat.',
        terms: [
          {
            term: 'átadási jegyzet',
            definition:
              'Tömör összefoglaló a célról, a forrásokról, az elfogadott döntésekről és a még nyitott kérdésekről.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Átadás új beszélgetésbe',
        steps: [
          'Cél',
          'Döntés és bizonyíték',
          'Nyitott kérdés',
          'Következő lépés',
        ],
      },
      {
        kind: 'example',
        text: 'A csapat hétfőn elfogadta a dátumot, de a helyszínről még nem döntött. A beszélgetésben három lehetséges terem szerepel.',
      },
      {
        kind: 'question',
        text: 'Melyik hiba okozna gondot a meghívó következő változatában?',
      },
      {
        kind: 'explanation',
        text: 'Ha az egyik ötletet végleges döntésként viszed tovább, hibás helyszín kerülhet a meghívóba. A helyszín mezőjét hagyd nyitva, a három jelöltet külön listázd.',
      },
      {
        kind: 'paragraph',
        text: 'Írj négy mondatot egy új munkamenethez. Tedd félre az előzményt, és csak a négy mondat alapján ellenőrizd, hogy tudnál-e meghívót készíteni. Szánj két percet a hiányzó adatok megjelölésére.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-75f5-bd65-e436987d2aea',
    chapterId: '01a2771f-00a5-790f-af62-43223a952f5f',
    title: 'Milyen modell kell a feladathoz?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A modellválasztás első lépése a feladat leírása. Egy száz címkét rendező programnak fontos lehet a rövid válaszidő. Egy összetett összehasonlításnál a kivételek helyes értelmezése lehet a döntő szempont.',
        terms: [
          {
            term: 'modellválasztás',
            definition:
              'A feladatra alkalmas modell kiválasztása mérhető minőségi, időbeli és erőforrásbeli feltételek alapján.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Milyen modell kell a feladathoz',
        steps: ['Feladat', 'Mérce', 'Próbafeladat', 'Döntés'],
      },
      {
        kind: 'example',
        text: 'Két modell ugyanazt a nyolc ügyfélkérést osztályozza. Az egyik gyorsabban válaszol, de egy sürgős esetet általános kérésnek jelöl.',
      },
      {
        kind: 'question',
        text: 'Milyen feltételt érdemes a sebesség elé sorolni?',
      },
      {
        kind: 'explanation',
        text: 'Ha minden sürgős esetet embernek kell átadni, először ezt ellenőrizd. Csak az ezt teljesítő változatok futási idejét hasonlítsd össze.',
      },
      {
        kind: 'paragraph',
        text: 'Írj le egy saját, személyes adatot nem tartalmazó feladatot. Két percben válassz hozzá egy kötelező minőségi feltételt és két összehasonlítási szempontot.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7cf3-8b42-54b288ac4eab',
    chapterId: '01a2771f-00a5-790f-af62-43223a952f5f',
    title: 'Azonos próbák, összevethető válaszok',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egy kis tesztkészlet megmutathatja a gyakori hibákat. Használj tipikus és ritka példát, valamint olyan esetet is, ahol hiányzik a válaszhoz szükséges információ. A várt eredményt még a próba előtt írd le.',
        terms: [
          {
            term: 'tesztkészlet',
            definition:
              'Azonos bemenetekből és előre meghatározott elvárásokból álló minta, amelyet minden jelölt ugyanúgy kap meg.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Azonos próbák, összevethető válaszok',
        steps: ['Háromféle bemenet', 'Azonos kérés', 'Pontozólap'],
      },
      {
        kind: 'example',
        text: 'Egy dátumkinyerő feladatban a szöveg lehet pontos dátum, relatív időpont vagy dátum nélküli mondat.',
      },
      {
        kind: 'question',
        text: 'Melyik példán derül ki, hogy a modell hajlamos kitalálni egy időpontot?',
      },
      {
        kind: 'explanation',
        text: 'A dátum nélküli mondatnál az elvárt eredmény az üres mező. A relatív időpontnál a számításhoz szükséges viszonyítási napra is figyelj.',
      },
      {
        kind: 'paragraph',
        text: 'Készíts három bemenetet és írd alájuk a helyes kimenetet. Cseréld fel a sorrendet, majd két percben ellenőrizd, hogy az értékelési szabályod minden példára egyformán használható-e.',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7c18-8373-9085d695e065',
    chapterId: '01a2771f-00a5-790f-af62-43223a952f5f',
    title: 'Mi kerül egy jó válaszba?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Minden újrapróbálkozás növelheti a teljes munka idejét. A modellek összehasonlításánál számold bele az ellenőrzést és a javítást is. Azonos minőségű végeredménynél érdemes megmérni a teljes folyamatot.',
        terms: [
          {
            term: 'újrapróbálkozás',
            definition:
              'Egy kérés újbóli elküldése vagy javított változata. További időt és felhasználási keretet igényelhet.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Mi kerül egy jó válaszba',
        steps: ['Első válasz', 'Ellenőrzés', 'Javítás', 'Elfogadott eredmény'],
      },
      {
        kind: 'example',
        text: 'Az egyik változat tíz másodperc alatt elkészül, de két perc kézi javítást kér. A másik fél perc alatt elfogadható.',
      },
      {
        kind: 'question',
        text: 'Melyik eredmény kerül hamarabb a munkatársad elé?',
      },
      {
        kind: 'explanation',
        text: 'A második változat, ha az ellenőrzési idő mindkét esetben azonos. A gyors első válasz és a gyorsan használható eredmény külön mérőszám.',
      },
      {
        kind: 'paragraph',
        text: 'Vezess két percig próbajegyzőkönyvet. Külön oszlopban rögzítsd a válaszidőt, az újrakérések számát és a kézi javítást. Írd le azt is, mikor kérnél inkább emberi segítséget.',
      },
    ],
  },
];
export const firstQuizzes: Assessment[] = [
  {
    id: '01a277a6-6eb4-7123-bf82-05677d405bd3',
    title: 'Következtetés és tévedések · Kvíz',
    chapterId: '01a2771f-00a5-72d6-b911-a1eb149fb71d',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Hogyan ellenőrzöd a „felett” feltételt?',
        options: [
          'A pontos határértéket is kipróbálom.',
          'Csak egy jóval nagyobb összeget próbálok.',
        ],
        correct: 0,
      },
    ],
  },
  {
    id: '01a277a6-6eb4-73c6-8487-2d25a96828b2',
    title: 'Kontextus és memória · Kvíz',
    chapterId: '01a2771f-00a5-7f60-8eac-477344e2a6c0',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Mi maradjon nyitott az átadási jegyzetben?',
        options: [
          'A már megerősített dátum.',
          'A még el nem döntött helyszín.',
        ],
        correct: 1,
      },
    ],
  },
  {
    id: '01a277a6-6eb4-729d-b585-b324a7e46235',
    title: 'Modellválasztás · Kvíz',
    chapterId: '01a2771f-00a5-790f-af62-43223a952f5f',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Mi ad összehasonlítható eredményt?',
        options: [
          'Azonos minta és előre rögzített elvárás.',
          'Modellenként más nehézségű feladat.',
        ],
        correct: 0,
      },
    ],
  },
];
