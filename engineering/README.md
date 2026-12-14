# Welle Engineering · A kétszer mentett rendelés

**Önálló magyar digitális kurzus · egyszeri nettó 30 000 Ft/fő.** A díj hat írott leckét, saját Welle-gyakorlóprojektet, teszteket, magyarázott mintamegoldást és önálló vizsgát fedez. A videósorozat tervben van.

A munkamenethez kizárólag [Matt Pocock eredeti Engineering és kapcsolódó skilljeit](skillek/README.md) használjuk. Az angol nyelvű forrásfájlokat külön díj nélkül mellékeljük az [eredeti MIT-licenccel](skillek/mattpocock/LICENSE). A magyar magyarázatok és az alábbi példapromptok a Welle saját oktatási anyagai.

## Indulás 10 perc alatt

1. Csomagold ki a projektet, nyisd meg a mappát a szerkesztődben. Node.js 22 vagy újabb ajánlott. A tesztfuttató beépített, külső csomag nem kell.
2. Futtasd a `node --test rendeles.test.mjs` parancsot. A hibás kezdőváltozatban látnod kell, melyik próba bukik el. Mentsd a kimenetet.
3. Kövesd a [skillútmutatót](skillek/README.md). Állítsd be a helyi gyakorlóprojektet. A következő lépéseknél a kurzus példapromptját add az eredeti skillhez. A megoldást az első próbáig tartsd külön.
4. A változtatás után ismételd meg a tesztet. Az ellenőrzött mintát külön futtathatod a `node --test megoldas/ellenorzes.test.mjs` paranccsal.

## 1 · Setup és pontosítás · 25 perc

Indítsd a `/setup-matt-pocock-skills` lépéssel. A WEL-17 már körülhatárolt ügy, ezért a választható `/wayfinder` után vagy közvetlenül használd a `/grill-with-docs` skillt.

A [grill-with-docs](skillek/README.md#mit-ad-hozzá-a-grill-with-docs) segít különválasztani a vásárló megbízását és az azt továbbító kéréseket. A válaszaidat az ügynök összeveti a kóddal, és jelzi, ha eltérést talál. A tisztázott fogalmakat a projekt szótárában rögzíti, hogy a következő munkamenetben is egyértelmű legyen, mit számolunk.

A vásárló lassú hálózaton ismét megnyomja a rendelés gombot. A szerver kétszer kapja ugyanazt a kérést. Olvasd el a [megbízást](ticket.md), majd rajzold fel az események sorrendjét. A számláló minden tényleges tárolási műveletnél nő. Két azonos visszaadott érték önmagában még nem bizonyítja, hogy csak egyszer tároltál.

> Kódolás előtt kérdezz rá egyenként az azonosító hatókörére, az ismétlésre, a párhuzamosságra és az átmeneti hibára. A választ csak a megbízásban keresd, a többit nyitott kérdésként add vissza.

**Kilépési próba.** Mondd el, mi történik, ha a második kérés az első várakozása közben érkezik. Ismételd meg a magyarázatot az első mentés után érkező kérésre.

## 2 · Specifikáció · 35 perc

A `/to-spec` az elfogadott válaszokból készítsen helyi specifikációt.

> Írj öt elfogadási példát adott állapot, esemény és megfigyelhető eredmény bontásban. Minden példánál add meg a várt mentések számát és a visszatérési értéket. A technikai megoldást hagyd nyitva.

A specifikáció akkor használható, ha a teszt írója meg tudja mondani, milyen adat bizonyítja az ismételt mentést. Azonos üzleti kulcs és különböző kulcsok esetét külön kezeld. Az elfogadott változatot írd a [munkalapra](munkalap.md).

## 3 · Feladatbontás · 25 perc

A `/to-tickets` bemenete az elfogadott specifikáció. A gyakorlófeladatokat helyi fájlba mentse.

> Bontsd három ellenőrizhető lépésre a munkát. Először reprodukáld a hibát, utána javítsd, végül próbáld megcáfolni a megoldást. Minden lépés mellé írj futtatható ellenőrzést és megállási feltételt.

Rögzítsd, melyik fájlt szabad módosítani. A tesztek elvárásait a javítás közben ne enyhítsd. A megoldáshoz nincs szükség új keretrendszerre.

## 4 · Megvalósítás · 65 perc

Az `/implement` az elfogadott feladaton dolgozzon. Kérd a `/tdd` használatát. Helyi Git-commit és automatikus review is készülhet.

> Vizsgáld meg a hibázó tesztet. Mutasd a legkisebb módosítást, amely a folyamatban lévő mentést is figyelembe veszi. A hiba utáni újrapróbálkozás működjön. Csak a rendeles.mjs fájlt módosítsd. Sorold fel, mely teszteket futtattad le ténylegesen.

A két hívás közti várakozást a példában az aszinkron mentés adja. A megoldásnak az első várakozás előtt láthatóvá kell tennie a folyamatban lévő munkát. A sikeres eredmény megmarad, a sikertelen próbát el kell engedni. A teljes tesztsort futtasd, a módosított fájlt és a teszteredményt tedd félre.

## 5 · Független review · 35 perc

Nézd át az automatikus ellenőrzés megállapításait. Ha még nem futott, indítsd a `/code-review` skillt a javítás előtti rögzített verzióhoz képest.

> Friss beszélgetésben vesd össze a ticketet, a megoldást és a lefuttatott teszteket. Keress olyan útvonalat, ahol kétszer mentünk, illetve ahol egy átmeneti hiba után végleg beragad a kérés. Minden kifogáshoz adj konkrét bemenetet és várt eredményt.

Hasonlítsd össze a saját kódodat a [referenciával](megoldas/rendeles.mjs). Miért nem elég egy ellenőrzés közvetlenül a mentés előtt? Milyen állapot vész el a folyamat leállásakor? A példa memóriában fut. Elosztott rendszerekre nem ad tartóssági garanciát.

## 6 · Önálló vizsga · 45 perc

Önállóan készíts új próbát. Az új változás ellenőrzéséhez használd a `/code-review` skillt.

Tíz párhuzamos hívás helyett indíts százat két kulccsal felváltva. Az egyik kulcs első mentése hibázzon, a másiké sikerüljön. A sikertelen csoport ismétlésekor egyetlen új mentés történjen. Előre írd le a várt hívásszámot, majd adj saját tesztet külön fájlban. Ellenőrzéshez nyisd meg a [mintatesztet](megoldas/vizsga.mjs).

**Átadás.** A pull request leírásában legyen benne a hiba oka, a tesztparancs, az ellenőrzött határ és egy fennmaradó kockázat. A vizsga feltétele a saját teszt, az öt eredeti teszt és a futás kézi magyarázata.

A Welle önálló oktatási példája. Az AI Hero fizetős kurzusához nem ad hozzáférést.
