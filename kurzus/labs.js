'use strict'
// A saját ellenőrző kérdések csak az eredetileg kvíz nélküli leckékhez tartoznak.
const prompts={
1:['Miért térünk vissza ugyanahhoz a Cadence projekthez?','A felderítés során szerzett ismeretet később fejlesztésre és átnézésre is használjuk.','A modell minden új munkamenetben emlékszik a korábbi fájlokra.','A gyakorlóprojektben minden feladathoz ugyanazt a specet használjuk.','A közös kódbázisban látod, hogyan hatnak a korábbi döntések az új funkciókra.'],
2:['Többször szeretnéd végigpróbálni ugyanazt a feladatot. Mit hasonlítasz össze az előfizetéseknél?','A várható körök költségét és a keret megújulását.','Kizárólag a leghosszabb befogadható bemenetet.','Az első kérés díját a javítások nélkül.','A felderítés és az ismételt tesztelés is fogyasztja a keretet.'],
3:['A Cadence betölt, de Emma Wilson kurzusai hiányoznak. Mit ellenőrzöl először a friss demóban?','A megfelelő felhasználót és a mintaadatok betöltését.','A Claude Code modellbeállítását.','A fejlesztői szerver által használt port számát.','Az alkalmazás indulása és az adatbázis feltöltése két külön lépés.'],
4:['A Claude Code elindult. Mi igazolja a bemutatóban, hogy a modell is elérhető?','Válasz érkezik a hello üzenetre.','Megjelenik az effort beállítása.','A terminál kiírja a verziószámot.','A válasz az egész kérés útját ellenőrzi.'],
5:['A package.json leírása „An awesome course platform”. Mi várható a példában, ha visszalépsz a main állapotra?','Ismét „An awesome horse platform”.','A leírás marad, csak a mintaadatok változnak.','Mindkét szöveg szerepelni fog.','A try-the-cli állapot javította a horse elírást.'],
6:['A notes már szerepel a sémában és elkészült az új migráció. Mi hiányzik, ha a data.db még a régi?','A függőben lévő migráció alkalmazása.','Ugyanannak a migrációnak az újragenerálása.','A TypeScript újrafordítása.','A fájl előállítása és az adatbázis frissítése külön művelet.'],
7:['A mintaprofil mentése elkészült. Hogyan derül ki, hogy a RESTORE.md is elég pontos?','Friss munkamenetből kipróbáljuk a visszaállítást egy külön másolaton.','Megszámoljuk a fájlokat a mentésben.','Ugyanazt az ügynököt kérjük meg, hogy emlékezetből sorolja fel a lépéseket.','A próbához az eredeti beszélgetéstől független útmutató kell.'],
8:['Mi foglalhat el ezernél is több sort a Hello! kérés naplójában?','Az eszközök paramétereit leíró sémák.','A válaszban elkészített projektdokumentáció.','A felhasználó egyetlen üzenetének előzményei egy üres beszélgetésben.','Nézd meg a tools blokk méretét a messages mellett.'],
9:['A kész Cadence funkciódat a nyílt közösségnek is megmutatnád. Hova illik?','#showcase','#skills','#evalite','A bemutatókat a showcase csatornára szánták.'],
21:['Mikor érdemes végigvenned ezt a választható fejezetet?','Ha bizonytalan vagy a Claude Code munkameneteinek és engedélyeinek kezelésében.','Csak akkor, ha új modellt tanítasz.','Csak akkor, ha nem használsz terminált a projektben.','A fejezet a kezelőfelületet és a munkameneteket mutatja be.'],
24:['Eltűnt a test:watch parancs. Mit néznél meg a szerkesztőben az elfogadás előtt?','A diffben a normál tesztparancs megmaradt-e, és érvényes maradt-e a JSON.','Azt, hogy a terminálablak még fókuszban van-e.','Azt, hogy a tesztfájlok módosítási dátuma is változott-e.','A kérés csak a figyelő parancsot érintette.'],
29:['A Hello! után 68,3 ezer helyett 47 ezer tokent látsz. Hogyan különíted el a változás okát?','Egy kapcsolót változtatok, újraindítok, majd ugyanazzal a köszönéssel összevetem a naplókat.','Ugyanabban a beszélgetésben tovább kérdezek a kikapcsolt eszközökről.','Minden kapcsolót átállítok, és csak a válasz hosszát mérem.','A kezdőterheléshez azonos próba és tiszta munkamenet kell.'],
30:['Az állapotsor 186,2k (17,3%) értéket mutat a példában. Mit jelöl a százalék?','A kontextusablak felhasznált részét.','A heti előfizetési keret maradékát.','Az utolsó válasz gyorsítótárazott hányadát.','A kijelzés a munkamenet kontextusát követi.'],
31:['Milyen felderítési eredményből tudsz gyorsan utánanézni a Cadence működésének?','A technológiák és cél rövid leírásából, a bizonyító fájlok útvonalával.','Az összes forrásfájl egyetlen közös másolatából.','A csomagnevek alapján megbecsült üzleti szabályokból.','A fő ügynök ezután csak a szükséges fájlokat nyitja meg.'],
32:['Ismered a TypeScriptet, de nem világos, hol fut az adatlekérés. Hogyan indítanád a /teach leckét?','Elmondom a szintemet, és egy Cadence útvonalon követem az adatot a komponensig.','Minden témát haladó szintűnek jelölök, hogy rövidebb legyen a terv.','Az első magyarázat előtt átíratom az adatlekérést.','A tanulási tervet az előismeret és a konkrét bizonytalanság alakítja.'],
33:['Mind a 295 teszt zöld, a kurzuslista HTML-jében látszik az átlag. Mi nincs még igazolva?','A böngészőben kattintható a csillag és megmarad az új érték.','A szolgáltatástesztek lefutottak.','Az átlag bekerül a szerver által küldött oldalba.','A böngészőbe a MAX_RATING importján át bekerült a better-sqlite3. A közös konstansok külön modulba kerültek.'],
35:['Lapos listát kérsz, de az oktató a megválaszolatlan kérdéseket akarja látni. Mi a hiányzó döntés?','Honnan tudjuk, hogy egy adott diákkérdésre érkezett oktatói válasz?','Milyen sorrendben jelenjenek meg a régi bejegyzések?','A szöveg vagy az időbélyeg kerüljön felülre?','Az egyszintű válasz összeköti a kérdést a rá adott felelettel.'],
41:['A salesCopy kötelező lesz. Melyik AGENTS.md sor segít akkor is, ha legközelebb másik oszlop változik?','Adatbázis-változáskor kövesd a docs/database-migrations.md lépéseit.','A salesCopy szerkesztése előtt nyisd meg a migrációs leírást.','További tudnivalók a docs mappában.','A mutatóban a kiváltó helyzet és a pontos hely is fontos.'],
43:['A generátor rákérdez a pricePaid és amountPaid kapcsolatára. Melyik döntés őrzi meg az értékeket?','A régi oszlop átnevezése.','A régi törlése és egy üres oszlop létrehozása.','Csak az új oszlop hozzáadása alapértelmezett nullával.','Az interaktív kérdésnél a rename column választás fejezi ki a szándékot.'],
47:['Egyetlen sort tarthatsz meg a projektútmutatóból. Melyik ad nehezen kitalálható információt?','Ha hiányoznak a +types fájlok, a typecheck parancs generálja őket.','A dev parancs megtalálható a package.json fájlban.','Az app/components mappában komponensek vannak.','A konkrét tünethez rendelt helyi javítás felgyorsítja a hibakeresést.'],
50:['A próbajegy létrejött. Miből derül ki, hogy a következő spec is jó helyre kerülne?','A visszakapott címen ellenőrzöm a tulajdonost és a projektet is.','A jegy sorszáma egyes.','A feladat neve tartalmazza a dummy szót.','A sikeres válasz még nem azonosítja önmagában a célprojektet.'],
51:['A kurzus ára megváltozott. Miből számolható ki a korábbi bruttó forgalom?','A kiválasztott oktató kurzusaihoz tartozó ténylegesen fizetett összegekből.','A mai listaár és a beiratkozások szorzatából.','A teljesített leckék arányával súlyozott listaárból.','A vásárlás az akkori összeget őrzi. A platformrészt külön számoljuk.'],
52:['Miért lett a tíz, majd három javasolt ticketből végül öt?','A nagyobb szeletek túl sok kontextust igényeltek, az öt rész külön ellenőrizhető.','A felületnek pontosan öt adatbázistáblája volt.','Az öt jegy mindegyike azonnal indítható volt.','A határt a függőség, a látható eredmény és a várható munkamenet mérete együtt adta.'],
53:['A statisztikák működnek Sarah fiókjával. Melyik próba tár fel ettől eltérő hibát?','Átváltok egy kurzus nélküli oktatóra, majd vissza.','Újra betöltöm Sarah oldalát változatlan adatokkal.','Ugyanarra a kurzusra újra lefuttatom a bevételtesztet.','Az üres nézet és a szerepváltás könnyen kimarad az automatikus próbákból.'],
58:['A #6 elkészült. Mi indulhat együtt a bemutatott gráf szerint?','A #7 áttekintés és a #8 kurzusrészletek.','A #8 kurzusrészletek és a #9 kvízek.','A #7 áttekintés és a #9 kvízek, a #8 előtt.','A #9 a #8 részletnézetét bővíti.'],
60:['Egy új projektben melyik eredményt keresed a kifaggatás végén?','Megállapodást a problémáról, a határokról és a siker feltételeiről.','A lehető legtöbb megnyitott ticketet.','Egy már elkészült, még egyeztetetlen implementációt.','A következő döntésekhez közös cél kell.'],
61:['Melyik kérésnél kell a Cadence jelenlegi vásárlási szimulációján kívüli szolgáltatás?','Valódi Stripe fizetés visszaigazolással.','Privát könyvjelző a lecke mellett.','Jelvény hibátlan kvízért.','A valódi fizetéshez külső fiók és visszaigazolási folyamat kell.']
}
const dialogues={
 29:['Mi kerül már az első kérésbe?',['Mutasd a kiinduló mérést.','A Hello! után 68,3 ezer token van az ablakban. A naplóban olyan csatlakozók is vannak, amelyeket itt nem használunk.'],['Mi változik a csatlakozók nélkül?','Friss munkamenetben 47 ezer token. Ha a workflow-kat is kikapcsolom, már csak 39 ezer. Melyik funkcióra lesz még szükséged?']],
 31:['Milyen projekt a Cadence?',['Miből tudod, hogy oktatási platform?','A README leírja a célt. Az app/db/schema.ts táblái között ott vannak a kurzusok és a leckék is.'],['Mi támasztja alá a technológiákat?','A package.json React Routert és Drizzle-t sorol fel. Az adatbázis moduljában SQLite-kapcsolatot találok.']],
 32:['/teach · Hol találkozik a kliens és a szerver?',['TypeScriptet már olvastam. Mi a loader feladata?','Kövesd a kurzusazonosítót az útvonalból a szolgáltatásig. A loader szerveroldalon kéri le az adatot. A komponens már a visszakapott adatokból rajzol.'],['Mi történik, ha a komponens importálja az adatbázist?','A böngésző olyan modult kaphat, amely csak szerveren fut. A következő feladatban nézd meg a csillagokra kattintást is.']],
 33:['Build a star rating feature · Hogyan ellenőriznéd az eredményt?',['Mutasd a tesztösszegzést.','Mind a 295 teszt átment. A kurzuslista HTML-jében megtaláltam a Rated szöveget. Próbáld ki a bejelentkezett diák nézetét is.'],['A csillagok megjelennek, de nem reagálnak.','A star-rating.tsx a MAX_RATING értéket a szerveroldali szolgáltatásból kapja. Ezen keresztül a better-sqlite3 is bekerült a klienscsomagba. Helyezzük a határértékeket az app/lib/ratings.ts fájlba, majd kattintsunk újra.']],
 35:['/grill-me · Mire szolgálnak a leckéhez írt hozzászólások?',['A diáknak legyen kitől kérdeznie.','Ha még nincs bejegyzés, milyen szöveggel bátorítanád az első kérdezőt? A kurzus oktatója kapjon jelvényt?'],['Elég egy lapos lista és egy oktatói várólista.','Hogyan különböztessem meg a látott és a megválaszolt kérdést? Egyszintű válaszokkal meg tudom mutatni, melyik diáknak felelt az oktató.'],['Legyen egyszintű válasz. Kezdjünk hozzá.','A kérdések a leckéhez tartoznak. Az oktató a várólistából válaszolhat, a diák bejegyzésénél csak a megengedett formázást jelenítjük meg. Ezt a döntést még ugyanebben a munkamenetben használom.']],
 51:['/grill-me · Mit jelent az oktató bevétele?',['Milyen adatunk van?','A vásárlás összegét és a kurzus oktatóját látom. A kifizetéseket és visszatérítéseket nem követjük. Mekkora részt tart meg a platform?'],['Legyen 20%. Hogyan mérjük a haladást?','A látott leckék arányát diákonként számolom, majd átlagolom. A rövid gyakorlóleckék is egyet érnek. Mit mutassunk egy új oktatónak?'],['Mutassunk külön üres állapotot.','A specbe bekerül az üres nézet, a 30 és 90 napos szűrő, a teljes időszak, valamint az oktatóválasztó az adminnak.']],
 52:['/to-tickets · Hány részben készüljön el a vezérlőpult?',['Tíz ticket túl sok. Legyen három.','Az alapozás elfér, de a másik kettő a tesztek javításával együtt túlnőhet egy friss ablakon.'],['Mi férne ötbe?','Alapozás, oldalváz bevétellel, áttekintő panelek, kurzusrészletek, végül kvízek és földrajzi bontás. A középső két panelcsoport ugyanarra az oldalvázra épül.']],
 58:['/implement-spec #4 · Mi legyen a következő lépés?',['Már kész az alapozás és a bevétel.','A #7 és #8 megvalósítói külön kontextust kapnak. A #9 a kurzusválasztóra vár.'],['Mit ellenőrzöl az összeillesztés után?','Az országos bontásnál a pppEnabled kapcsolót, a fülek betöltési állapotát és az egész módosítás egységességét is át kell nézni.']]
}
const sequences={
1:['Építsd fel az öt lépést.',['Kifaggatás','Specifikáció','Bontás ticketekre','Megvalósítás','Átnézés']],
5:['Kövesd a package.json leírását a gyakorlatban.',['main · horse','Váltás a try-the-cli állapotra','Ellenőrzés · course','Vissza a main állapotra · horse']],
12:['Kövesd a Write hívást a napló két kérésében.',['A modell megkapja a feladatot','A modell Write hívást kér','A harness végrehajtja a fájlírást','A következő kérés tartalmazza az eredményt','Megérkezik a végső válasz']],
29:['Ismételd meg a kapcsolók mérését a példa sorrendjében.',['Kiindulás · 68,3k','Csatlakozók nélkül · 47k','Workflow-k nélkül · 39k','Beépített skillek nélkül · 37,1k']],
31:['Felderítés alügynökkel a naplóban.',['A fő ügynök megkapja a projekt céljára és technológiáira vonatkozó kérdést','Az alügynök átolvassa a projekt fájljait','Visszaküldi a tömör összegzést az útvonalakkal','A fő ügynök a kapott útvonalakon célzottan ellenőriz']],
32:['A /teach első munkamenete.',['Külön munkaterület a tanuláshoz','A teach skill telepítése ebbe a mappába','A projekt és az előismeretek megadása a /teach kérésben','A személyre szabott terv kipróbálása a repó egyik útvonalán']],
41:['A migrációs mutató próbája.',['A hosszú leírás áthelyezése a docs mappába','A kiváltó feltétel és a hivatkozás rögzítése az AGENTS.md-ben','Friss munkamenetben a salesCopy kötelezővé tétele','A generált migráció és a seed ellenőrzése']],
43:['A migrációs skill próbája.',['A dokumentumból projektbeli SKILL.md készül','Új beszélgetésben megjelenik a skill leírása','A pricePaid átnevezésével teszteljük a meghívást','A generátorban megerősítjük az átnevezést']],
47:['Hogyan rövidült a Cadence útmutatója a bemutatóban?',['A generált fájl összevetése a package.json parancsaival','A README-ben már leírt áttekintés elhagyása','A kódban megtalálható architektúra-kommentek kiszűrése','Végső ellenőrzés · adatút és a tipikus hibák táblázata']],
52:['Kövesd a feladatbontás változását.',['Első javaslat · tíz ticket','Három nagy szelet kérése','Az ügynök jelzi, hogy két szelet mérete kockázatos','Öt ellenőrizhető rész és a blokkolók rögzítése']]
}
const project=[
 ['Könyvjelzők és jegyzetek · Mit kell tisztázni az első változathoz?','A lecke egészét jelöljük-e meg, és ki láthatja a szöveget?','Milyen sorrendben jelenjenek meg a nyilvános profilok?','Minden videóhoz külön táblát nyissunk-e?','A mostani megoldás egy privát szöveget kapcsol egy diák és egy lecke párosához.'],
 ['Melyik az első önállóan kipróbálható rész?','Emma megjelöl egy leckét, majd saját listáján visszanyitja.','Minden jövőbeli könyvjelzőtípushoz elkészülnek a táblák.','Minden leckén látszik egy mentés gomb állandó mintaadattal.','A mentéstől a visszaolvasásig vezető út önmagában ellenőrizhető.'],
 ['Melyik próba mutatná ki, hogy a jegyzet lekérdezése csak a leckeazonosítót vizsgálja?','Két diákhoz ugyanazon a leckén eltérő szöveget mentek, majd fiókot váltok.','Egy diákhoz két különböző leckét mentek.','Kétszer megnyitom ugyanazt a leckét Emmaként.','Azonos lecke mellett csak a felhasználó változik.']
]
// [cím, feladat, választható függvények, [próba, argumentumok, elvárt eredmény][]]
const purchases=[{instructor:'Sarah',amountPaid:100},{instructor:'Marcus',amountPaid:90},{instructor:'Sarah',amountPaid:50}]
const marks=[{user:'Emma',lesson:1,note:'loader'},{user:'Alex',lesson:1,note:'React'},{user:'Emma',lesson:2,note:'SQL'}]
const labs={
6:['A notes mező','A courses tábla egy sorát kapod. Az új notes mező kezdetben null, a meglévő mezőket őrizd meg. Ez a migráció hatását szemlélteti.',[
 course=>({notes:null}),
 course=>({...course,notes:null}),
 course=>({...course,notes:''})
],[['Megmaradó cím',[{id:1,title:'TypeScript'}],{id:1,title:'TypeScript',notes:null}],['Megmaradó leírás',[{id:2,salesCopy:'Node.js'}],{id:2,salesCopy:'Node.js',notes:null}]]],
33:['Egy diák, egy értékelés','A fenti mintában két korábbi értékelés van. A kódban egyetlen kurzus értékeléseit tanulónként tároljuk. Az ismételt szavazat felülírja a régit. A határon kívüli és tört értékeket hagyd figyelmen kívül.',[
 (ratings,user,n)=>({...ratings,[user]:n}),
 (ratings,user,n)=>ratings[user]||n<1||n>5?ratings:{...ratings,[user]:n},
 (ratings,user,n)=>Number.isInteger(n)&&n>=1&&n<=5?{...ratings,[user]:n}:ratings
],[['Első szavazat',[{},'Emma',1],{Emma:1}],['Módosítás',[{Emma:3,Alex:2},'Emma',5],{Emma:5,Alex:2}],['Tört csillag',[{},'Emma',2.5],{}],['Hatodik csillag',[{Emma:3},'Emma',6],{Emma:3}]]],
35:['Az oktatói várólista','A rendszer a diákkérdéseket és válaszaikat adja át. A kérdés addig marad a listában, amíg az oktató nem válaszolt. A megtekintés és egy diáktárs válasza még kevés.',[
 threads=>threads.filter(t=>!t.seen).map(t=>t.id),
 threads=>threads.filter(t=>!t.replies.includes('instructor')).map(t=>t.id),
 threads=>threads.filter(t=>t.replies.length===0).map(t=>t.id)
],[['Már látta',[[{id:1,seen:true,replies:[]}]], [1]],['Diáktárs válasza',[[{id:2,seen:true,replies:['student']}]], [2]],['Oktatói válasz',[[{id:3,seen:true,replies:['student','instructor']}]],[]]]],
41:['Kötelező salesCopy','Melyik ellenőrzés felel meg a NOT NULL feltételnek? A minta minden sorában van mező, az értéke szöveg vagy null. Az üres szöveg is szöveg.',[
 courses=>courses.every(c=>c.salesCopy),
 courses=>courses.some(c=>c.salesCopy!==null),
 courses=>courses.every(c=>c.salesCopy!==null)
],[['Két kurzus',[[{salesCopy:'TS'},{salesCopy:'Node'}]],true],['Hiányzó érték',[[{salesCopy:'TS'},{salesCopy:null}]],false],['Üres szöveg',[[{salesCopy:''}]],true]]],
43:['pricePaid → amountPaid','Ellenőrizd a migráció hatását egy vásárlás adatain. A régi kulcs tűnjön el, a többi érték maradjon meg.',[
 row=>({...row,amountPaid:row.pricePaid}),
 ({pricePaid,...row})=>({...row,amountPaid:pricePaid}),
 ({pricePaid,...row})=>({...row,amountPaid:pricePaid||null})
],[['Fizetett kurzus',[{id:3,pricePaid:90}],{id:3,amountPaid:90}],['Ingyenes hozzáférés',[{id:1,pricePaid:0}],{id:1,amountPaid:0}]]],
53:['Az oktatói nézet ellenőrzése','A kurzusnál a diákok látott leckéinek számát kapod meg. Számold ki az átlagos százalékos haladást, egészre kerekítve. Ha nincs diák, null jelzi az üres állapotot.',[
 (seen,total)=>seen.length?Math.round(100*seen.reduce((a,b)=>a+b,0)/seen.length/total):null,
 (seen,total)=>seen.length?Math.round(100*seen.filter(n=>n===total).length/seen.length):null,
 (seen,total)=>Math.round(100*seen.reduce((a,b)=>a+b,0)/(seen.length||1)/total)
],[['Félúton',[[2,4],4],75],['Még nem kezdték el',[[0,0],4],0],['Nincs beiratkozott',[[],4],null]]],
58:['Melyik ticket indulhat?','A kész jegyek sorszámait kapod meg. A #5 alapozás, a #6 oldalváz, a #7 és #8 két külön nézet, a #9 a részleteket bővíti. Egy jegy csak egyszer induljon.',[
 done=>[5,6,7,8,9].filter(n=>!done.includes(n)&&(n===5||done.includes(n-1))),
 done=>[5,6,7,8,9].filter(n=>!done.includes(n)&&(n===5||done.includes(({6:5,7:6,8:6,9:8})[n]))),
 done=>[5,6,7,8,9].filter(n=>!done.includes(n)&&(n===5||done.includes(n===6?5:6)))
],[['Tiszta indulás',[[]],[5]],['Oldalváz kész',[[5,6]],[7,8]],['Kész a kurzusválasztó',[[5,6,8]],[7,9]],['Lezárt spec',[[5,6,7,8,9]],[]]]],
61:['Záróprojekt · Könyvjelzők és jegyzetek','A tíz kérésből a másodikat próbáljuk ki. A saját könyvjelzők listájáról megnyitott leckéhez csak a bejelentkezett diák jegyzete jelenhet meg. Hiányzó jegyzetnél null a válasz. Válassz megoldást, ellenőrizd a próbákat, majd válaszolj a három projektkérdésre.',[
 (rows,user,lesson)=>rows.find(r=>r.lesson===lesson)?.note??null,
 (rows,user,lesson)=>rows.find(r=>r.user===user)?.note??null,
 (rows,user,lesson)=>rows.find(r=>r.user===user&&r.lesson===lesson)?.note??null
],[['Emma második leckéje',[marks,'Emma',2],'SQL'],['Azonos lecke, másik diák',[marks,'Alex',1],'React'],['Nincs saját jegyzet',[marks,'Alex',2],null]]]
}
function runLab(id,choice){
 const [,,functions,tests]=labs[id]
 return tests.map(([name,params,expected])=>{
  const result=functions[choice](...structuredClone(params))
  const show=x=>JSON.stringify(x)
  return [name,show(result),show(expected),show(result)===show(expected)]
 })
}
