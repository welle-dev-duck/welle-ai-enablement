'use strict'

// Állapotonként címke, kijelző, magyarázat, esetenként százalék. A ~ sortörést jelöl.
const notebookLessons={
 2: {
  type: "bars", title: "Mire elég a keret?",
  intro: "Egy javításhoz gyakran több próbálkozás kell. Itt tíz képzeletbeli egységet oszthatsz be. A gyakorláshoz nincs szükséged előfizetésre.",
  term: "Modell", meaning: "A programnak az a része, amely választ készít. A csomag azt szabja meg, milyen feltételekkel használhatod. Ugyanaz a kérdés más modellnél más költséggel járhat.",
  states: [
   ["Első kérés","2 egység fogyott","Egy rövid magyarázatra két egységet költöttél. Nyolc marad a példában.","20"],
   ["Javítás","7 egység fogyott","A javítás újabb ötbe került. Még ellenőrizned kell, hogy működik-e.","70"],
   ["Próba","9 egység fogyott","A teszt kettőbe került. Egy maradt tartaléknak. Ezek kitalált számok, az előfizetés saját korlátait külön kell megnézni.","90"]
  ],
  check: ["Ha a teljes keretedet elkölti az első javaslat, mire érdemes gondolni?","Hagyok helyet a javításnak és a próbának.","Biztosan kész a munka, hiszen elfogyott a keret.","A használati korlát a felhasználást méri. A működést külön kell kipróbálnod."],
  ask: "Mielőtt elkezded, bontsd a munkát kis lépésekre. Hol tudok megállni és ellenőrizni az eredményt?"
 },
 3: {
  type: "term", title: "A mappától a böngészőig",
  intro: "Olyan ez, mint amikor egy recept mellé beszerzed a hozzávalókat. A letöltött projektben az útmutató már megvan, de a futáshoz további részek is kellenek.",
  term: "Terminál", meaning: "Ablak, ahová parancsot írhatsz. A mappa egy hely a gépeden, a fájl pedig egy ott tárolt dokumentum vagy programrész. Most elég a gombokra kattintanod.",
  states: [
   ["Mappa","ls~package.json   app   scripts","A lista megmutatja, mi van a megnyitott mappában. A package.json sorolja fel a projekt csomagjait és indítási lehetőségeit."],
   ["Kellékek","npm install~Packages installed","Az npm a programhoz szükséges kiegészítőket szerzi be. Az alkalmazás még nem fut."],
   ["Adatok","npm run db:migrate~Database ready","Elkészül az adatok helye. A bemutató ezután mintaadatokkal tölti fel a táblákat."],
   ["Indítás","npm run dev~Local: http://localhost:5173","Az indítóprogram megmutatja a böngészőben megnyitható címet. A localhost a saját gépedet jelenti. Ez itt csak egy minta."]
  ],
  check: ["Mit mutat a Packages installed üzenet?","A szükséges csomagok települtek.","A weboldalt már bárki eléri.","A telepítés után az alkalmazást még el kell indítani. A saját gépeden futó oldal külön közzététel nélkül helyi marad."],
  ask: "Mutasd meg, melyik mappában vagyunk, és miből látod, hogy ez a projekt kezdőmappája. Még ne változtass semmin."
 },
 4: {
  type: "term", title: "Honnan látom, hogy működik?",
  intro: "Külön ellenőrizheted, hogy a gép megtalálja-e a programot, be tudsz-e lépni, és érkezik-e válasz. A három állapotot itt fiók nélkül megnézheted.",
  term: "Bejelentkezés", meaning: "Ezzel azonosít a szolgáltatás. Egy program lehet telepítve úgy is, hogy még nem kapcsolódik a fiókodhoz.",
  states: [
   ["Telepítés előtt","claude~command not found","A terminál nem találja a parancsot. Érdemes megnézni, telepítve van-e a program, és jó ablakban próbálkozol-e."],
   ["Indulás","claude~Sign in to continue","A program már elindult. A bemutatóban a következő lépés a belépés. Ide semmilyen adatot ne írj."],
   ["Próba","Hello!~Hello! How can I help?","Válasz érkezett. Ezzel a kapcsolatot már ellenőrizted, fájlt még nem kellett módosítani."]
  ],
  check: ["Mit tudsz biztosan, amikor megjelenik a belépési kérés?","A program elindult.","Már válaszolt is a modell.","A belépési képernyőt maga a program is megjelenítheti. Egy rövid kérdésre adott válasz többet bizonyít."],
  ask: "Köszönj vissza egyetlen mondatban. Ne nyiss meg fájlt."
 },
 5: {
  type: "files", title: "A saját munka megőrzése",
  intro: "Gondolj egy kitöltött munkafüzetre. Más eredményt kapsz, ha előveszed az üres példányt, vagy ha egyetlen javított oldalt veszel át.",
  term: "Git", meaning: "A fájlok mentett változatait követő program. Az ág egy külön munkaváltozat, a mentési pont pedig egy rögzített állapot, amelyhez vissza lehet térni.",
  states: [
   ["Saját ág","dev~course platform~Saját megjegyzés ✓","A kiinduló szövegben a course kurzust jelent. A próbában egy saját megjegyzésed is van."],
   ["Mentési pont","try-the-cli~horse platform~Saját megjegyzés nincs","A korábbi mintában a horse szó lovat jelent. A visszaállítás más munkádat is érintheti, ezért előbb ments."],
   ["Egy javítás","dev + cherry-pick~horse platform~Saját megjegyzés ✓","Itt csak a kijelölt változást vetted át. A másik sor a helyén maradt. Ütközésnél külön döntés kell."],
   ["Frissítés","dev + pull~Friss feladatleírás~Saját megjegyzés ✓","A közös forrás újabb változásait hozod be. A saját módosításaidat utána hasonlítsd össze a korábbi állapottal."]
  ],
  check: ["Egyetlen javítást szeretnél átvenni. Mit vizsgálsz meg először?","Melyik mentett változás tartalmazza a javítást.","Hogyan cserélhetem le az egész munkámat.","Egy kijelölt változás átvétele kisebb hatókörű. Ellenőrizd a saját megjegyzésedet is."],
  ask: "Hasonlítsd össze a két állapotot. Melyik változtatás érintené a saját fájljaimat? Csak magyarázd el."
 },
 6: {
  type: "files", title: "Új oszlop a kurzusok mellett",
  intro: "Egy táblázatban minden kurzus külön sor. A cím mellé jegyzetet szeretnél menteni. Először nézd meg, mikor jelenik meg hozzá az új oszlop.",
  term: "Migráció", meaning: "Az adatbázis szerkezetét módosító lépés. A séma a kívánt oszlopok terve. A terv átírásától a táblázat még nem változik meg.",
  states: [
   ["Terv","schema.ts~title    notes~Adatbázis: title","A notes a jegyzet helye. A terv már tartalmazza, de az adatbázisban még hiányzik."],
   ["Előkészítés","npm run db:generate~ADD COLUMN notes~Adatbázis: title","Elkészült az átalakítás leírása. Olyan, mint egy kitöltésre váró munkalap."],
   ["Alkalmazás","npm run db:migrate~title          notes~TypeScript     —","Az új oszlop most látható. A korábbi kurzus megmaradt, az új mező egyelőre üres."],
   ["Próba","title          notes~TypeScript     Első lecke","A korábbi sor mellé beírható és visszaolvasható a jegyzet. Ezt ellenőrizd módosítás után."]
  ],
  check: ["Miért hiányozhat még a notes oszlop a leírás elkészítése után?","Az átalakítást még nem alkalmazták.","Minden régi kurzust törölni kell.","A leírás előállítása és az adatbázis módosítása két külön lépés. A mintaadatok újratöltése más feladat."],
  ask: "Mutasd meg, hol szerepel a notes mező a tervben, és milyen próbával ellenőriznéd, hogy a régi kurzusok megmaradtak."
 },
 7: {
  type: "files", title: "Vissza tudok térni?",
  intro: "Ha ugyanaz a feladat két gépen másképp működik, egy egyéni beállítás is okozhatja. Próbáld ki egy elkülönített mintán, hogyan derülhet ez ki.",
  term: "Profil", meaning: "Együtt használt beállítások gyűjteménye. Egy próba kedvéért külön profilt használhatsz, így az eredetihez nem kell hozzányúlni.",
  states: [
   ["Leltár","Személyes profil~Nyelv: magyar~Kiegészítők: 3","Írd fel, mi van használatban és hol találod. Ez alapján tudod majd ellenőrizni a visszatérést."],
   ["Másolat","Biztonsági másolat~3 kiegészítő~RESTORE.md","A másolat mellé rövid visszaállítási útmutató került. Egy másolat akkor hasznos, ha vissza is tudod olvasni."],
   ["Próbaprofil","Külön munkaterület~Nyelv: alapérték~Kiegészítők: 0","Itt ugyanazt a feladatot próbálhatod ki az egyéni kiegészítők nélkül. Az eredeti profil változatlan."],
   ["Visszaellenőrzés","Személyes profil~Nyelv: magyar~Kiegészítők: 3","A nyelv és a darabszám egyezik a leltárral. A szokásos feladatot is próbáld ki újra."]
  ],
  check: ["Hogyan próbálnál ki egy alapbeállítást?","Külön próbaprofilt használok.","Kitörlöm a saját beállításaimat.","Az elkülönített próbánál a visszatéréshez elég újra kiválasztani a saját profilodat."],
  ask: "Készíts leltárt a mintaprofilról. Mondd el, mit ellenőriznél visszaállítás után. Ne mozgass fájlokat."
 },
 8: {
  type: "term", title: "Mi utazik a köszönéssel?",
  intro: "Csak annyit írtál, hogy Hello! Miért látni mégis hosszú szöveget a háttérben? Nyisd meg sorban a mintanapló részeit.",
  term: "Napló", meaning: "A program eseményeiről készült feljegyzés. A Request Logger a kérés és a válasz részleteit teszi olvashatóvá. A példában minden adat kitalált.",
  states: [
   ["Utasítás","<system-prompt>~Help with this project.","Ez a program által hozzáadott eligazítás. A saját üzeneted előtt szerepelhet."],
   ["Eszközök","<tools>~Read · Open a file~Write · Save a file","A felsorolás azt mondja meg, milyen műveleteket kérhet a modell. Ettől még egy fájl sem nyílt meg."],
   ["Üzenet","<messages>~user: Hello!","Itt találod a saját szavaidat. Egyetlen rövid kérdés is sok kiegészítő információval utazhat."],
   ["Válasz","<response>~assistant: Hello!","Ez már a visszakapott üzenet. Valódi naplóban személyes adatok is lehetnek, ezért megosztás előtt nézd át."]
  ],
  check: ["Mit bizonyít a Write név az eszközlistában?","A fájlírás elérhető művelet.","A rendszer már elmentett egy fájlt.","A rendelkezésre álló eszköz és a tényleges használata két külön esemény."],
  ask: "Mutasd meg ebben a mintanaplóban a saját üzenetemet, a háttérutasítást és a választ."
 },
 9: {
  type: "chat", title: "Hová írjam a kérdésemet?",
  intro: "Egy közösségi beszélgetésben könnyebb segíteni, ha ugyanott található a kérdés és minden hozzá tartozó válasz. Itt semmit sem küldesz el.",
  term: "Csatorna", meaning: "Egy témának fenntartott beszélgetési hely. A szál azon belül egyetlen bejegyzés és a válaszai. A Discord az eredeti kurzus közösségi felülete.",
  states: [
   ["Téma","#crash-course-questions~Elakadtam a 6. leckénél.","Leckéhez tartozó kérdésnek a példában külön helye van. A rövid cím segít a többieknek megtalálni."],
   ["Részletek","6. lecke · Jegyzetmező~Elkészült a leírás, de a notes oszlop hiányzik.","Írd le, mire számítottál, mit csináltál, és mi látszik helyette. A jelszavad és a személyes adataid maradjanak ki."],
   ["Válasz","Ugyanabban a szálban~Az átalakítást is alkalmaztad?","A következő próbád eredményét ide írd vissza. Aki később keres, látni fogja a megoldást is."],
   ["Bemutató","#showcase~Elkészült a saját mintám.","Egy elkészült munka bemutatása külön témába illik. A helyi kurzushoz nem kell Discord-fiók."]
  ],
  check: ["Hol jeleznéd, hogy az előző tanács segített?","Az eredeti kérdés alatti szálban.","Minden csatornában új bejegyzésben.","A válasz így együtt marad a problémával, és később is visszakereshető."],
  ask: "Segíts megfogalmazni a kérdést három mondatban. Ezekből derüljön ki a cél, a próbálkozás és a tényleges eredmény."
 },
 10: {
  type: "path", title: "Ki végzi el a munkát?",
  intro: "Megkérsz egy ügynököt, hogy írja a holnapi teendőket egy fájlba. Kövesd a kérést a mondattól a mentésig.",
  term: "Ügynök", meaning: "A válaszokat készítő modell és a körülötte dolgozó vezérlőprogram együtt. Az utóbbi angol neve harness.",
  states: [
   ["Modell","Kérés › Mentési javaslat","A modell megfogalmazza a listát, és kéri a fájlíró eszköz használatát."],
   ["Vezérlőprogram","Javaslat › Engedély › Írás","A vezérlőprogram ellenőrzi, megengedett-e a művelet, majd meghívja az eszközt."],
   ["Környezet","Projektmappa › teendok.md","A környezet a munkavégzés helye. Itt találod a fájlt, ha engedélyezett és sikeres volt a mentés."],
   ["Ellenőrzés","Fájl › Visszaolvasott lista","A visszaolvasott szöveget összevetheted azzal, amit kértél."]
  ],
  check: ["Mi igazolja legerősebben a mentést?","Megnyitom a fájlt, és benne van a lista.","A modell leírta a fájl nevét.","A fájlnév már a tervezéskor is szerepelhet. A mentett tartalom a környezetben ellenőrizhető."],
  ask: "Mondd el külön, mit javasolsz, mit végeztél el, és milyen eredményt kaptál vissza."
 },
 11: {
  type: "chat", title: "Ugyanaz a kérés, más válasz",
  intro: "Kérj háromszor rövid gombfeliratot egy lecke folytatásához. Nézd meg, mely változatokat fogadnád el.",
  term: "Nem-determinizmus", meaning: "Ugyanaz a bemenet többféle eredményt adhat. A modell egymás után választ apró szövegrészeket a lehetséges folytatások közül.",
  states: [
   ["Első próba","Folytatás a mentett helyről~Folytatás","Rövid és pontos. Elárulja, hogy a tanuló ott mehet tovább, ahol abbahagyta."],
   ["Második próba","Folytatás a mentett helyről~Tovább tanulok","Más szavakkal hasonló célt ér el. Ellenőrizd, hogy elfér-e a gombon."],
   ["Harmadik próba","Folytatás a mentett helyről~Újrakezdés","Nyelvileg rendben van, de más műveletet ígér. A követelmény alapján kizárhatod."]
  ],
  check: ["Melyik feltétel alkalmas mindhárom változat ellenőrzésére?","A felirat a megkezdett lecke folytatását jelenti.","A felirat pontosan tíz betűből áll.","A cél ad közös mércét akkor is, ha a mondatok különböznek."],
  ask: "Adj három rövid feliratot a lecke folytatásához. Mindegyiknél írd le, mire számítana a tanuló."
 },
 12: {
  type: "path", title: "Egy kérés útja",
  intro: "Egyetlen üzenetet küldesz, mégis kétszer fordul a program a modellhez. Lépj végig a fájlírás folyamatán.",
  term: "Kör", meaning: "A te üzenetedtől a kész válaszig tartó munka. Ezen belül a program többször is kérhet választ a modelltől.",
  states: [
   ["Indítás","Te › Lista mentése","Egyetlen kört indítottál. A program elküldi az első kérést a modellnek."],
   ["Első válasz","Modell › Write › lista.md","A modell megmondja, milyen szöveget kellene menteni. Ez még egy műveleti kérés."],
   ["Végrehajtás","Eszköz › Mentés sikerült","A fájlíró eszköz dolgozik. Az eredményét a program visszaküldi a modellnek a második kérésben."],
   ["Befejezés","Modell › Elkészült a lista","A modell már megkapta a mentés eredményét. Két modellkérés történt egy felhasználói körben."]
  ],
  check: ["Hány új üzenetet kellett írnod a két modellkérés között?","Egyet sem.","Még egyet.","Az eszköz eredményét a vezérlőprogram adta vissza, közben nem indítottál új kört."],
  ask: "Magyarázd el egy mentés példáján, hol ér véget az első modellkérés, és mi indítja a következőt."
 },
 13: {
  type: "bars", title: "Mi fér el egy beszélgetésben?",
  intro: "Képzelj el egy száz egységnyi asztalt. Már akkor is foglalnak rajta helyet az útmutatók, amikor még semmit sem írtál.",
  term: "Kontextusablak", meaning: "Az egyszerre feldolgozható szöveg kerete. A token a szöveg egy kis darabja, akár egy szó része is lehet. Itt egyszerűsített egységekkel számolunk.",
  states: [
   ["Indulás","Útmutatók és eszközök","A kezdő utasítások 20 egységet foglalnak. 80 szabad.","20"],
   ["Beszélgetés","Kérdések és válaszok","Az előzmények újabb 25 egységet kérnek. Összesen 45 foglalt.","45"],
   ["Nagy fájl","Egy teljes napló","A napló 50 új egység. Már csak 5 marad a következő lépésre.","95"],
   ["Kivonat","Csak a hiba körüli sorok","Ha a teljes napló helyett eleve 10 egységnyi kivonatot adsz, 45 marad szabadon.","55"]
  ],
  check: ["Miért nem üres az induló ablak?","A program már adott háttérutasításokat.","Biztosan egy másik ember üzeneteit látom.","A használható eszközök leírása önmagában is helyet foglal."],
  ask: "A teljes napló helyett csak a hibához tartozó néhány sort és az indoklást emeld ki."
 },
 14: {
  type: "bars", title: "Mikor vész el a lényeg?",
  intro: "Egy hosszú beszélgetésben régen hangzott el, hogy csak a címet szabad módosítani. Nézd meg, mikor érdemes újra elővenni ezt a feltételt.",
  term: "Figyelem", meaning: "A modellnek össze kell kapcsolnia az egymáshoz tartozó részleteket. A Smart Zone és a Dumb Zone a könnyebben és nehezebben követhető helyzetek neve a leckében.",
  states: [
   ["Rövid feladat","Cím és egy feltétel","Kevés a mellékszál. Könnyű összevetni a választ a kéréssel.","15"],
   ["Sok előzmény","Tíz fájl és korábbi ötletek","Több részlet közül kell kiválasztani, mi fontos most. Az arány itt példa, nem minőségi határérték.","70"],
   ["Eltérés","A leírás is megváltozott","A hibát a tiltott módosítás bizonyítja. A telítettség önmagában nem jósolja meg a hibát.","85"],
   ["Újrakezdés","Cél és megőrzendő feltétel","Egy rövidebb beszélgetésben add meg újra, hogy kizárólag a cím változhat. Ellenőrizd a különbséget.","20"]
  ],
  check: ["Miből látod biztosan, hogy félrement a feladat?","A cím mellett a leírás is megváltozott.","A mérő 70 százalékot jelez.","A követelményt lehet számon kérni. Nincs minden modellre érvényes százalékos választóvonal."],
  ask: "Sorold fel, melyik részt módosíthatod, és melyiknek kell pontosan ugyanolyannak maradnia."
 },
 15: {
  type: "files", title: "Mi marad meg holnapra?",
  intro: "Az előző beszélgetésben megegyeztetek, hogy a gomb neve Folytatás lesz. Próbáld ki, hogyan találhat rá erre egy új munkamenet.",
  term: "Állapotmentesség", meaning: "A modell az éppen megkapott adatokból dolgozik. A korábbi üzenetet vagy mentett döntést valaminek újra elérhetővé kell tennie.",
  states: [
   ["Beszélgetés","Mai üzenet~A gomb neve Folytatás.","Most még szerepel a döntés az előzményben."],
   ["Üres indulás","Új beszélgetés~Gomb neve: ismeretlen","Ebben a próbában a régi üzenet nem került át. A modellnek nincs miből biztosan megadnia a feliratot."],
   ["Mentett döntés","döntések.md~Gomb: Folytatás~Ok: megkezdett lecke","A projektben rögzített döntés az indokkal együtt később is olvasható."],
   ["Visszaolvasás","Új beszélgetés + döntések.md~Felirat: Folytatás","Miután a program beolvasta a fájlt, a modell is megkapta a döntést."]
  ],
  check: ["Elég, hogy valahol létezik a fájl?","A tartalmát elérhetővé is kell tenni az új kérésben.","A modell minden mentett fájlt automatikusan ismer.","A tárolás és az elolvasás két külön lépés."],
  ask: "Olvasd el a döntések.md fájlt, majd idézd fel a gomb nevét és a választás okát."
 },
 16: {
  type: "bars", title: "Mit számol a napló?",
  intro: "A látható kérdés két apró szövegegységből áll, a válasz tizennégyből. A háttérben a korábbi szövegek feldolgozása is számíthat.",
  term: "Gyorsítótár", meaning: "Korábban feldolgozott tartalom átmeneti tárolója. Ha a következő kérés eleje megegyezik, a rendszer bizonyos feltételekkel újra használhatja.",
  states: [
   ["Új bemenet","2 új token","A példában csak két szövegrész új. Ez nem mutatja az összes korábbi utasítás hosszát.","10"],
   ["Válasz","14 kimeneti token","A válasz hossza önálló tétel. Az ábra minden sora húsz egységhez viszonyít.","70"],
   ["Első olvasás","20 egységnyi háttér","A példában az ismétlődő részt most tároljuk el. Ennek külön díja lehet.","100"],
   ["Ismétlés","20 egység a gyorsítótárból","Ugyanannyi háttérszöveg más díjon számolható el. A sáv hossza mennyiséget mutat, nem pénzt.","100"]
  ],
  check: ["Elég a válasz hosszából árat mondani?","Kell a bemenet, a tárolás és az olvasás díja is.","A 14 tokenből mindig kiszámolható a teljes ár.","A mennyiséget tételenként a megfelelő egységárral kell szorozni."],
  ask: "Bontsd a mintanaplót új bemenetre, kimenetre, gyorsítótári írásra és olvasásra. A hiányzó árat jelöld ismeretlennek."
 },
 17: {
  type: "chat", title: "Mi alapján állítja?",
  intro: "A segítő azt mondja, hogy a kurzus tíz leckés. Nézd meg, mit kapott a válasz előtt, és miből lehet ellenőrizni a számot.",
  term: "Hallucináció", meaning: "Hihetően hangzó, de hibás vagy alá nem támasztott válasz. Másképp javítod, ha hiányzott az adat, mint amikor ott volt, csak kimaradt a válaszból.",
  states: [
   ["Forrás nélkül","Hány lecke van?~Tíz.","A modell nem kapott listát. Kérd el a forrást, és hagyd nyitva a kérdést, amíg nincs adat."],
   ["Megadott listával","A listán 8 lecke van.~Tíz.","Most megvolt a helyes információ, mégis ellentmond neki a válasz. Kérj tételes összevetést."],
   ["Ellenőrzés","Két fejezet, 3 és 5 leckével.~3 + 5 = 8","Az összeadás megismételhető. A nyolc ennek a kis példának az eredménye."]
  ],
  check: ["Mi az első lépés egy gyanús számnál?","Megnézem a rendelkezésre álló adatot.","Megnézem, mennyire magabiztos a szöveg.","A magabiztos hang nem helyettesíti a forrást."],
  ask: "Csak a mellékelt listából dolgozz. Mutasd a számítást, és szólj, ha nincs elég adat."
 },
 18: {
  type: "path", title: "Mennyi gondolkodás kell?",
  intro: "A menzán 23 alma volt. Húszat elvittek, majd hat érkezett. Bontsd két műveletre, és próbáld meg ellenőrizni a kapott választ.",
  term: "Effort", meaning: "A modellnek engedett gondolkodási erőfeszítés szintje. A nagyobb keret több időt igényelhet, a választ attól még ellenőrizned kell.",
  states: [
   ["Indulás","23 alma › 20 elfogy","Először a változás irányát keresd. Ha elvittek valamit, kevesebb marad."],
   ["Maradék","23 − 20 › 3 alma","A három egy köztes állapot. A szállítmányt még nem számoltuk bele."],
   ["Érkezés","3 + 6 › 9 alma","A végeredmény kilenc. Visszafelé is próbáld ki, kilencből hatot elvéve ismét három marad."]
  ],
  check: ["Mitől ellenőrizhető a kilenc?","Meg tudom ismételni a két műveletet.","A leghosszabb válasz ezt mondta.","A ráfordítás szintje és a válasz helyessége külön kérdés."],
  ask: "Írd külön sorba a kiinduló adatot, a két változást és az eredmény ellenőrzését."
 },
 19: {
  type: "bars", title: "Melyik megoldás éri meg?",
  intro: "Két modell ugyanazt a hibát javítja ugyanabból a fájlból. A próbában egy egység egy képzeletbeli költségpont. A javításokat is add hozzá.",
  term: "Összköltség", meaning: "Minden próbálkozás együtt, amíg az eredmény megfelel. A gyorsaságot és az eredmény minőségét is külön nézd.",
  states: [
   ["A modell · elsőre","2 pont · 1 perc · hibás","Az első futás olcsó, de még nem fogadható el. A mérce négy sikeres teszt.","20"],
   ["A modell · javítva","8 pont · 6 perc · 4 siker","Az újrapróbálkozások még hat pontba kerültek. Most már összehasonlítható a két kész megoldás.","80"],
   ["B modell · elsőre","5 pont · 3 perc · 4 siker","Ebben a példában a B modell összességében olcsóbb és gyorsabb. Más feladaton ismételj meg több próbát.","50"]
  ],
  check: ["Miért félrevezető a 2 és az 5 összehasonlítása?","A két eredmény még nem ugyanolyan minőségű.","Mindig az első próbálkozás dönt.","Azonos követelmény mellett a nyolc és az öt pont hasonlítható össze."],
  ask: "Mindkét próbánál ugyanazokat az ellenőrzéseket használd. Add össze az összes javítás idejét és költségét."
 },
 20: {
  type: "bars", title: "Mit ad vissza a segítő?",
  intro: "Ötven fájlban keresed a kvízek helyét. Nézd meg, mennyi információ jut a fő beszélgetésbe, ha egy külön segítő olvassa végig őket.",
  term: "Alügynök", meaning: "Külön munkamenetben elvégzett részfeladatot kap. A fő ügynök például csak a megtalált útvonalakat és a következtetést kapja vissza.",
  states: [
   ["Minden itt","A fő ablakban 80 egység","Az egész keresés és minden részlet a fő beszélgetésbe kerül.","80"],
   ["Külön keresés","A fő ablakban 10 egység","A segítő a saját ablakában dolgozik. A munkája továbbra is időbe és külön feldolgozásba kerül.","10"],
   ["Rövid jelentés","A fő ablakban 15 egység","Öt egységnyi jelentés érkezik a fájlnevekkel. A fő beszélgetésben több hely marad a döntésre.","15"]
  ],
  check: ["Mit mutat a kisebb sáv?","A fő beszélgetésben kevesebb a szöveg.","A teljes feladat biztosan olcsóbb lett.","A külön ablak használata a fő beszélgetést tehermentesíti. A két munka költségét együtt számold."],
  ask: "Keresd meg, hol készülnek a mintakvízek. Csak az útvonalat, egy bizonyítékot és a bizonytalanságot add vissza."
 },
 21: {
  type: "files", title: "Melyik ablak mire való?",
  intro: "Ugyanazt a projektet több ablakból láthatod. Válaszd ki, hol írnál be egy parancsot, hol néznéd meg a fájlt, és hol látnád az eredményt.",
  term: "Fejlesztőkörnyezet", meaning: "Azok a programok, amelyekkel a munkát végzed. A szerkesztő, a terminál és a böngésző akár ugyanazon a képernyőn is elfér.",
  states: [
   ["Szerkesztő","index.html~<h1>Első lecke</h1>","A szerkesztő megmutatja a forrást. A h1 jelölés a főcímet határolja."],
   ["Terminál","Projektmappa~❯ npm run dev","Itt adsz utasítást a gépnek. A példában ez indítja el a fejlesztői változatot."],
   ["Böngésző","Megnyitott oldal~Első lecke","A tanuló a kész címet látja. Ha mindhárom ablakot felismered, az alapozás többi részét saját tempódban járhatod be."]
  ],
  check: ["Hol ellenőriznéd, hogy olvasható-e a cím telefonon?","A megnyitott oldalon.","A parancssorban.","A megjelenést azon a felületen tudod kipróbálni, ahol a tanuló látja."],
  ask: "Mondd el kezdőként is érthetően, melyik ablakban kellene lennem, és miről ismerem fel."
 },
 22: {
  type: "term", title: "Megállítás vagy újrakezdés?",
  intro: "A segítő túl sok fájlhoz nyúlna. Először állítsd meg a mintában, majd nézd meg, mit jelentene egy új beszélgetés.",
  term: "Munkamenet", meaning: "Az összetartozó kérdések és válaszok sorozata. Ugyanabban a beszélgetésben egy megszakítás után is kérhetsz pontosítást.",
  states: [
   ["Munka","Reading project files…~12 files found","A folyamat fut. A felsorolás láttán észreveszed, hogy elég lenne egyetlen fájl."],
   ["Megállítás","Esc~Interrupted","A futó munka megáll. A korábbi beszélgetés megmarad, és az elkészült módosítások sem tűnnek el maguktól."],
   ["Áttekintés","/context~Conversation · Tools · System","Megnézheted, mi foglal helyet. A használati keretet a bemutatóban a /usage jelzi."],
   ["Tiszta beszélgetés","/clear~New conversation","A korábbi beszélgetés kikerült az aktív előzményből. Ez nem vonja vissza a meglévő fájlmódosításokat."]
  ],
  check: ["Megállítanád a futást, de kell az előzmény. Mit választasz?","Megszakítás.","Üres beszélgetés.","A leállítás után még megmondhatod ugyanabban a beszélgetésben, hogy csak egy fájlt nézzen meg."],
  ask: "Állj meg, és sorold fel, mely fájlokat olvastad, melyeket módosítottad, és mi maradt hátra."
 },
 23: {
  type: "term", title: "Hogyan mutass egy fájlra?",
  intro: "A projektben két hasonló nevű oldal van. Adj egyre pontosabb támpontokat, és figyeld meg, mi marad még nyitott kérdés.",
  term: "Prompt", meaning: "Az ügynöknek írt kérés. A bemutatóban a @ jel után kiválaszthatsz egy fájlt, hogy egyértelmű legyen, mire gondolsz.",
  states: [
   ["Általános","Fix the title.~Which page?","Hiányzik az oldal neve, és az sem derül ki, mi legyen az új cím."],
   ["Fájllal","Read @app/home.tsx~Current title: Courses","A kérés már a kezdőoldalra mutat. A Read itt csak megtekintést kér."],
   ["Pontos cél","In @app/home.tsx change only the title to My courses.~Courses → My courses","A fájl, az új cím és a módosítás határa is világos. Képi hibánál egy kivágott képernyőkép is segíthet."]
  ],
  check: ["Mi hiányzik abból, hogy javítsd a címet?","A pontos hely és a kívánt eredmény.","Még több felkiáltójel.","A jó kérésből megállapítható, mikor készült el a munka."],
  ask: "Az @app/home.tsx fájlban keresd meg a főcímet. Először mutasd meg a jelenlegi szöveget, még ne írd át."
 },
 24: {
  type: "diff", title: "Melyik sor változott?",
  intro: "A kérés az, hogy a teszt egyetlen alkalommal fusson le. A folyamatos fájlfigyelést kell kivenni. Nézd meg mindkét javaslatot.",
  term: "Diff", meaning: "Két változat közti eltérés. A mínusz a kivett sort, a plusz a hozzáadott sort jelöli. A jelek nem részei a parancsnak.",
  states: [
   ["Eredeti","  dev: vite~  test: vitest --watch","A dev indítja az oldalt. A test sorban a watch miatt vár a következő változásra."],
   ["Túl sok törlés","- dev: vite~- test: vitest --watch~+ test: vitest run","A teszt egyszer futna, de a fejlesztői indítás is eltűnt. Ezt a változatot javíttasd."],
   ["Szűk javítás","  dev: vite~- test: vitest --watch~+ test: vitest run","Az indítás érintetlen marad. Ezután ellenőrizd, hogy a teszt befejeződik-e."]
  ],
  check: ["Miért nézd meg a szomszédos sort is?","Kiderülhet egy kéretlen törlés.","Csak a zöld sorok számítanak.","A jó új sor mellett is eltűnhet valami fontos."],
  ask: "Mutasd meg a módosítás előtti és utáni sorokat. A dev parancsnak változatlanul meg kell maradnia."
 },
 25: {
  type: "files", title: "Mihez térnél vissza?",
  intro: "A cím átírása rosszul sikerült, a beszélgetésben viszont jó ötletek születtek. Hasonlítsd össze a visszatérési lehetőségeket.",
  term: "Visszaállítási pont", meaning: "Egy korábbi állapot, amelyhez az eszköz vissza tud térni. Nézd meg külön a beszélgetést és a mentett fájlt.",
  states: [
   ["Most","Cím: Újrakezdés~Beszélgetés: ötletek és javítás","A hibás felirat és a hasznos érvelés most együtt látszik."],
   ["Csak fájl","Cím: Folytatás~Beszélgetés: ötletek és javítás","A régi cím visszakerül, miközben az érvelésről tovább kérdezhetsz."],
   ["Csak beszélgetés","Cím: Újrakezdés~Beszélgetés: korábbi kérdés","A fájl változatlan maradt. Újranyitáskor ezért a rossz cím látszana."],
   ["Mindkettő","Cím: Folytatás~Beszélgetés: korábbi kérdés","A minta mindkét részét visszaállítottad. Más programban elvégzett műveletet ettől még külön kell ellenőrizni."]
  ],
  check: ["A jó ötleteket megőriznéd, de visszakéred a régi feliratot. Melyiket választod?","Csak a fájl visszaállítását.","Csak a beszélgetés visszatekerését.","A látható felirat forrása a fájl. A beszélgetés ettől külön kezelhető."],
  ask: "Visszaállítás előtt sorold fel, melyik fájl változna és melyik beszélgetés maradna meg."
 },
 26: {
  type: "term", title: "Ki látja az eredményt?",
  intro: "Ugyanaz a rövid parancs különböző ablakokban is kiírja a hello szót. Nézd meg, hogyan jut el az eredmény az ügynökhöz.",
  term: "Parancsértelmező", meaning: "A beírt utasítást végrehajtó program. A Bash egy ilyen program. A parancs kimenete az a szöveg, amelyet futás után kiír.",
  states: [
   ["Külön ablak","echo hello~hello","Te látod az eredményt a másik terminálban. Ebben a példában az ügynöknek külön meg kell mutatnod."],
   ["Beszélgetésben","! echo hello~hello","A bemutató felületén a felkiáltójel parancsmódot indít. A kimenet a beszélgetésbe is bekerül."],
   ["Ügynök végzi","Print the word hello.~Tool: echo hello~Result: hello","A program választotta ki a műveletet. Hosszú futásnál azt is tisztázd, mikor és hol nézed meg az eredményt."]
  ],
  check: ["Mi történik egy külön ablakban kapott üzenettel?","Külön megmutatom a szükséges részét.","Minden más ablak automatikusan megkapja.","Az ügynök csak az elérhetővé tett kimenetből tud dolgozni."],
  ask: "Ezt a rövid kimenetet kaptam. Magyarázd el magyarul, mi történt, új parancs indítása nélkül."
 },
 27: {
  type: "chat", title: "Mire adsz engedélyt?",
  intro: "Egy fájl tartalmát szeretnéd megérteni. Mielőtt jóváhagynál egy kérést, hasonlítsd össze a műveletet az eredeti céloddal.",
  term: "Engedély", meaning: "Annak meghatározása, milyen műveletet végezhet a program, min és mennyi ideig. Az alábbi gombok csak példákat mutatnak.",
  states: [
   ["Olvasás","Kérés: magyarázd el a leírást.~Read README.md","A megnevezett fájl elolvasása illik a célhoz. Ellenőrizd az útvonalát is."],
   ["Írás","Kérés: magyarázd el a leírást.~Edit README.md","Az Edit módosítást jelent. Állj meg, ha csak magyarázatot kértél."],
   ["Hatókör","Egyszeri olvasás~Mindig engedélyezett írás","Egyetlen megtekintéshez elég lehet az egyszeri olvasás. A közös szabály másokat is érinthet."]
  ],
  check: ["Melyik kérés igényel új egyeztetést egy egyszerű magyarázatnál?","A fájl átírása.","A kiválasztott szöveg elolvasása.","A módosítás túlmegy a magyarázat célján. Kérj indoklást, mielőtt döntenél."],
  ask: "Csak a README.md fájlt olvasd el. Ha más művelet kellene, előbb mondd el, miért."
 },
 28: {
  type: "bars", title: "Mi van már az ablakban?",
  intro: "Megnyitsz két üres beszélgetést. Az egyiknél a program rögtön több útmutatót tölt be. Hasonlítsd össze mindkettőt ugyanazzal a köszönéssel.",
  term: "Kezdő kontextus", meaning: "Az első saját üzeneted előtt átadott szöveg. Az ábrán száz helyből gazdálkodunk, a számok szemléltető értékek.",
  states: [
   ["Alap","Rendszer és eszközök","Tizenkét hely már az induláskor foglalt.","12"],
   ["Saját profil","Útmutatók és bővítmények","A plusz leírások további 23 helyet kérnek. A feladat még nem változott.","35"],
   ["Köszönés","Hello!","A köszönés ebben a modellben egy helyet kér. A nagy eltérést már előtte láttad.","36"]
  ],
  check: ["Mivel kezded az összehasonlítást?","Azonos üzenetet küldök két mintaprofillal.","Az egyiknek köszönök, a másikkal átíratok egy oldalt.","Azonos feladat mellett könnyebb elkülöníteni a beállítások szerepét."],
  ask: "Csoportosítsd az induló tartalmat rendszerutasítások, eszközök és saját útmutatók szerint."
 },
 29: {
  type: "bars", title: "Melyik leírást hagynád ki?",
  intro: "Egyetlen elírást javítanál. Mérd meg a mintakérés méretét, majd hagyj ki belőle egy olyan eszközt, amelyet nem használsz.",
  term: "Eszközleírás", meaning: "Megmondja a modellnek, mire jó egy művelet. A leírás már azelőtt foglalhat helyet, hogy bárki használná.",
  states: [
   ["Mérés","Induló kérés","A száz helyből 60 foglalt. A helyesírási szabály és egy ritkán használt rajzeszköz leírása is benne van.","60"],
   ["Kihagyás","Rajzeszköz nélkül","A próba 42 helyet használ. Pontosan egy dolgot változtattál, így látod, mennyit nyertél.","42"],
   ["Túl sokat vettél ki","Helyesírási szabály nélkül","A méret tovább csökkent, de eltűnt a márkanév írásmódja. Állítsd vissza, és próbálj ki egy valódi javítást.","35"]
  ],
  check: ["Melyik eredményt tartanád meg, ha a márkanév fontos?","A 42 egységes változatot a szabállyal.","A legkisebbet akkor is, ha hibás a név.","A feladat elvégzéséhez szükséges információ többet ér, mint a további hét egység."],
  ask: "Nevezz meg egy ritkán használt leírást. Hogyan mérnéd meg a kihagyás hatását egy elkülönített próbában?"
 },
 30: {
  type: "bars", title: "Mit jelez az állapotsor?",
  intro: "Az állapotsor olyan, mint egy tárhelyjelző. Gyakorold a leolvasását egy tízezer szövegegységnyi mintán.",
  term: "Állapotsor", meaning: "Rövid, folyamatosan látható információ a program szélén. A leckében a ccstatusline nevű kiegészítő mutatja a már felhasznált helyet.",
  states: [
   ["Indulás","2 000 / 10 000","A hely ötöde foglalt. Nyolcezer egység marad.","20"],
   ["Fájlolvasás","6 000 / 10 000","Négyezer hely szabad. Egy ötezres napló már nem férne be teljes egészében.","60"],
   ["Rövid kivonat","7 000 / 10 000","Egy ezres részletet adtál hozzá. Most még háromezernyi hely marad.","70"]
  ],
  check: ["Mit jelent itt a 70 százalék?","A szövegkeret ennyi része foglalt.","A feladat hetven százaléka kész.","A mérő a helyről szól. A készültséget a teljesült feltételek mutatják."],
  ask: "Add meg a foglalt és szabad helyet külön. Ha a teljes keret nem ismert, jelezd."
 },
 31: {
  type: "files", title: "Nyomozás a projektben",
  intro: "Most látsz először egy idegen mappát. Három nyom alapján derítsd ki, mit csinál az alkalmazás, és milyen eszközökkel készült.",
  term: "Kódbázis", meaning: "Az alkalmazás összetartozó fájljai. A fájlnév irányt ad, a tartalomból tudod ellenőrizni a feltételezésedet.",
  states: [
   ["Leírás","README.md~Cadence · Courses and quizzes","Az ismertető szerint tanulási felületet látsz. Keresd a kvízek nyomát a programban is."],
   ["Csomagok","package.json~typescript · react · vite","A felsorolás a használt fejlesztői eszközökről ad támpontot. Önmagában nem bizonyítja, hogy működik a kvíz."],
   ["Adatok","schema.ts~courses · lessons · quizzes","Az adatleírás külön kezeli a kurzusokat, leckéket és kvízeket. A következő kérdés, hol jelennek meg a képernyőn."]
  ],
  check: ["Hogyan támasztanád alá a következtetésedet?","Fájlnevet és benne talált konkrét részletet mutatok.","A projekt hangzatos nevére hagyatkozom.","Egy másik ember ugyanonnan vissza tudja ellenőrizni a bizonyítékot."],
  ask: "Olvasás alapján mutasd be a projektet három mondatban. Minden állítás mellé adj egy fájlt és egy konkrét nyomot."
 },
 32: {
  type: "path", title: "Egy kattintás oda és vissza",
  intro: "Amikor megnyomsz egy gombot, mi történik a képernyő és a háttérben dolgozó program között? A /teach módszerével lépésenként követheted.",
  term: "Kliens és szerver", meaning: "A kliens itt a böngésződ. A szerver az a program, amely fogadja a kérést, ellenőrzi és adatot küld vissza.",
  states: [
   ["Kattintás","Böngésző › Lecke megnyitása","A képernyőn eldöntöd, melyik leckét kéred. A böngésző elküldi az azonosítóját."],
   ["Háttérmunka","Szerver › Hozzáférés › Lecke","A háttérprogram megnézi, jogosult vagy-e rá, majd előkeresi a tartalmat."],
   ["Válasz","Adat › Böngésző › Cím","A böngésző megjeleníti a visszakapott címet. Ezzel zárul a kérés és válasz útja."]
  ],
  check: ["Hol kell ellenőrizni, hogy jár-e a lecke a diáknak?","Az adatot kiadó szerveren.","Elég elrejteni egy gombot a böngészőben.","A megjelenítés és az adat kiadásáról hozott döntés külön feladat."],
  ask: "/teach Úgy magyarázd el egy lecke megnyitását, hogy a böngészőt ismerem, a szerver fogalmát még nem. Minden lépés után kérdezz vissza."
 },
 33: {
  type: "diff", title: "Miért nem kattintható a csillag?",
  intro: "Az értékelés megjelent, mégsem lehet rákattintani. Kövesd, honnan kapja a gomb az ötös felső határt, majd próbáld ki a javítást.",
  term: "Függőség", meaning: "Olyan másik programrész, amelyre a saját kód támaszkodik. Egyetlen szám átvételével is behúzhatsz fölösleges részeket.",
  states: [
   ["Hibás kapcsolat","  star-rating.tsx~  → rating.server.ts~  → database","A képernyő a szerverről próbál betölteni egy értéket. Így olyan adatbáziskódhoz kapcsolódik, amelynek nincs helye a böngészőben."],
   ["Szétválasztás","- rating.server.ts~+ rating.constants.ts~  MAX_RATING = 5","Az ötös határt külön, mindkét oldalon használható fájlba tettük. Az adatbázis a szerveren marad."],
   ["Próba","  Course list: 4.67~  Detail page: 4.67~  Votes: 3","Két meglévő szavazat mellé ötöt adtál. Ugyanazt az átlagot kell látnod a listában és az adatlapon."]
  ],
  check: ["A tesztek sikeresek. Mit próbálnál még ki?","Rákattintok a csillagra, majd mindkét nézetet megnézem.","Elég megszámolni az ikonokat.","Az öt ikon kirajzolódhat akkor is, ha a kattintás hibás."],
  ask: "Keresd meg, honnan érkezik a MAX_RATING. A javítás után a kurzuslistán és az adatlapon is ellenőrizd az átlagot."
 },
 34: {
  type: "chat", title: "Mi hiányzik a tervből?",
  intro: "Az ügynök részletes tervet ír a hozzászólásokhoz, de egy kérdés még nyitott. Keresd meg, hol kellene megállnia.",
  term: "Plan Mode", meaning: "Tervezési mód. Itt az ügynök megoldási javaslatot állít össze. A felhasználókról hozott döntéseket neked kell ellenőrizned.",
  states: [
   ["Ötlet","Lehessen hozzászólni a leckéhez.~Készítek egy üzenetmezőt.","A mező helyéről már van elképzelés, a használóiról még nincs."],
   ["Korai terv","Kik írhatnak?~Minden bejelentkezett felhasználó.","Ezt a program feltételezte. Egy fizetős leckénél nagy különbség, hogy valaki belépett vagy meg is vette a kurzust."],
   ["Egyeztetés","Csak a résztvevők írhatnak?~Igen, és az oktató is.","Most már tudsz ellenőrző példát adni egy beiratkozott és egy kívülálló diákkal."]
  ],
  check: ["Melyik kérdés változtatja meg leginkább a funkciót?","Ki szólhat hozzá?","Milyen színű a terv fejléce?","A hozzáférés meghatározza, kinél kell megjelennie az írási lehetőségnek."],
  ask: "Mielőtt tervet írsz, nevezd meg az első olyan feltételezésedet, amelyről nekem kell döntenem."
 },
 35: {
  type: "chat", title: "Mikor megválaszolt egy kérdés?",
  intro: "Olivia beír egy kérdést. Az oktató csak a válaszra váró üzeneteket szeretné látni. Kövesd, mikor tűnhet el a kérdés a várólistáról.",
  term: "Kifaggatás", meaning: "Az ügynök egyenként tisztázza veled a bizonytalan döntéseket. A /grill-me kérdez, a leckében bemutatott /grill-with-docs a döntések rögzítésében is segít.",
  states: [
   ["Kérdés","Olivia · Hol nyílik meg az adatbázis?~Várólista: 1","A beiratkozott diák kérdése bekerült a sorba. Kell egy jel, amely megmutatja, kapott-e már választ."],
   ["Megtekintés","Oktató · Megnyitottam a kérdést.~Várólista: 1","Attól, hogy az oktató látta, Olivia még nem kapott választ. A két állapotot külön kell kezelni."],
   ["Válasz","Oktató · Nézd meg az app/db/index.ts fájlt.~Várólista: 0","A válasz ehhez a kérdéshez kapcsolódik, így levehetjük a sorról. Ellenőrizd Olivia nézetét is."],
   ["Lezárás","Közös döntés mentve~Új beszélgetés indulhat","A pontosítás és a megvalósítás között őrizd meg az indokokat. Csak az ellenőrzés és a mentés után kezdj tiszta lappal."]
  ],
  check: ["Mi az egyértelmű bizonyíték a megválaszolásra?","A kérdéshez oktatói válasz kapcsolódik.","Az oktató megnyitotta a listát.","A megtekintés nem mondja meg, hogy a diák kapott-e segítséget."],
  ask: "/grill-me Tisztázzuk egyesével, ki kérdezhet, mikor tekintünk egy kérdést megválaszoltnak, és mi látszik törlés után."
 },
 36: {
  type: "files", title: "Mit őrizzünk meg rövidítéskor?",
  intro: "Húsz üzenetből kell rövid összefoglalót készíteni. Keress egyetlen elveszett szót, amely megváltoztatná a feladatot.",
  term: "Tömörítés", meaning: "Az előzmények rövidebb változata kerül az ügynök elé. A részleteket érdemes összevetni a fontos eredeti döntésekkel.",
  states: [
   ["Eredeti","Csak beiratkozott diák írhat.~Az oktató is válaszolhat.~A gomb helyéről később döntünk.","Az első két mondat meghatározza a működést. A gomb helye még nyitott kérdés."],
   ["Hiányos","Diák írhat.~Oktató válaszolhat.","Kimaradt a beiratkozás feltétele. Ez alapján olyan diák is írhatna, aki nem fér hozzá a leckéhez."],
   ["Javított","Írás: csak beiratkozott diák.~Válasz: oktató.~Nyitott: gomb helye.","A lényeg röviden is megmaradt. Most próbáld ki egy be nem iratkozott diákkal."]
  ],
  check: ["Melyik mondatot kell pontosítani?","A diák írhat.","Az oktató válaszolhat.","A beiratkozási feltétel kihagyása megváltoztatja a jogosultságot."],
  ask: "Készíts rövid kivonatot. Külön sorba kerüljenek a jogosultságok, a kivételek és a nyitott döntések."
 },
 37: {
  type: "files", title: "Mit kapjon a következő ember?",
  intro: "Egy kollégád holnap folytatná a munkát, de nem látta a mai beszélgetést. Állíts össze neki önállóan érthető átadást.",
  term: "Átadás", meaning: "Külön elmenthető leírás, amelyből egy másik ember vagy ügynök megérti a célt, az állapotot és a következő lépést.",
  states: [
   ["Cél","handoff.md~A diák kérdésére oktató válaszolhat.","A célból kiderül, mit akarunk elérni. Az állapot még hiányzik."],
   ["Állapot","A válasz megjelenik.~Vizsgált fájl: comments.ts~Próba: egy kérdés, egy válasz.","A címzett már tudja, hol kezdje a keresést, és mit ellenőriztél."],
   ["Következő próba","Töröld a próbában a kérdést.~A válasz maradjon olvasható.","Konkrét ellenőrzést és várt eredményt kapott. Ezt a teljes beszélgetés nélkül is megérti."]
  ],
  check: ["Mikor hasznos külön átadót írni?","Másik kolléga folytatja új munkamenetben.","Minden rövid üzenet után kötelező.","A hordozható dokumentum akkor értékes, ha a címzett nem látja az eredeti előzményt."],
  ask: "/handoff Írd össze a célt, az érintett fájlt, a ténylegesen lefuttatott próbát és a következő ellenőrzést."
 },
 38: {
  type: "path", title: "Mi legyen a beszélgetéssel?",
  intro: "A tervezés véget ért. Öt különböző helyzetből választhatsz, majd a döntési próbában a saját válaszaid alapján kapsz javaslatot.",
  term: "Fázishatár", meaning: "Egy munkaszakasz vége. Ilyenkor megkérdezheted, mire lesz szükség a következő részben.",
  states: [
   ["Folytatás","Pontosítás › Megvalósítás","Ha a friss válaszok még kellenek és van elég hely, maradhatsz ugyanitt."],
   ["Tiszta lap","Más téma › /clear","Ha semmi nem kell a régiből és a munka mentve van, indulhat új beszélgetés."],
   ["Átadás","Új címzett › /handoff","Másik embernek vagy programnak írj önállóan olvasható átadót."],
   ["Alügynök","Önálló próba › Jelentés","Ha egy részfeladat külön elvégezhető, kérhetsz róla rövid jelentést."],
   ["Tömörítés","Kevés hely › /compact","Ha ugyanitt dolgozol tovább és kell az előzmény, őrizd meg a döntéseket rövidebben."]
  ],
  check: ["Egy kollégád veszi át a munkát. Mit adnál neki?","A célt, a kész részt és a következő próbát egy fájlban.","Egy üres beszélgetést.","A kollégának a korábbi információkra is szüksége lesz."],
  ask: "Kérdezd meg, ki folytatja a munkát és mely döntésekre lesz még szüksége. Ezután javasolj következő lépést."
 },
 39: {
  type: "bars", title: "Mikor állj meg magadtól?",
  intro: "Egy hosszú feladat közben a program automatikusan rövidítheti az előzményeket. Nézd meg, mi történik, ha ezt egy kész munkarész végén előkészíted.",
  term: "Automatikus tömörítés", meaning: "A vezérlőprogram helyet szabadít fel egy kivonattal. A számok egy kitalált példát mutatnak. A valódi határ eszközönként eltérhet.",
  states: [
   ["Mérés","Kész a mentés","A mentés működik, de a hibás adat próbája hátravan. Most jól elkülöníthető a két szakasz.","65"],
   ["Várakozás","Félkész ellenőrzés","Ha még egy nagy naplót adsz hozzá, kevés hely marad. A kivonatból kimaradhat a félbehagyott próba.","96"],
   ["Tervezett váltás","Cél és következő próba mentve","Jegyezd fel, hol tartottál, majd ellenőrizd a kivonatot. A rövidítés után innen folytathatod.","24"]
  ],
  check: ["Mit rögzítenél, mielőtt új munkaszakasz indul?","Melyik próba sikerült és melyik maradt hátra.","Csak a foglaltság százalékát.","A százalék nem árulja el, mit kell még elvégezni."],
  ask: "A következő munkaszakasz előtt írd le, mi készült el, mit ellenőriztél és melyik próbát hagytad félbe."
 },
 40: {
  type: "bars", title: "Mit olvasson el induláskor?",
  intro: "Egy csapat tízoldalas adatbázis-útmutatót írt. Vajon egy gomb átnevezéséhez is el kell olvasni? Hasonlíts össze három indulást.",
  term: "Mutató", meaning: "Rövid eligazítás arról, hogy mikor és hol keress további tudnivalókat. Olyan, mint egy tartalomjegyzékben a fejezet címe és oldalszáma.",
  states: [
   ["Minden előre","Teljes útmutató","A példában 80 helyet elfoglal a részletes leírás. A felirat javításánál erre nem lesz szükség.","80"],
   ["Rövid utalás","Sémaváltáskor olvasd el a db.md fájlt.","Most csak tíz hely kell. Az ügynök tudja, milyen esetben érdemes tovább olvasni.","10"],
   ["Adatbázis-munka","Utalás és részletes útmutató","Az új oszlophoz már szükség van a részletekre. Ilyenkor indokolt helyet adni nekik.","90"]
  ],
  check: ["Melyik szabály legyen mindig látható?","Az a rövid feltétel, amely jelzi, mikor kell útmutató.","Az összes ritka eljárás minden részlete.","A rövid jelzés segít megtalálni a részleteket, amikor ténylegesen kellenek."],
  ask: "Oszd két részre a szabályokat. Mi kell minden feladathoz, és mi az, amit csak egy konkrét változáskor olvasnál el?"
 },
 41: {
  type: "files", title: "Útjelző az új mezőhöz",
  intro: "A kurzushoz új ajánlószöveg kerül. Az ügynöknek észre kell vennie, hogy az új szövegnek az adatbázisban is hely kell.",
  term: "Projektútmutató", meaning: "A csapat rövid közös eligazítása. Egy bejegyzése megadhatja a változást és a hozzá tartozó útmutató helyét.",
  states: [
   ["Kérés","courses~+ salesCopy","A salesCopy az ajánlószöveg mezője. Új oszlop készül, így változik a táblázat terve."],
   ["Mutató","AGENTS.md~Sémamódosításkor olvasd el a docs/db.md fájlt.","A szabály a helyzetet és az útvonalat is megadja. Ebből felismerhető, mikor fontos."],
   ["Útmutató","docs/db.md~Terv › Átalakítás › Próba","Az új oszlopot hozzá kell adni, majd ellenőrizni, hogy a korábbi kurzusok továbbra is olvashatók."]
  ],
  check: ["Mi hiányzik a puszta docs/db.md fájlnévből?","Hogy mikor kell megnyitni.","A fejlesztő teljes neve.","A hely és az alkalmazási feltétel együtt teszi használhatóvá az utalást."],
  ask: "Írj egymondatos útmutatást arról, hogy új adatmezőnél melyik dokumentumot kell megnyitni és miért."
 },
 42: {
  type: "files", title: "Hogyan talál rá a skillre?",
  intro: "A könyvtárban előbb a könyv címét olvasod el, és csak azután nyitod ki. Nézd meg ugyanezt egy újrahasználható munkamódszerrel.",
  term: "Skill", meaning: "Előre leírt eljárás egy visszatérő feladathoz. A leírás segít a választásban, a részletes lépések a SKILL.md fájlban lehetnek.",
  states: [
   ["Név","db-change~Adatbázis módosítása","A név azonosítja az eljárást. Még nem derült ki, mikor kell elővenni."],
   ["Leírás","description~Új oszlop vagy mezőátnevezés esetén.","Ebből már felismerhető, mely kéréshez illik. Egy gomb színe nem tartozik ide."],
   ["Megnyitás","db-change/SKILL.md~1. Terv ellenőrzése~2. Adatmódosítás próbája","Az ügynök a feladat alapján választhat, vagy te kérheted név szerint, ha az eszköz támogatja."]
  ],
  check: ["Melyik leírás segít jól választani?","Mezőátnevezéskor ellenőrizd a korábbi adatokat.","Használd, ha hasznos.","A konkrét helyzetből felismerhető a megfelelő alkalom."],
  ask: "Írj rövid leírást a skillhez egy olyan példával, amikor használni kell, és eggyel, amikor felesleges."
 },
 43: {
  type: "diff", title: "Névcsere adatvesztés nélkül",
  intro: "A vásárláskor fizetett összeget új néven szeretnéd tárolni. Figyeld meg, hogy a régi vásárlás összege megmarad-e.",
  term: "Átnevezés", meaning: "Ugyanannak a mezőnek más nevet adsz. Egy új üres oszlop létrehozása egészen más eredményt adhat.",
  states: [
   ["Előtte","  pricePaid: 120~  purchase: A17","Az A17 vásárlás ellenőrző értéke 120. Írd fel, hogy később össze tudd hasonlítani."],
   ["Hibás próba","- pricePaid: 120~+ amountPaid: null","Az új mező üres. A null itt hiányzó értéket jelöl. Az új név önmagában kevés."],
   ["Jó próba","- pricePaid: 120~+ amountPaid: 120","Az A17 sorban megmaradt az összeg. A skill útmutatójába érdemes ezt a próbát is beleírni."],
   ["Napló","  skill: db-change~  check A17: 120","Friss beszélgetésben nézd meg, hogy a változáskor valóban előkerült-e az útmutató és megtörtént-e az ellenőrzés."]
  ],
  check: ["Mit ellenőriznél a mező neve mellett?","Ugyanazon vásárlás korábbi összegét.","Az új név hosszát.","A korábbi érték visszaolvasása bizonyítja, hogy a névcsere ennél a sornál megőrizte az adatot."],
  ask: "A mezőátnevezési eljárásba írj egy előtte és utána végzett próbát ugyanazzal a vásárlással."
 },
 44: {
  type: "path", title: "Ki fogja használni?",
  intro: "Te rövid magyar válaszokat szeretsz, a csapatnak viszont közös adatbázis-szabályra van szüksége. Válaszd szét a két igényt.",
  term: "Hatókör", meaning: "Azt jelöli, kire és melyik munkára vonatkozik egy beállítás. A személyes beállítás követhet téged, a projekté a közös munkához tartozik.",
  states: [
   ["Saját kérés","Magyar válaszok › Saját profil","A válasz nyelvét a saját munkáidban szeretnéd használni. Másnak lehet más igénye."],
   ["Közös lépés","Adatellenőrzés › Közös projekt","Az átnevezési próbát minden munkatársnak el kell végeznie. A projekttel együtt legyen elérhető."],
   ["Új munkatárs","Projekt megnyitása › Közös eljárás","A próba akkor jó, ha egy új kolléga a te személyes mappád nélkül is megtalálja a szabályt."]
  ],
  check: ["Hová kerül a mindenkire érvényes ellenőrzés?","A csapat közös projektjébe.","Csak a saját gépemre.","A többiek a projekt útmutatóját együtt tudják ellenőrizni és frissíteni."],
  ask: "Csoportosítsd a kéréseket aszerint, hogy csak rám vagy a projekt minden résztvevőjére vonatkoznak."
 },
 45: {
  type: "files", title: "Hol rejtőzik a mintakvíz?",
  intro: "Átírtad a kérdés megjelenítését, mégis újra felbukkan a régi feladat. Keresd meg, honnan kerülnek vissza a gyakorlóadatok.",
  term: "Mintaadat", meaning: "Kipróbálásra készült példaadat. A seed nevű programrész ilyen kezdeti tartalmat hozhat létre egy gyakorlóprojektben.",
  states: [
   ["Képernyő","Quiz~Melyik válasz helyes?","A megjelenítésből kiderül, mit lát a diák. A kérdés eredete még nem látszik."],
   ["Útjelző","AGENTS.md~Mintakvízek › scripts/seed.ts","Ez a kapcsolódás egy egyszerű keresésből kimaradhat. Az útjelző segít a második helyet is megtalálni."],
   ["Forrás","scripts/seed.ts~Sample questions","Itt készülnek a kezdeti kérdések. Ellenőrizd, hogy az útvonal ma is létezik, és valóban ez a fájl készíti az adatot."]
  ],
  check: ["Mikor különösen hasznos egy útjelző?","Ha egy másik fájl rejtett kapcsolatban áll a feladattal.","Ha minden egyes mappát újra felsorol.","A valódi érték a könnyen kihagyható kapcsolat megmutatása."],
  ask: "Keresd meg a kvízek megjelenítése mellett a mintaadatok forrását is. Ellenőrizd, hogy az útvonal létezik-e."
 },
 46: {
  type: "diff", title: "Mit lehet elhagyni?",
  intro: "Az útmutató folyamatosan nő. Minden sornál vizsgáld meg, hogy máshol megvan-e, igaz-e még, és változtat-e a döntésen.",
  term: "Metszés", meaning: "A fölösleges útmutatások eltávolítása úgy, hogy az egyedi, nehezen kitalálható szabályok megmaradjanak.",
  states: [
   ["Másolat","- Behúzás két szóközzel~  .prettierrc","A formázó beállítása már rögzíti ezt. Ha a két példány eltérne, melyikből dolgoznál?"],
   ["Elavult","- Nyisd meg az old/ mappát~+ Az új helyet ellenőrizni kell","A hivatkozás már nem működik. Keresd meg az új helyet, mielőtt másik útvonalat írsz be."],
   ["Hatástalan","- Dolgozz nagyon jól!~+ Ellenőrizd a nulla kurzus esetét.","A második mondat egy megfigyelhető próbát ad. Emiatt másképp viselkedhet a program."]
  ],
  check: ["Mi indokolja egy mondat megtartását?","Konkrét döntést változtat meg és még érvényes.","Mindig is ott volt a leírásban.","Az egyedi tudás megőrzése a cél. A rövidség önmagában kevés."],
  ask: "Minden sornál nevezd meg a forrást, és mondd el, milyen döntés változna nélküle. Még ne törölj semmit."
 },
 47: {
  type: "files", title: "Rövidebb, mégis használható?",
  intro: "Egy új kolléga egy hibaüzenetet kap. Nézd meg, mely sorok segítenék ténylegesen a megoldásban, majd válogass a mintában.",
  term: "AGENTS.md", meaning: "A projektben dolgozó ügynökök rövid útmutatója. Akkor jó, ha a helyi szokásokat és a máshonnan nehezen kideríthető lépéseket tartalmazza.",
  states: [
   ["Kiindulás","Indítási parancs~Formázás~401-es hiba megoldása","Az első két információ a projekt beállításaiból is elérhető. A hibánál szükséges helyi lépés könnyen elveszhet."],
   ["Rövidítés","401 › Válassz mintafelhasználót~Hiányzó típusok › typecheck","A 401 itt azt jelzi, hogy hiányzik a belépett felhasználó. Ez a konkrét teendő sok keresést takaríthat meg."],
   ["Ellenőrzés","Új beszélgetés~401 › DevUI › Felhasználó","Egy friss próbában a segítő megtalálta a projekt saját felhasználóválasztóját. Így tesztelheted a rövidítést."]
  ],
  check: ["Hogyan próbálnád ki a rövidebb útmutatót?","Ugyanazzal a mintahibával új beszélgetésben.","Csak megszámolom a sorokat.","A mérce az, megmaradt-e a helyes teendő a korábbi beszélgetés segítsége nélkül."],
  ask: "A rövidített leírás alapján mondd el, mit tennél a mintaprojekt 401-es hibájánál. Mutasd a döntő sort."
 },
 48: {
  type: "files", title: "Emlék vagy közös szabály?",
  intro: "Az ügynök korábban megjegyezte a régi tesztparancsot. A csapat azóta másikat használ. Hasonlítsd össze a két forrást.",
  term: "Automatikus memória", meaning: "Az eszköz által későbbi munkához rögzített feljegyzés. Egy korábbi megfigyelés idővel elavulhat.",
  states: [
   ["Régi emlék","MEMORY.md~Tests: npm run old-test","Ebből az derül ki, mit használt korábban a segítő. Még nem tudjuk, mi működik ma."],
   ["Aktuális projekt","package.json~scripts: test","Az elérhető parancsokat a jelenlegi projektben ellenőrizd. A példában a régi név már hiányzik."],
   ["Közös döntés","Csapatútmutató~Tesztekhez nézd meg a scripts részt.","A változó parancs másolása helyett a közös forrásra mutatunk. A régi személyes feljegyzést külön felül kell vizsgálni."]
  ],
  check: ["Eltér az emlék és a projekt. Hol kezdesz?","A mostani projekt beállításainál.","A régi válasz megismétlésénél.","A karbantartott fájlból kiderül, milyen parancs érhető el ebben a változatban."],
  ask: "Vesd össze a korábbi feljegyzést a jelenlegi projekt beállításaival, és emeld ki az eltéréseket."
 },
 49: {
  type: "path", title: "Egy nagy ötlet kisebb részei",
  intro: "Az oktató bevételt, haladást és kvízeredményt is látni szeretne. Keresd meg, mi az a legkisebb rész, amit már meg lehet mutatni neki.",
  term: "Specifikáció", meaning: "A cél, a határok és az elvárt eredmények közös leírása. Egy ticket ebből egy elvégezhető feladatot emel ki.",
  states: [
   ["Cél","Oktató › Saját kurzusok › Kimutatás","Először azt rögzítsd, kinek milyen döntéshez kell információ. A részfeladatok ugyanazt a célt követik."],
   ["Első rész","Vásárlások › Összeg › Bevétel","Egyetlen mérőszám már ellenőrizhető néhány vásárlással. A többit később is hozzáadhatod."],
   ["Következő rész","Leckék › Megnyitások › Haladás","Ez külön ellenőrizhető. Új beszélgetésbe elég a közös terv, az elkészült rész és a mostani feladat."]
  ],
  check: ["Mi legyen az első rész vége?","Az oktató lát egy ellenőrizhető összeget.","Mindegyik oldalt egyszerre félig elkészítjük.","A kipróbálható eredményről hamarabb kaphatsz visszajelzést."],
  ask: "Bontsd a kimutatást olyan részekre, amelyeket az oktató egyenként is ki tud próbálni."
 },
 50: {
  type: "files", title: "Hová kerül a feladat?",
  intro: "A közös feladatlista több projekthez tartozhat. Kövesd egy próbajegy útját, és ellenőrizd a címzettet. Innen nem kerül semmi az internetre.",
  term: "Issue tracker", meaning: "Feladatnyilvántartó, például a GitHub Issues. Egy jegyben együtt maradhat a kérés, a döntés és a teljesítés állapota.",
  states: [
   ["Azonosítás","Signed in: learner~Cél: nincs kiválasztva","A belépésből csak az derül ki, ki vagy. A célprojektet külön kell kiválasztani."],
   ["Saját másolat","learner/cadence~Issues: enabled","A fork egy saját projektmásolat. A próba itt a saját példányhoz tartozik, így nem zavar másokat."],
   ["Próbajegy","learner/cadence · #1~Ellenőrző feladat~Állapot: nyitott","Olvasd vissza a projekt nevét, a címet és a jegy számát. Csak ezután használj valódi feladatot."]
  ],
  check: ["Miért kevés önmagában az 1-es sorszám?","Másik projektben is lehet 1-es jegy.","Minden sorszám egyedi az egész interneten.","A projekt és a sorszám együtt azonosítja a megfelelő helyet."],
  ask: "Mutasd meg a tervezett célprojektet és a próbajegy szövegét. Ne hozz létre valódi jegyet."
 },
 51: {
  type: "files", title: "Mit jelent a bevétel?",
  intro: "Egy kurzus listaára 120, a diák viszont kedvezménnyel 100 egységet fizetett. Döntsd el, mit kell látnia az oktatónak.",
  term: "Elfogadási feltétel", meaning: "Olyan konkrét elvárás, amelyből el tudod dönteni, jól működik-e a funkció. A /to-spec a tisztázott szabályokat foglalja írásba.",
  states: [
   ["Kiindulás","Listaár: 120~Befizetés: 100","A listaár és a ténylegesen befolyt összeg eltér. A forgalmat a befizetésekből számoljuk."],
   ["Felosztás","Forgalom: 100~Platform: 20~Oktató: 80","A példában a platform húsz százalékot tart meg. Külön nevezd meg a teljes összeget és az oktatói részt."],
   ["Haladás","10 leckéből 6 megnyitva~Haladás: 60%","Ez a mutató a megnyitott leckék arányát méri. Nem mondja meg, hogy a tanuló mennyit értett meg."],
   ["Üres állapot","Új oktató~Még nincs kurzusod.","Az üres nézet külön eset. A tanárnak értenie kell, miért nincsenek még számai."]
  ],
  check: ["Miből számolod ki a forgalmat?","A ténylegesen befizetett 100 egységből.","A 120 egységes listaárból.","A különbség a kedvezmény. A 80 egység már az oktató része."],
  ask: "/to-spec Rögzítsd a forgalom, az oktatói rész és a haladás jelentését. Mindegyikhez adj számokkal ellenőrizhető példát."
 },
 52: {
  type: "path", title: "Mit lehet kipróbálni egy jegy után?",
  intro: "Az egyik feladat csak egy adattáblát készít el. A másik végén az oktató már látja a saját bevételét. Hasonlítsd össze, melyikről tud azonnal véleményt mondani.",
  term: "Függőleges szelet", meaning: "Kis funkció, amely az adatoktól a képernyőig végigér. A vízszintes bontás egyetlen technikai rétegen, például csak az adatbázison dolgozik.",
  states: [
   ["Egy réteg","Adattábla › Nincs kijelzés","Hasznos alapozás lehet, de ebből önmagában az oktató még nem ellenőriz összeget."],
   ["Teljes út","Vásárlás › Összegzés › Kijelzés","A százegységes vásárlástól a megjelenő százig minden kipróbálható. Ez lehet egy önálló feladat."],
   ["Függőség","Oldalváz › Áttekintés és részletek","Mindkét nézethez kell az oldalváz. Ha már elkészült, a két rész külön is haladhat."]
  ],
  check: ["Melyik jegyhez tartozik kézzel elvégezhető próba?","Egy 100-as befizetés után a forgalom 100.","Készíts néhány belső fájlt.","Az első megfogalmazás bemenetet és látható végeredményt is megad."],
  ask: "/to-tickets Minden jegynél nevezd meg, mit próbálhat ki az oktató, és melyik korábbi feladatnak kell elkészülnie hozzá."
 },
 53: {
  type: "term", title: "Egy jegy végig a próbától az átnézésig",
  intro: "Az új oktatónak még nincs kurzusa. A program ilyenkor hibát jelez. Járd végig a javítást egyetlen konkrét esettel.",
  term: "Tesztvezérelt fejlesztés", meaning: "Előbb készítesz egy próbát, amely kimutatja a hibát. Ezután javítasz és újra futtatod ugyanazt a próbát. A rövidítés TDD.",
  states: [
   ["Hiba","/tdd~FAIL · empty instructor~Expected: empty view","A próba kimutatja, hogy az új oktató nem kap érthető üres nézetet. Most már pontos a javítás célja."],
   ["Javítás","/implement~PASS · empty instructor","Az üres eset működik. Nézd meg azt is, hogy egy korábbi oktató adatai megmaradtak-e."],
   ["Átnézés","/code-review~Check instructor switch","A külön átnézés új kérdést vet fel. Ha oktatót váltasz, minden egyes panel frissül?"],
   ["Kézi próba","Sarah → Marcus → New instructor~No courses yet","Válts meglévő oktatóról újra. A korábbi bevételnek minden panelről el kell tűnnie."]
  ],
  check: ["Miért fontos a javítás előtti hibás próba?","Bizonyítja, hogy a próba észleli az eredeti hibát.","Azért, hogy rövidebb legyen a program.","Egy mindig sikeres teszt akár teljesen el is kerülheti a hibás helyzetet."],
  ask: "Először idézd elő az üres nézet hibáját. A javítás után ellenőrizd a régi és az új oktató közötti váltást is."
 },
 54: {
  type: "files", title: "Melyik leírásnak higgyek?",
  intro: "A tavalyi terv heti bontást ígért. Ma az oldalon 30 napos nézet látszik. Nézd meg, melyik forrás melyik kérdésre válaszol.",
  term: "Archívum", meaning: "Lezárt anyagok elkülönített helye. Megmarad, miért indult a munka, és az is látszik, hogy a régi terv már nem feltétlenül érvényes.",
  states: [
   ["Régi terv","spec.md~Heti kimutatást szeretnénk.","Ebből ismered az eredeti célt. Megvalósítás közben születhetett új döntés."],
   ["Mai működés","Képernyő: 30 nap~Teszt: 30 nap","A program és a próba ugyanazt mutatja. Ellenőrizd, hogy a változás jóváhagyott döntés volt-e."],
   ["Lezárt terv","archive/spec.md~Korábbi terv · dátummal~Érvényes szabály: 30 nap","A történeti indok megmarad. A közös útmutatóban az elfogadott jelenlegi működés szerepeljen."]
  ],
  check: ["Hol ellenőrzöd, mit lát a felhasználó ma?","Az aktuális oldalon és a tesztekben.","Csak a legrégebbi tervben.","A régi terv a korábbi szándékról szól. Az eltérést külön tisztázni kell."],
  ask: "Sorold fel a terv és a működő felület eltéréseit. Külön jelezd, melyikhez hiányzik a döntés indoka."
 },
 55: {
  type: "path", title: "Új cél menet közben",
  intro: "Félig elkészült a bevételi oldal, amikor az oktató sürgősebben szeretné látni, melyik leckénél akadnak el a tanulók. Mit tarthatsz meg?",
  term: "Újratervezés", meaning: "A cél változását először a közös leírásban rögzíted. A hátralévő feladatokat abból vezeted le, ami már tényleg működik.",
  states: [
   ["Eddigi állapot","Oldalváz kész › Bevétel kész","Készíts leltárt a működő részekről. Az oldalváz az új célhoz is használható."],
   ["Új döntés","Oktató › Elakadás helye","Tisztázd, mit tudsz mérni. Egy meg nem nyitott lecke jelzés lehet, az okot önmagában nem árulja el."],
   ["Új feladat","Megnyitások › Leckénkénti összesítés","A feleslegessé vált tervet tedd félre. Az új jegyhez adj próbát néhány diákkal."]
  ],
  check: ["Mit módosítanál először?","A közösen elfogadott célt.","Találomra az egyik régi feladatot.","Az új célból lehet eldönteni, melyik régi feladat használható még."],
  ask: "Vesd össze az új igényt a kész részekkel. Jelöld meg, mi marad, mi szorul átírásra és mi várhat."
 },
 56: {
  type: "term", title: "Mikor állhat meg az ügynök?",
  intro: "Egy hosszú feladatnál már indulás előtt érdemes meghatározni a célt és azt, miből derül ki, hogy elkészült.",
  term: "/goal", meaning: "A leckében bemutatott parancs egy elérendő célt ad az ügynöknek. Nagy munkánál a köztes ellenőrzéseket neked kell megtervezned.",
  states: [
   ["Túl tág cél","/goal Improve analytics","A javítsd a statisztikát kérésből nem derül ki, mikor lehet megállni."],
   ["Mérhető cél","/goal Show an empty view for new instructors","Már tudod, melyik felhasználót válaszd és mit várj. A meglévő oktató nézetét is ellenőrizd."],
   ["Több szakasz","#6 Page shell · done~#7 Overview · review~#8 Details · waiting","Nagyobb célhoz külön jegyeket készíthetsz. Így egy hosszú beszélgetés helyett szakaszonként is megállhatsz."]
  ],
  check: ["Mi jelzi, hogy a konkrét cél teljesült?","Az új oktató üres nézetet kap és a régi adatai helyesek.","Eltelt tíz perc.","Az időből nem tudod meg, mit lát a felhasználó."],
  ask: "Javasolj egy megfigyelhető befejezési feltételt és egy megállási pontot, ahol visszakérdezel."
 },
 57: {
  type: "files", title: "Ki vegye észre a hibát?",
  intro: "Másfajta ellenőrzés kell egy elírt névhez és egy nehezen érthető oldalhoz. Párosítsd a hibát azzal, aki észre tudja venni.",
  term: "Kódolási szabvány", meaning: "A csapat megállapodása arról, hogyan írja a programot. Az egységes szabályokat sokszor automatikusan is ellenőrizni lehet.",
  states: [
   ["Automata","typecheck~Ismeretlen név: amountPad","A gép minden futáskor ellenőrizheti, létezik-e a név. A példában az amountPaid helyett egy betű kimaradt."],
   ["Átnézés","CODING_STANDARDS.md~A számítás a közös szolgáltatásba kerüljön.","Az átnéző összeveti a megoldást a csapat szabályával. Külön kérdés, teljesül-e a felhasználó igénye is."],
   ["Emberi próba","Oktatói nézet~Forgalom vagy saját rész?","Az oktató tudja megmondani, elég egyértelmű-e a két összeg neve. Próbáljon segítség nélkül eligazodni."]
  ],
  check: ["Mi működik a visszatérő, pontosan felismerhető hibáknál?","Ismételhető automatikus ellenőrzés.","Egy általános kérés, hogy legyél ügyesebb.","A pontos szabály minden futáskor ugyanazt a hibát keresi."],
  ask: "Válaszd szét a géppel ellenőrizhető szabályokat, az átnézést igénylő döntéseket és az emberi próbákat."
 },
 58: {
  type: "path", title: "Mi futhat egyszerre?",
  intro: "Két ember csak akkor tud egymástól függetlenül dolgozni, ha a közös alap már elkészült. Próbáld ki az öt feladat sorrendjét.",
  term: "Függőségi ábra", meaning: "Megmutatja, melyik feladatnak kell elkészülnie egy másik indulása előtt. A /implement-spec ezt a sorrendet használja a munkák szervezéséhez.",
  states: [
   ["Közös alap","#5 Alapozás › #6 Oldalváz","Először az adatok, utána a megjelenítés közös kerete készül el."],
   ["Elágazás","#6 Oldalváz › #7 és #8","Az áttekintés és a részletek ugyanarra a kész oldalvázra épülnek. Külön is elkészíthetők."],
   ["Folytatás","#8 Részletek › #9 Kvíz és országok","A kiegészítő adatok a részletes oldalon jelennek meg. A hetes feladat befejezése ehhez még nem elég."],
   ["Egyesítés","Két kész ág › Közös próba","A két ágon külön működő változásokat együtt is próbáld ki ugyanazzal az oktatóval."]
  ],
  check: ["Mikor indulhat a 9-es jegy?","Amikor a 8-as részletező nézet elkészült.","Amint a 7-es áttekintés elkészült.","A 9-es a 8-as nézetét egészíti ki. A két ágat az utolsó közös próbán kapcsolod össze."],
  ask: "Írd fel minden feladat előfeltételeit. Mutasd meg, melyik kettő indulhat egyszerre és mit tesztelnél az egyesítés után."
 },
 59: {
  type: "chat", title: "Hogyan kérj használható tanácsot?",
  intro: "Éppen lezártál egy tervet, amikor új hibát jeleznek. Más következő lépés kell, ha pontosan megismételhető a hiba, és más, ha csak annyit tudsz, hogy néha jelentkezik.",
  term: "/ask-matt", meaning: "A kurzusban szereplő segédeljárás munkamódszert javasol a leírt helyzet alapján. A kapott javaslatot a saját projektedben ellenőrizd.",
  states: [
   ["Kevés adat","Valami rossz a kimutatásban.~Melyik nézetben, milyen lépések után?","Először szerezz pontos példát. A lezárt tervből nem biztos, hogy kiderül a hiba oka."],
   ["Ismételhető","Minden oktatóváltásnál a régi összeg látszik.~Rögzíts egy hibát kimutató próbát.","Van konkrét kiindulópont. A javítás végén ugyanazzal a váltással ellenőrizhetsz."],
   ["Bizonytalan","Néha eltűnik egy összeg.~Hasonlíts össze egy jó és egy hibás esetet.","A diagnózis célja a különbség megtalálása. Egyelőre ne találj ki okot."]
  ],
  check: ["Mi az első hasznos adat egy bizonytalan hibánál?","Milyen lépések után és milyen eredmény látszott.","Hány korábbi beszélgetést folytattam.","A megfigyelés alapján újra előidézheted a hibát, vagy szűkítheted a keresést."],
  ask: "/ask-matt Lezártam a tervet. Oktatóváltáskor néha a régi összeg látszik. Milyen adatot gyűjtsek a javítás előtt?"
 },
 60: {
  type: "path", title: "Saját ötlettel is menne?",
  intro: "Szeretnéd egy gombbal folytatni a tegnap félbehagyott leckét. Járd végig az öt lépést ezen az új példán.",
  term: "Munkafolyamat", meaning: "Egymásra épülő döntések sora. Minden lépés végén van valami, amit megmutathatsz vagy kipróbálhatsz.",
  states: [
   ["Kérdés","Folytatás › Melyik leckénél?","Tisztázd, hogy az utoljára megnyitott vagy az első befejezetlen leckét keresed."],
   ["Leírás","Cél › Utoljára megnyitott lecke","Ha a harmadik lecke volt az utolsó, újranyitáskor oda vigyen a gomb."],
   ["Bontás","Megjegyzés › Visszatérés","Az első feladat rögzíti a helyet. A második megnyitja, és kezeli az első látogatást is."],
   ["Építés","Minta › 3. lecke","Egy kis működő változaton próbáld ki az újranyitást ugyanabban a böngészőben."],
   ["Átnézés","Régi látogató › Új látogató","Ellenőrizd, mi történik akkor, ha még soha nem nyitottál meg leckét."]
  ],
  check: ["Mit kell eldönteni az első kódsor előtt?","Pontosan mit jelent a folytatás.","Csak a gomb betűméretét.","Az utoljára látott és az első befejezetlen lecke eltérhet. A cél határozza meg a próbát."],
  ask: "Az ötletem egy Folytatás gomb. Tegyél fel egy pontosító kérdést, majd várj a válaszomra."
 },
 61: {
  type: "files", title: "Önálló próba két diákkal",
  intro: "Olivia megjelöl egy leckét és személyes jegyzetet ír hozzá. Tervezd meg, mit kell látnia neki és egy másik diáknak. Csak kitalált adatokat használj.",
  term: "Könyvjelző", meaning: "Egy elmentett hivatkozás, amellyel visszatalálsz egy leckéhez. A privát jegyzetnek csak a hozzá tartozó felhasználónál szabad megjelennie.",
  states: [
   ["Olivia","Lecke: 6~Könyvjelző: igen~Jegyzet: Nézd át az oszlopokat.","Írd le, mi maradjon meg az oldal újbóli megnyitása után. A próba célja az elmentett jegyzet visszaolvasása."],
   ["Másik diák","Lecke: 6~Könyvjelző: nincs~Saját jegyzet: üres","A másik diák ugyanazt a leckét látja, Olivia jegyzetét viszont nem. Ezt külön próbáld ki."],
   ["Visszatérés","Olivia · 6. lecke~Nézd át az oszlopokat.","Olivia saját jegyzete megmaradt. Ezzel egyszerre ellenőrizted a mentést és a két felhasználó elkülönítését."]
  ],
  check: ["Miért kell két külön diákkal kipróbálni?","Így ellenőrizhető, hogy a jegyzet valóban személyes.","Egyetlen diákkal nem lehet jegyzetet írni.","A sikeres mentés csak az egyik feltétel. A másik ember nézetét is ellenőrizned kell."],
  ask: "Segíts megtervezni a privát könyvjelzőket. Kérdezz rá a láthatóságra és az eltávolításra. A megoldást még ne írd meg."
 }
}
