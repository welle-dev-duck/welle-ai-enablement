# A skillek használata a CEO-workshopon

A skill egy névvel meghívható, újrahasználható munkautasítás. A bemenet és az üzleti döntés tőled jön. A 24 lépést az [offline műhely](Skill-muhely.html) mutatja. A böngésző helyben készíti elő a kérést. Az AI a választott, engedélyezett eszközben fut.

## Gyorsindítás Codexben

Bontsd ki a [kész Codex-gyakorlóprojektet](CEO-gyakorlo-Codex.zip) a teljes oktatói mappán kívül. A CEO-gyakorlo mappát nyisd meg önálló munkatérként. Az INDITAS.md mellett megtalálod a D0-t, a .agents/skills mappában a 16 skillt. A 3. ponttal folytasd az alábbi beállítást. Ebben a változatban a grill-me Welle-adaptáció, amely a felhasználói indítást az agents/openai.yaml fájlban tartja meg, és a változatlan grilling eljárást helyi fájlból is eléri. Ha a futtató fájlból követte az eljárást, ezt írd az indoklásba. A másik két Matt Pocock-skill változatlan.

## Előkészület az oktatóval

1. Csomagold ki a ZIP-et. A **skillek** mappában 13 Welle-skill és három Matt Pocock-skill található. Az adott eszköz skillkönyvtárába a név szerinti almappák kerüljenek egy szintre, a bennük lévő SKILL.md, agents és references állományaikkal együtt. A licencet is őrizd meg. Ha már van azonos nevű változat, használj elkülönített gyakorlóprojektet.
2. Ha a Codex-környezeted a munkatérben lévő .agents/skills könyvtárat használja, egy üres gyakorlóprojektben az eredmény például .agents/skills/ceo-muhely/SKILL.md és .agents/skills/grill-me/SKILL.md legyen. A teljes oktatói mappát hagyd kívül. Más eszközben annak saját skillválasztóját használd. A ZIP megnyitása önmagában nem telepít semmit.
3. Nyiss új munkamenetet. A skillválasztóban ellenőrizd a ceo-muhely, setup-workshop, grill-me, grilling, writing-for-agents és build-a-skill neveket. A $név a műhelyben a név szerinti indítást jelöli. Ha más a jelölés, válaszd ki a skillt a felületen és a név utáni kérést add meg.
4. Próbaindítás az útmutatóval, amely mindig csak az aktuális lépéshez ad útmutatást.

~~~text
$ceo-muhely Indítsd az S01 lépést. Csak a most szükséges forrást, a skillt és azt mondd el, mit kell nekem igazolnom. Ezután várj.
~~~

A D0-t az indulas mappából add hozzá. A műhelyből másold ki az S01 indítását, és indítsd a setup-workshop skillt. Ellenőrizd a használt skill nevét a futtatóban és a K lapot a D0 alapján. Ha a név szerinti hívás nem igazolható, a naplóban jelöld a szöveges módot. A kitöltött lépés elfogadásához a böngészőben adj saját indokot. A beszélgetésben így kérhetsz folytatást.

~~~text
$ceo-muhely Az S01 eredményét elfogadom. A belső korlát helyét a K lapon a D0-hoz kötöttem. Mutasd az S02 indítását és várj.
~~~

## Az interjú menete

A **grill-me** skillt te indítod. Ellenőrizd, hogy elindult-e a **grilling** is. Ha a környezet nem tud skillből másik skillt hívni, válaszd ki közvetlenül a grilling skillt ugyanazzal a kéréssel, és jegyezd fel a tényleges indítást. A forrást igénylő kereséshez az eredeti eljárás külön ügynököt kérhet. Engedélyezett környezet és a megjelölt, elkülönített iratok nélkül maradj a szöveges gyakorlatnál.

- Első körben a független döntéseket és az ajánlásokat kapod. Minden számozott kérdéshez írd oda, hogy elfogadod, módosítod vagy nyitva hagyod.
- A következő kör az előző válaszodtól függ. Egy ajánlást változtass meg, és figyeld meg a következő kérdést. A végén ellenőrizd és erősítsd meg a közös álláspontot.
- A Welle **grill-workflow** ezután egyesével tisztázza a munkafolyamat még nyitott döntéseit. Az eredmény a saját szabálynaplód.

## Ha csak szöveges chat érhető el

Válaszd a műhelyben a **Szöveges gyakorlat** módot. Ez a kijelölt SKILL.md tartalmát, szükség esetén a hozzá tartozó segédletet és az aktuális feladatot állítja össze. A forrásokat külön add hozzá. A chatben nincs igazolt natív skillhívás. A [27 korábbi promptkártya](promptok.md) és a masolhato mappa kiegészítő példatár. Az S-kódok adják a haladási sorrendet.

## Átadás és mentés

[A lap](sablonok/A-attekintes.md) · [B lap](sablonok/B-dontes.md) · [C lap](sablonok/C-teendok.md) · [D lap](sablonok/D-atadas.md)

Tartsd meg külön az első tervezetet, a saját számítást és a jóváhagyott javítást. Új beszélgetéskor az eredeti iratokat és a feladatot add át. A vezetői lap elfogadása különbözik a megrendelés jóváhagyásától. Az S22-nél létrejövő saját heti-kapacitas skill külön mappába kerül. Az S24-hez használd annak ellenőrzött változatát, és a próbákat külön tárold. A külső szövegek a gyakorlatban tervezetek maradnak.

## Eredet

A Welle saját üzleti skilljeit a ceo-muhely indítóskill kapcsolja össze. A skillek mappában a grill-me, grilling és writing-for-agents Matt Pocock eredeti állományai a csomaghoz rögzített de544d8daf3a6da0c6e55fee8b0c136bef0b1b8e verzióból. [Matt Pocock MIT-licence](skillek/Matt-Pocock-LICENSE.txt).
