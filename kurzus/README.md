# Fejlesztés AI-val · Welle Engineering

A [kurzus](index.html) közvetlenül megnyitható Chrome-ban vagy Edge-ben. A ZIP-et előbb csomagold ki, a mappák sorrendjét hagyd meg. A kurzus a mellette található landing/assets könyvtárból olvassa be a Welle betűtípusait és képeit. Saját AI-fiók, telepítés és internetkapcsolat nélkül használható.

## Letöltés GitHubból

A felolvasásokhoz [Git LFS](https://git-lfs.com/) szükséges a fejlesztői gépen. Klónozás után a repó gyökerében futtasd a következő parancsokat a kiválasztott ágon.

```sh
git lfs install --local
git lfs pull --include="kurzus/audio/**"
```

Ezután nyisd meg a `kurzus/index.html` fájlt. Ha az MP3-ak csak néhány száz bájtosak, még a Git LFS hivatkozásait látod. A teljesen letöltött tananyag offline hallgatható.

## Mi van benne?

Az angol szakkifejezések első előfordulását kis kék szám jelöli. A számra kattintva a lejátszás megáll, és a leckeszöveg alatti magyar magyarázathoz ugrasz. A felfelé mutató nyíl visszavisz a kifejezéshez. Nagyított nézetben ugyanazt a magyarázatot felugró ablakban olvashatod. A lecke és a hozzá tartozó megoldás külön számozást kap. A számok és a szójegyzék nem részei a felolvasásnak.

A tanmenet Matt Pocock AI Coding Crash Course című képzésének hat fejezetét és 61 leckéjét követi. A példákhoz a helyi angol és magyar leiratok, a magyar leckeoldalak és a 12 megoldásoldal szolgáltak alapul. A tanulási célok, az összefoglalók, a kiegészítő kérdések, a kész kódváltozatok és a két mérés a helyi változathoz készültek. A kereskedelmi felhasználás jogosultságát ez a bemutató nem igazolja.

A [35. lecke](index.html#lesson/35) eredeti `/grill-me` gyakorlatát a Welle saját `/grill-with-docs` példája egészíti ki. Olivia kérdésén keresztül láthatod, mi kerül a projekt fogalomtárába és mikor érdemes külön feljegyezni egy döntés indokát. A böngésző kész mintákat mutat, a skillt nem futtatja.

A Cadence itt a gyakorlópéldák közös helyszíne. A felület az eredeti alkalmazás egyes funkcióit egyszerűsített mintaadatokkal modellezi. Az eredeti projekt forráskódja, terminálja, SQLite-adatbázisa és az élő AI-szolgáltatás nem része a csomagnak. A kérdésekre előre megírt ügynökválaszokat látsz. Nyolc kódműhelyben a kiválasztott JavaScript-függvényt és a hozzá tartozó teszteket ténylegesen lefuttatja a böngésző. A tananyagban szereplő parancsok, árak, verziók és külső szolgáltatások az eredeti bemutatóhoz tartoznak. Nem kell telepítened, előfizetned, fájlt törölnöd vagy bármit feltöltened.

## Leckenézetek és felolvasás

A [Képes jegyzetek](jegyzetek.html) oldalán mind a 61 leckét megtalálod. A kereső ékezet nélkül is működik. Leckén belül válaszd a **Jegyzet** gombot, majd az „Ezen az oldalon” listában kattints egy címre. A következő leckét is ebben a nézetben nyithatod meg. A jegyzet megnyitása szünetelteti a hangot, a Tananyag vagy Prezentáció nézetben ugyanonnan folytathatod.

Az [1. leckében](index.html#lesson/1/notes) válassz ügynököt, és figyeld meg a terminálban az indítóparancsát. A [6. leckében](index.html#lesson/6/notes) oszlopot adhatsz egy táblázathoz, a [33. leckében](index.html#lesson/33/notes) módosíthatod a saját értékelésedet, az [58. leckében](index.html#lesson/58/notes) kipróbálhatod, milyen sorrendben végezhetők el a feladatok. Az ábrák helyi minták. A változtatások a lecke újranyitásakor eltűnnek, az önellenőrző kérdéseket pedig pontvesztés nélkül újrapróbálhatod.

A **Tananyag** nézetben a teljes lecke egy oldalon olvasható a példákkal és gyakorlatokkal. A **Prezentáció** nézetben a lejátszó alatt egy 16:9 arányú szövegablakban, egységes betűmérettel követheted a leckét. A hosszú szöveg görgethető. A Gyakorlatok gomb visszavisz a feladatokhoz. A nézetváltás közben a felolvasás folytatódik.

A Prezentáció nézetben az **A−** és **A+** gombokkal 14 és 48 képpont között állíthatod a betűméretet. A böngésző megjegyzi a választásodat. A két gomb közötti számra kattintva visszaállíthatod a képernyőhöz igazodó alapméretet. Bekapcsolt szövegkövetésnél a szöveg csak mondatváltáskor gördül. Az elején a lecke teteje látszik, közben a kiemelt mondat középre kerül, a végén pedig az utolsó sorig gördül az ablak. Ha a teljes lecke elfér, a szöveg végig a helyén marad.

A nézetválasztó melletti **Tanmenet** gombbal elrejtheted és újra megnyithatod a leckelistát. A böngésző megjegyzi a választott nézetet és az asztali oldalsáv állapotát. Telefonon a lista alapból zárva van.

A felolvasósávban 14 magyar hang közül választhatsz. Az „Oktatáshoz ajánlott” csoportban elsőként Eszter és Gábor jelenik meg. Ha korábban még nem választottál hangot, Eszter olvassa a leckét. A fejhallgató ikonnal megnyitható beállításokban ugyanazt a két mondatot hallgathatod meg mindegyik hangon. A hangminta lejátszása nem módosítja a választásodat. A lejátszási sebesség 0,8× és 2× között állítható. A böngésző megjegyzi a választott hangot és tempót. A lejátszás gombbal folyamatosan hallgathatod a leckét. A szöveg követi és kiemeli az aktuális mondatot. A „Szöveg követése” kapcsolóval kikapcsolhatod az automatikus görgetést.

Ha egy felolvasható mondatra kattintasz, csak azt az egy mondatot hallod, majd a lejátszás megáll. Ugyanezt éred el a kijelölt mondaton az Enter vagy a szóköz megnyomásával. A lejátszás gombbal innen folytathatod a leckét. A nyilakkal mondatot léptethetsz. Ha lejátszás közben a sávban másik hangot választasz, az aktuális mondat az új hangon indul újra. Ha a lejátszást előtte megállítottad, a hangváltás után is szünetel. A lecke címe, célja, főszövege és összefoglalója meghallgatható. A kód, táblázat, egyes technikai lépések, párbeszédek, kvízek és megoldások olvasásra készültek.

A lejátszó jobb felső sarkában lévő nagyítás gombbal az olvasó kitölti a böngészőablakot. A gomb újbóli megnyomásával vagy az Esc billentyűvel térhetsz vissza a tanmenet mellé. A hang a nézetváltás közben is folytatódik.

## Teljesítés és mérés

Minden lecke szabadon megnyitható. A gyakorlati bemutatók és a kódműhelyek a leckékben maradnak. A 12 részletes megoldást a „Megoldás lépésről lépésre” sorra kattintva bármikor megnyithatod. Az eredeti bemutató lépéseinél látható jelölőnégyzetek saját emlékeztetőként használhatók.

Mind a hat fejezet végén egy külön kvíz következik. A 87 eredeti kérdés, a 27 kiegészítő kérdés és a záróprojekt 3 kérdése a hozzájuk tartozó fejezet végén jelenik meg. A kvízeket a tanmenetből és az Eredményeim oldalról is megnyithatod. A böngésző megjegyzi a válaszokat és a folytatás helyét. A hibás választ azonnal javíthatod, vagy az összesítésből újra megpróbálhatod. A korábbi leckekvízek válaszai ugyanabban a böngészőben megmaradnak.

A 29., 31., 32., 33., 35., 41., 43., 47., 51., 52., 53. és 58. gyakorlat, valamint a 61. lecke záróprojektje számít a teljesítésbe. A fejezetzárókban a „Kijelölt feladat” jelzésű kérdésekre helyesen kell válaszolnod. Emellett szükséges a kapcsolódó sorrendi feladat, az 51. leckében a specifikáció, a kódműhelyeknél pedig a legutóbbi sikeres tesztfutás. A 61. leckében mind a tíz eredeti ötlethez írhatsz önálló tervet. A külön értékelt böngészős feladat a második ötletet, a privát könyvjelzőket és jegyzeteket használja. Ehhez a hatodik kvíz végén három további döntés tartozik.

A Cadence változat külön tárolja az előrehaladást és a riportokat. A korábbi rendeléses változat pontjai nem számítanak bele. A mintakérdésekbe és a saját tervbe csak gyakorlóadatokat írj. Ezek az adott böngészőben maradnak.

Az előmérést lehetőleg a leckék előtt, az utómérést a végén végezd el. Mindkét sorozat 12 helyzetet és két négylépéses esetet tartalmaz. Minden döntés egy pontot ér. A mentett válasz végleges, a két teszt közben is tarthatsz szünetet. Az utómérés első válaszával az előmérés lezárul. A részletes megoldások az utómérés befejezésekor jelennek meg. A pontkülönbség a két kitöltés közötti változást jelzi. A két feladatsor összehasonlíthatóságát próbacsoporttal még ellenőrizni kell.

A böngésző az adott helyen és profilban tárolja a haladást. Másik gépre vagy böngészőbe nem szinkronizál. A helyi adatok törlése, az inkognitóablak bezárása vagy a fájl áthelyezése után a haladás elveszhet. Több résztvevő használjon külön böngészőprofilt. A mérés gyakorlásra és képzési visszajelzésre készült, a fájlok módosíthatók.

## Riport készítése

1. A szervező adja meg a csoport nevét és az összesített vagy név szerinti teljesítéssel kiegészített módot.
2. A résztvevő a Céges riport oldalon kiválasztja ezeket. A mérési JSON-fájl véletlen azonosítót, időpontot, csoportot, módot, teljesítési állapotot és területi pontszámokat tartalmaz. A név szerinti módban külön fájlba kerül a név és a teljesítés. A fájlok átadása kézi. A mérési fájlok a képzésszervezőnek szólnak, egyenként megnyithatók. Nem tekinthetők garantáltan anonimnak.
3. A szervező azonos csoportnévvel és móddal egyszerre kiválasztja a beérkezett fájlokat. Minden mérési azonosítóhoz a legfrissebb adat számít. Azonos név esetén használjatok különböző megjelenő neveket. A név szerinti fájlok a megadott név alapján külön összesülnek.
4. A teljesítési arány nevezője az átadott egyedi mérési fájlok száma. A kimaradókat csak akkor tartalmazza, ha ők is adtak le fájlt. A fejlődéshez mindkét mérés szükséges. Három mérési pár alatt az összesített pontváltozás rejtve marad. Az ügyfélnek a végleges nyomtatott riportot vagy a böngészőben mentett PDF-et add át.

Éles céges szolgáltatáshoz külön felhasználókezelés, csoportszintű hozzáférések és ellenőrzött adattárolás szükséges. A jelenlegi bemutató helyben fut.

## Narráció és arculat

A felolvasások helyben készültek. A [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) tíz gyári hangját az F1–F5 és M1–M5 azonosító jelöli. Eszter (fb) és Gábor (mb) saját szintetikus hangprofil. A gyári hangok hangszínét és beszédritmusát külön arányokkal kevertük. A nevek a kurzushoz választott elnevezések, a rövid jellemzések a hangminták meghallgatásán alapulnak. A fájlok az audio mappában, a Supertonic-időzítések a narration-times.js fájlban, a Piper-időzítések a leckék adatai között vannak. A két Piper TTS 1.9.1 hang forrása [Anna](https://huggingface.co/rhasspy/piper-voices/tree/main/hu/hu_HU/anna/medium) és [Imre](https://huggingface.co/rhasspy/piper-voices/tree/main/hu/hu_HU/imre/medium). A hangmodellek és a generáló program nem részei a tanulói csomagnak. A Welle saját arculati elemei a landing/assets könyvtárból származnak. A betűtípusokhoz tartozó engedélyek ugyanott olvashatók.

### Kiejtési javítások

A [kiejtési szótár](kiejtes.json) a képernyőn látható szavakhoz rendeli a hanggeneráláskor használt alakot. Például a `Node` és a `node` egyaránt „Nód”, a `Node-dal` pedig „Nóddal”. A generátor a hosszabb kifejezéseket keresi először. A szótár módosítása után az érintett leckék hangfájljait és mondatidőzítéseit újra kell készíteni. A lejátszó a már elkészült MP3-akat használja.

A [Kiejtéspróba](kiejtes.html) a Git LFS hangfájlok letöltése után közvetlenül megnyitható. Eszter és Gábor külön hangmintáin kipróbálhatod a szótár alakjait. A „Jelenlegi felolvasás” a leckéből játszik le egy teljes mondatot, ha van hozzá felvétel. Írott példánál csak az új hangminta hallgatható meg.

A szóközzel elindíthatod vagy megállíthatod a mintát. Az Enter jóváhagyja az aktuális kiejtést és a következő találatra lép. A bal és jobb nyíllal értékelés nélkül lépkedhetsz.

A „Javítanám” gombbal javaslatot rögzíthetsz. Ezt a böngésző helyben tárolja, az „Értékelések mentése” gombbal JSON-ba exportálhatod. A javaslatok feldolgozása és a hangok újragenerálása külön lépés. A szótár, a kiejtes-adatok.js és a két audio/kiejtes hangfájl összetartozik, frissítéskor együtt ellenőrizd őket.

A helyi szerkezeti és viselkedési ellenőrzés Node.js 22 alatt a kurzus mappájában a `node --test course.test.cjs` paranccsal futtatható. Csak fejlesztői ellenőrzéshez szükséges.
