// Név, magyar jelentés, példa vagy magyarázat, további szövegalakok.
const lessonTerms=[
 ['Feature Envy','Túlzott függés egy másik objektum adataitól','Egy metódus több adatot olvas egy másik objektumból, mint a sajátjából. Érdemes megnézni, egyszerűbb lenne-e az adatok mellett elhelyezni a műveletet.'],
 ['lint','Automatikus kódelemzés','A linter nevű program futtatás nélkül keresi a forráskódban a beállított szabályok megsértését.'],
 ['main','Fő fejlesztési ág','A kurzus kódtárában a main a közös kiindulópont. A gyakorlatokhoz külön ágat is létrehozhatsz.'],
 ['branch','Fejlesztési ág','A projekt önálló fejlesztési vonala. Az ágon elkészítheted és ellenőrizheted a változtatásaidat, mielőtt bekerülnek a közös kódba.'],
 ['OS','Operációs rendszer','Az operating system rövidítése. A számítógépen többek között a fájlokat és a futó programokat kezeli.'],
 ['temp','Ideiglenes mappa','Rövid ideig szükséges fájlok tárolóhelye. A később is szükséges döntéseket érdemes tartós helyre menteni.'],
 ['UTC','Egyezményes koordinált világidő','Közös időalap a különböző időzónákhoz. A naplóban látható időpont ezért eltérhet a gépeden kijelzett helyi időtől.'],
 ['System tools','A rendszer beépített eszközei','Az agentnek elérhető műveletek leírásai. Akkor is helyet foglalhatnak a kérésben, ha éppen nincs rájuk szükség.'],
 ['PCI DSS','A fizetési kártyák adatbiztonsági szabványa','A leckében azt szemlélteti, miért zavaró, ha egy fizetési feladathoz tartozó szabály minden más beszélgetésbe is bekerül.'],
 ['IP','Hálózati címzés','Az IP-cím egy hálózati végpont címe. Több felhasználó is osztozhat ugyanazon a nyilvános címen.'],
 ['PDF','Rögzített elrendezésű dokumentumformátum','A formátum megőrzi az oldalak elrendezését. Ilyen fájlként tölthetné le a tanuló az igazolását.'],
 ['/model','Modellválasztás','A bemutatott felületen ezzel választhatod ki, melyik modell dolgozzon a következő kéréseiden.'],
 ['/config','Beállítások','A bemutatott program beállításait nyitja meg. Innen keresheted meg például az automatikus tömörítés kapcsolóját.'],
 ['/skills','A használható skillek listája','Itt ellenőrizheted, megtalálta-e az agent az újonnan hozzáadott útmutatót.'],
 ['/terminal-setup','A terminál beállítása','A példában a többsoros szövegbevitelhez szükséges billentyűkombináció beállításában segít.'],
 ['/ide','Kapcsolódás a fejlesztőkörnyezethez','Összeköti az agentet a szerkesztővel, így ott is megtekintheted a javasolt módosításokat.'],
 ['git push','Módosítások elküldése a távoli kódtárba','A helyben elmentett commitokat átadja egy másik kódtárnak. A példában azt állítod be, hogy az agent ezt ne futtathassa.'],
 ['agent-browser','Böngészőt vezérlő segédeszköz','Az agent megnyithatja az alkalmazást, kipróbálhat egy műveletet, majd ellenőrizheti, mi jelent meg a képernyőn.'],
 ['draft pull request','Előkészítés alatt álló módosítási javaslat','A szerző meg tudja mutatni az addigi munkáját, mielőtt végleges átnézést kérne.'],
 ['duration-weight the progress','Haladás súlyozása a leckék hosszával','Egy húszperces lecke elvégzése kétszer annyit számít a haladásban, mint egy tízpercesé.'],
 ['monotonic funnel','Lépésenként legfeljebb azonos létszámú csoportok','Egy későbbi lépésnél csak azokat számolod, akik a korábbiakon is végigmentek. A diagramon így a létszám csak csökkenhet vagy azonos maradhat.'],
 ['real cliff','Hirtelen, nagy lemorzsolódás','Két egymást követő leckénél szokatlanul nagy különbség látszik a továbbhaladó tanulók számában.'],
 ['zoom out','Lépj hátra egyet','A példában ezzel kéred az agentet, hogy az apró technikai döntések előtt egyszerűbb szavakkal foglalja össze a célt.'],
 ['search param','A webcímben átadott érték','A kérdőjel után megadott adat például azt jelölheti, melyik kurzust választotta ki az oktató.'],
 ['in-memory database','Memóriában működő adatbázis','A teszt idejére létrehozott adatok így elkülönülhetnek a projekt lemezen tárolt adataitól.'],
 ['UI','Felhasználói felület','Az alkalmazás látható és kezelhető része. A gombok, az űrlapok és az adatokat megjelenítő nézetek is ide tartoznak.'],
 ['XSS','Kéretlen kód futtatása weboldalon','A cross-site scripting rövidítése. A hozzászólásoknál ezért fontos, hogy a megjelenített szöveget a böngésző ne értelmezze futtatható programként.'],
 ['CRUD','Létrehozás, olvasás, módosítás és törlés','A create, read, update és delete kezdőbetűi. A példában egy hozzászóláson elvégezhető négy alapművelet.'],
 ['typecheck','Típusellenőrzés','A program futtatása előtt megvizsgálja, hogy a kódban használt értékek típusai megfelelnek-e a megadott elvárásoknak.'],
 ['schema','Adatszerkezeti leírás','Meghatározza többek között a táblák oszlopait, a tárolható adatok típusait és a kötelező mezőket.'],
 ['workflow','Munkafolyamat','A feladathoz tartozó lépések sorrendje a pontosítástól az ellenőrzésig.'],
 ['DevTools','Böngészőbe épített fejlesztői eszközök','Itt ellenőrizheted például az oldal hibajelzéseit és a böngésző által küldött kéréseket.'],
 ['localhost','A saját géped címe','A fejlesztői szervert a saját gépeden éred el. A címben a kettőspont utáni szám a portot jelöli.'],
 ['curl','Parancssori adatátviteli eszköz','Egy weboldal válaszát a terminálból is lekérheted vele, például egy gyors működési próba során.'],
 ['sandbox','Elkülönített futtatási környezet','A kód korlátozott környezetben fut, ahol külön szabályozható, mihez fér hozzá.'],
 ['Markdown','Szöveges jelölőnyelv','Egyszerű karakterekkel jelölöd a címeket, listákat és kódrészleteket. A projekt útmutatói gyakran ilyen formátumúak.'],
 ['Cadence','A kurzus mintaalkalmazása','Ezen a tanulási felületen dolgozol a példákban. Ugyanahhoz az alkalmazáshoz adsz csillagos értékelést, hozzászólásokat és oktatói statisztikákat.'],
 ['AI','Mesterséges intelligencia','Az artificial intelligence rövidítése. A kurzusban olyan modelleket használsz, amelyek szöveget és kódot is tudnak értelmezni és előállítani.'],
 ['agent','Cél alapján dolgozó program','A modell és a köré épített program együtt dolgozik egy feladaton. A kódoló agent például megkeresi a hibát, módosítást javasol és tesztet futtat.',['coding agent']],
 ['subagent','Külön részfeladatot végző agent','Külön munkamenetben kap részfeladatot, majd az eredményt visszaadja a feladatot kiosztó agentnek.'],
 ['harness','A modellt működtető program','Összeállítja a kéréseket, kezeli az engedélyeket, és a jóváhagyott eszközhívások eredményét visszaadja a modellnek.'],
 ['prompt','A modellnek adott utasítás vagy kérdés','Leírhatod benne a célt, a korlátokat és azt is, milyen eredményt vársz.'],
 ['system prompt','Rendszerutasítás','A program által megadott alapvető szabályok és szerepek, amelyeket a modell a kéréseddel együtt kap meg.',['rendszerprompt','system-prompt']],
 ['token','Feldolgozási egység','Lehet szórész, egész szó vagy írásjel. A modell egyszerre kezelhető szövegének méretét és a használat díját is gyakran tokenekben mérik.'],
 ['skill','Újrahasználható útmutató az agentnek','Egy adott feladathoz leírja a követendő lépéseket. Tartozhatnak hozzá minták és segédprogramok is.'],
 ['spec','Specifikáció','Leírja, kinek milyen eredményre van szüksége, miből derül ki, hogy elkészült, és mi marad ki az első változatból.'],
 ['ticket','Fejlesztési részfeladat','A nagyobb cél önállóan elvégezhető és ellenőrizhető része. A kurzusválasztó elkészítése például egy ticket lehet.'],
 ['API','Programozási felület','Az alkalmazások ezen keresztül kérnek egymástól adatot vagy műveletet. Egy API-kulcs azonosíthatja a kérést küldő alkalmazást.'],
 ['LLM','Nagy nyelvi modell','A large language model rövidítése. A kapott szöveg alapján becsüli meg, mely tokenek következhetnek.'],
 ['effort','A gondolkodásra szánt erőfeszítés','A beállítással befolyásolhatod, mennyi munkát fordítson a modell a válasz kidolgozására. A magasabb szint több időt és tokent igényelhet.'],
 ['temperature','A mintavétel változatossága','Alacsony értéknél a valószínűbb tokenek kerülnek előtérbe. A nulla érték sem garantál mindig azonos választ.'],
 ['Knowledge cutoff','A tanítási adatok időhatára','A modell egy később kiadott könyvtárat a tanításából még nem ismerhet. Ha megadod az aktuális dokumentációt, a válaszhoz már felhasználhatja. A korábbi tények ismerete sem garantált.'],
 ['Smart Zone','A kontextus jól használható tartománya','Ebben a tartományban a modell még könnyen követi a feladat fontos részleteit. A határa modellenként és feladatonként változik.'],
 ['Dumb Zone','A figyelem romlásának tartománya','A hosszú előzmény miatt a modell könnyebben szem elől téveszt egy szabályt vagy egy korábbi döntést.'],
 ['prefix cache','A kérés közös elejének gyorsítótára','Ha több kérés ugyanazzal a szövegrésszel kezdődik, a szolgáltató újra felhasználhatja az ehhez már elvégzett számításokat.'],
 ['Request Logger','Kérésnaplózó','A kurzus segédeszköze. Megmutatja, milyen előzményeket, utasításokat és eszközleírásokat küld a program a modellnek.',['request-logger']],
 ['request payload','A kérésben elküldött adatok','A saját üzeneteden kívül például a korábbi üzeneteket és az eszközök leírását is tartalmazhatja.'],
 ['chain-of-thought','Gondolatmenet','Egy probléma megoldásának köztes lépései. Ilyen például, amikor a szöveges feladatot két egyszerű számításra bontod.'],
 ['benchmark','Összehasonlító mérés','Azonos feladatokon mérik különböző modellek teljesítményét. A saját projekted feladataival is érdemes kipróbálnod őket.'],
 ['GPU','Grafikus processzor','Sok számítást tud párhuzamosan végezni. Nyelvi modellek futtatására is használják.'],
 ['MCP','Külső eszközök csatlakoztatásának szabványa','A Model Context Protocol segítségével például egy agent hozzáférhet egy engedélyezett feladatkezelő funkcióihoz.'],
 ['hook','Eseményhez kötött művelet','Egy megadott esemény hatására automatikusan elinduló lépés. Például egy fájl módosítása után ellenőrzést indíthat.'],
 ['script','Parancsfájl vagy rövid program','Az egymás után ismétlődő lépéseket egyetlen paranccsal indíthatod el.'],
 ['plugin','Bővítmény','A meglévő programot új képességekkel egészíti ki, például több összetartozó skillt telepíthet egyszerre.'],
 ['CLI','Parancssori felület','A command-line interface rövidítése. A terminálban szöveges parancsokkal irányítod a programot.'],
 ['IDE','Fejlesztőkörnyezet','A kódszerkesztést, a hibakeresést és a futtatást egy helyen támogató alkalmazás.'],
 ['TUI','Szöveges kezelőfelület','A terminálban látható menük és választható elemek rendszere. Gyakran nyilakkal és az Enterrel kezelhető.'],
 ['WSL','Linux-környezet Windows alatt','A Windows Subsystem for Linux segítségével Linuxra készült parancsokat is futtathatsz Windowson.'],
 ['LTS','Hosszú távú támogatás','Olyan kiadási változat jelölése, amely hosszabb időn át kap karbantartási frissítéseket.'],
 ['EOL','A támogatás vége','Az end of life jelzés azt jelenti, hogy az adott verzió rendes karbantartási időszaka lejárt.'],
 ['PATH','A parancsok keresési útvonala','A rendszer ezekben a mappákban keresi a névvel elindított programokat.'],
 ['Bash','Parancsértelmező','Beolvassa és végrehajtja a terminálba írt parancsokat. Az agent is használhatja például tesztek indításához.'],
 ['shell','Parancsértelmező','A beírt parancsokat végrehajtó program. A Bash és a PowerShell két különböző példa rá.'],
 ['npm','JavaScript-csomagkezelő','A projekt függőségeinek telepítését és a beállított parancsok futtatását segíti.'],
 ['Git','Verziókezelő','A fájlok módosításainak történetét tárolja, így korábbi változatokat is összehasonlíthatsz.'],
 ['repo','Kódtár','A repository rövid neve. A projekt fájljai és a verziókezelésben rögzített előzmények tartoznak hozzá.',['repó']],
 ['checkpoint','Mentett kiinduló állapot','A kurzusban egy névvel jelölt projektváltozat. Innen indítható egy gyakorlat akkor is, ha az előző feladatot másképp oldottad meg.'],
 ['commit','Rögzített módosítás','A Gitben elmentett projektállapot saját azonosítóval és üzenettel. Később pontosan erre az állapotra hivatkozhatsz.'],
 ['cherry-pick','Kiválasztott módosítás átvétele','Egy adott commit változtatásait a saját ágadra alkalmazod. Közben ütközés léphet fel, ha ugyanaz a rész nálad is változott.'],
 ['reset','Visszaállítás','A példában a gyakorlóágat egy kijelölt korábbi állapotra állítja vissza. A még nem mentett változtatások elveszhetnek.'],
 ['diff','A két változat közötti eltérés','Megmutatja a törölt és a hozzáadott sorokat. Ebből ellenőrizheted, hogy az agent csak a kért helyeken módosított-e.'],
 ['merge','Ágak egyesítése','A külön ágakon készült változtatásokat közös ágra vezeted át. Az egymásnak ellentmondó módosításokat külön kell egyeztetni.'],
 ['worktree','Külön Git-munkakönyvtár','Ugyanahhoz a kódtárhoz több könyvtár tartozhat. Így két agent külön ágakon dolgozhat anélkül, hogy egymás fájljait felülírná.'],
 ['fork','Saját példány egy kódtárból','A tárhelyen a saját neved alá kerül a projekt külön példánya. Ebben az eredeti kódtár módosítása nélkül dolgozhatsz.'],
 ['pull request','Módosítások átvételére tett javaslat','Röviden PR. A csapat átnézheti a külön ágon készült változtatásokat, mielőtt bekerülnek a közös ágba.',['PR']],
 ['draft PR','Még készülő módosítási javaslat','A többiek már láthatják a munkát, de a szerző még nem jelölte végleges átnézésre késznek.'],
 ['issue tracker','Feladatkövető rendszer','Itt tartja nyilván a csapat a hibákat, funkcióigényeket és azok állapotát. A kurzusban ilyen eszköz a GitHub Issues.',['tracker']],
 ['issue','Nyilvántartott ügy vagy feladat','Egy hibajegy, fejlesztési kérés vagy megbeszélendő téma önálló bejegyzése a feladatkövetőben.'],
 ['triage','Beérkező ügyek besorolása','Megnézed, hogy az ügy valóban hiba-e, mennyire sürgős, és melyik legyen a következő lépés.'],
 ['single source of truth','Az egyetlen mérvadó forrás','Egy adatot egy helyen tartotok naprakészen. A futtatható parancsokat például a package.json fájlból lehet kiolvasni.'],
 ['no-op','Hatás nélküli művelet vagy utasítás','A leckében olyan szabály, amely nélkül az agent ugyanúgy oldaná meg a feladatot.'],
 ['Plan Mode','Tervezési mód','Az agent először tervet készít. A terv átnézésekor külön érdemes rákérdezned a még tisztázatlan döntésekre.',['/plan']],
 ['Rewind','Visszalépés egy korábbi állapothoz','A bemutatott menüben a kódot, a beszélgetést vagy mindkettőt visszaállíthatod a kiválasztott pontra.'],
 ['Grill → Execute → Clear','Kérdezz rá, valósítsd meg, majd ürítsd a kontextust','Először tisztázzátok a nyitott kérdéseket. Ezután az agent elvégzi a munkát. A döntések mentése után a következő önálló feladat tiszta előzményekkel indulhat.'],
 ['Push vs. Point','Teljes utasítás vagy rövid hivatkozás','A Push minden kéréshez hozzáadja a szabályt. A Point csak azt mondja meg, mikor és hol keresse meg az agent a részleteket.',['Point','Push']],
 ['ADR','Döntési feljegyzés','Az Architecture Decision Record rögzíti egy fontos tervezési döntés körülményeit, a választott megoldás indokát és következményeit.'],
 ['AFK','Felügyelet nélkül végezhető munka','Az away from keyboard szó szerint azt jelenti, hogy távol vagy a billentyűzettől. A feladat közben nincs szükség újabb döntésedre.'],
 ['QA','Minőségbiztosítás','A quality assurance rövidítése. A kurzusban a kész funkciót használat közben is kipróbálod, és ellenőrzöd a felületet, az adatokat és a hibajelzéseket.'],
 ['code review','Kódellenőrzés','A változtatásokat másik fejlesztő vagy agent nézi át. Ellenőrzi a követelményeket és a projekt szabályait is.',['/code-review','code-review']],
 ['smoke test','Gyors működési próba','A legalapvetőbb funkciókat próbálod ki. Például betöltöd a kurzusoldalt, majd rákattintasz egy csillagra.'],
 ['test seam','Elkülönített tesztelést lehetővé tevő pont','A program olyan pontja, ahol a működés egy része külön vizsgálható vagy helyettesíthető. A statisztikákat például a teljes felület elindítása nélkül ellenőrizheted.'],
 ['TDD','Tesztvezérelt fejlesztés','Előbb egy még hibázó tesztben rögzíted a kívánt viselkedést, majd megírod a szükséges kódot. A sikeres teszt után egyszerűsíthetsz a megoldáson.',['/tdd']],
 ['mock','Tesztben használt helyettesítő','Valódi függőség helyett előre beállított viselkedésű változatot használsz. Például te határozod meg, mit adjon vissza egy adatbázishívás.',['vi.mock']],
 ['linter','Automatikus kódelemző','Futtatás nélkül vizsgálja a forráskódot, és megjelöli a beállított szabályokat sértő részeket.'],
 ['refactoring','A kód belső átalakítása','Átláthatóbbá teszed a kódot úgy, hogy kívülről ugyanúgy működjön. Ilyen például az ismétlődő számítás kiemelése egy közös függvénybe.'],
 ['vertical slice','Önállóan kipróbálható funkciórész','Egyetlen felhasználói igényt teljesít az adatlekéréstől a felületig. Az oktató például már láthatja a saját bevételét.'],
 ['horizontal slice','Egyetlen technikai rétegre korlátozott rész','Például elkészül az összes adatbázistábla, de az oktató a felületen még semmit sem tud kipróbálni.'],
 ['tech stack','A projektben használt technológiák','A programnyelvek, keretrendszerek, adatbázisok és egyéb fejlesztési eszközök együttese.'],
 ['round trip','Egy kérés teljes útja','A böngésző elküld egy kérést, a szerver feldolgozza, majd a válasz visszaér a böngészőhöz.'],
 ['front-end','Felhasználói felület','Az alkalmazásnak az a része, amelyet a felhasználó lát és kezel, például a csillagos értékelő.',['frontend']],
 ['route loader','Az oldal adatait előkészítő függvény','Az adott útvonal megnyitásakor lekéri a szükséges adatokat, majd elérhetővé teszi őket az oldal számára.',['loader']],
 ['route','Útvonal','Egy webcímhez rendelt oldal vagy kéréskezelő. A kurzus részletei és az oktatói statisztikák külön útvonalon jelenhetnek meg.'],
 ['seed','Mintaadatok betöltése','A seed program ismert adatokkal tölti fel az adatbázist. Így rögtön kipróbálhatod az alkalmazást kurzusokkal és diákokkal.'],
 ['upsert','Beszúrás vagy frissítés','Ha még nincs megfelelő rekord, létrehozza. Ha már van, módosítja. Így egy diák később átírhatja a korábbi csillagos értékelését.'],
 ['bundling bug','Hiba a böngészőnek szánt kód összeállításakor','A példában egy közös érték importálásával a böngészőnek szánt fájlba szerveroldali kód is bekerült.'],
 ['getter','Értéket lekérő függvény','Egy tulajdonság olvasásakor fut le. Így a teszt minden alkalommal az aktuális adatbázis-kapcsolatot kaphatja meg.'],
 ['SQL','Adatbázis-lekérdező nyelv','Ezen a nyelven többek között táblákat hozhatsz létre és adatokat kérdezhetsz le.'],
 ['JSON','Strukturált szöveges adatformátum','Név és érték párokkal, illetve listákkal ír le adatokat. A példában ilyen formában is megnézheted a modellnek küldött kérést.'],
 ['XML','Címkékkel tagolt adatformátum','A nyitó és záró címkék jelölik, melyik részhez tartozik egy szöveg vagy adat.'],
 ['URL','Webcím','Megadja, hol érhető el egy oldal vagy más erőforrás. A feladatkövetőben minden jegynek saját címe van.'],
 ['HTTP','Webes adatátviteli protokoll','Meghatározza a kliens kéréseinek és a szerver válaszainak formáját. A HTTPS változat titkosított kapcsolaton működik.',['HTTPS']],
 ['webhook','Automatikus értesítés két rendszer között','Egy külső szolgáltatás eseménykor kérést küld az alkalmazásodnak. A fizetési szolgáltató például így jelezheti a fizetés sikerét.'],
 ['Web Worker','Böngészőben futó háttérfolyamat','Külön végrehajtási szálon dolgozhat, így egy hosszabb számítás közben is használható maradhat a felület.'],
 ['iframe','Beágyazott weboldal','Egy másik oldalt jelenít meg az aktuális oldalon belül. A beágyazott oldal jogosultságait külön be lehet állítani.'],
 ['proxy','Közvetítő program','A kliens és a szolgáltatás között továbbítja a kéréseket. A naplózó így tudja megmutatni a forgalmat.'],
 ['ccstatusline','Testre szabható állapotsor','A példában ezzel látod, mennyi helyet foglal el az aktuális beszélgetés a kontextusablakból.'],
 ['no-padding','Belső térköz nélkül','A beállítás hatására az állapotsor egymás melletti elemei között nem marad plusz hely.'],
 ['auto-memory','Automatikus memória','Az agent egy későbbi munkamenethez jegyzeteket őrizhet meg. Ezeket is érdemes időnként ellenőrizni.'],
 ['auto-compact','Automatikus tömörítés','A beszélgetés egy részét a program magától összefoglalja, hogy maradjon hely a következő lépésekre.'],
 ['disable-model-invocation','Önálló meghívás letiltása','Ezzel a beállítással a bemutatott skill elindítását a felhasználóra bízhatod.'],
 ['/grill-me','A terv tisztázása kérdésekkel','Az agent a bizonytalan pontokra és a kivételekre kérdez rá, amíg közös álláspontra nem juttok.',['grill-me']],
 ['/grill-with-docs','Kérdezés és dokumentálás','Az agent összeveti a válaszokat a kóddal, rögzíti a tisztázott fogalmakat, és szükség esetén döntési feljegyzést javasol.'],
 ['/teach','Vezetett tanulás','A bemutatott skill a projekt kódján keresztül, kisebb leckékre bontva segít megérteni egy működést.'],
 ['/to-spec','Specifikáció készítése','A megbeszélt követelményekből ellenőrizhető leírást készít, benne az elvárt eredménnyel és a feladat határaival.'],
 ['/to-tickets','Feladatokra bontás','A közösen meghatározott célból kisebb munkákat készít, és jelzi, melyik melyikre épül.'],
 ['/implement','Megvalósítás','Az agent egy kiválasztott feladat alapján módosítja a kódot, majd ellenőrzi a változtatásokat.'],
 ['/implement-spec','Egy teljes specifikáció megvalósítása','A példában több részfeladatot hangol össze. A független feladatokon külön agentek is dolgozhatnak.'],
 ['/ask-matt','Tanácskérés a kurzus módszere alapján','A bemutatott skill a következő lépés kiválasztásában segít a kurzus szabályai szerint.'],
 ['/writing-for-agents','Útmutató írása agenteknek','A skill segít úgy megfogalmazni a dokumentációt, hogy kiderüljön, mikor kell használni és milyen lépések következnek.',['writing-for-agents']],
 ['/goal','Cél megadása','A kívánt végeredményt adod meg, és az agent ehhez igazítja az egymást követő lépéseit.'],
 ['/context','A kontextus megtekintése','Megmutatja, mi foglal helyet az aktuális munkamenetben.'],
 ['/clear','A beszélgetési előzmények ürítése','A következő feladat friss kontextussal indulhat. A projektbe mentett fájlok megmaradnak.',['Clear']],
 ['/compact','A beszélgetés tömörítése','A korábbi üzeneteket rövidebb összefoglalás váltja fel. Kérheted, hogy egy konkrét döntés az összefoglalóban is szerepeljen.',['Compact']],
 ['/handoff','A munka átadása','A következő munkamenethez célzott összefoglalót készít az állapotról, a fontos fájlokról és a hátralévő lépésekről.',['handoff']],
 ['/resume','Korábbi beszélgetés folytatása','Kiválaszthatsz egy mentett munkamenetet, hogy a korábbi üzenetekkel folytasd a munkát.'],
 ['/usage','Használati keret megtekintése','A példában ezzel nézheted meg, mennyit használtál el az előfizetésed keretéből.'],
 ['/init','Kezdeti projektútmutató készítése','Az agent átnézi a fájlokat, majd javaslatot készít a projektben követendő utasításokra.']
]

// A leghosszabb név élvez elsőbbséget (pl. issue tracker az issue előtt).
const byTerm=new Map(lessonTerms.flatMap(t=>[t[0],...(t[3]||[])].map(name=>[name.toLowerCase(),t])))
const termNames=[...byTerm.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&'))
const termPattern=new RegExp(String.raw`(?<![\p{L}\d_/@#.-])(${termNames.join('|')})(?:-[\p{Ll}]+|ek\p{Ll}*|ok\p{Ll}*|et|ot|t|ekkel|kal|re|ra|ben|ban|hoz|hez|höz|ként|je|jei|ja|od|ed|ből|ból|től|tól|nak|nek|vel|val|nál|nél|ról|ről|kel|tel|ol\p{Ll}*|el\p{Ll}*|használat\p{Ll}*|szám\p{Ll}*|keret\p{Ll}*|lista\p{Ll}*|fájl\p{Ll}*|enként\p{Ll}*)?(?![\p{L}\d_/]|\.[\p{L}\d]|-[a-z])`,'giu')

function* glossaryMatches(text,seen){
 for(const match of text.matchAll(termPattern)){
  const term=byTerm.get(match[1].toLowerCase())
  if(!term||seen.has(term))continue
  if(/^(?:AI-Hero|skill-repó|issue-url|ideje|[a-z-]+-skill|[a-z-]+-script)$/i.test(match[0]))continue
  if(/^(?:https?|localhost):/i.test(text.slice(match.index)))continue
  if(['IP','OS','IDE'].includes(term[0])&&match[1]!==term[0])continue
  if((term[0]==='/clear'||term[0]==='/compact')&&!match[1].startsWith('/')&&text!==match[1])continue
  if(term[0]==='AI'&&/^ai hero/i.test(text.slice(match.index)))continue
  seen.add(term)
  yield {term,start:match.index,end:match.index+match[0].length}
 }
}

// Nem módosítjuk a hanghoz tartozó mondatok sorrendjét vagy a másolható kódot.
function addLessonNotes(root,solution=false){
 const seen=new Set(),notes=[],prefix=solution?'solution':'lesson'
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const nodes=[]
 while(walker.nextNode()){
  const node=walker.currentNode
  if(!node.parentElement.closest('pre,code,summary,button,a,.eyebrow'))nodes.push(node)
 }
 for(const node of nodes){
  let start=0
  const parts=document.createDocumentFragment()
  const spoken=node.parentElement.closest('.spoken')
  for(const {term:[name,hu,description],start:at,end} of glossaryMatches(node.data,seen)){
   const n=notes.length+1,id=prefix+'-note-'+n
   const ref=document.createElement('button')
   ref.type='button'
   ref.className='noteRef'
   ref.textContent=n
   // Az üres title a mondat felolvasási súgóját sem örökli.
   ref.title=''
   ref.setAttribute('aria-controls',id)
   ref.setAttribute('aria-label',n+'. '+name+' – '+hu)
   const note=document.createElement('li')
   note.id=id
   note.tabIndex=-1
   const content='<div><b lang="en">'+esc(name)+'</b><span class="termMeaning">'+esc(hu)+'</span><p>'+esc(description)+'</p></div>'
   note.innerHTML='<span class="noteNo">'+n+'</span>'+content+'<button class="noteBack" title="Vissza a szöveghez" aria-label="Vissza a szöveghez – '+esc(name)+'">↑</button>'
   ref.onclick=e=>{
    e.stopPropagation()
    $('#listen').pause()
    if($('.lessonPlayer.expanded')){
     openDialog('<div class="termPopup">'+content+'</div>'+btn('close','Vissza a szöveghez','primary'))
     return
    }
    note.focus({preventScroll:true})
    note.scrollIntoView({block:'center'})
   }
   note.querySelector('button').onclick=()=>{
    ref.focus({preventScroll:true})
    ref.scrollIntoView({block:'center'})
   }
   notes.push(note)
   const marker=document.createElement('sup')
   marker.append(ref)
   const before=node.data.slice(start,end)
   // A felső index az utolsó szóval együtt törjön a következő sorba.
   const wordStart=before.search(/\S+$/)
   const tail=document.createElement('span')
   tail.className='termTail'
   parts.append(before.slice(0,wordStart))
   const word=before.slice(wordStart)
   if(spoken&&!start){
    // A lejátszás és a lábjegyzet külön billentyűparanccsal elérhető testvérek.
    const play=document.createElement('span')
    play.textContent=word
    play.setAttribute('role','button')
    play.tabIndex=0
    play.setAttribute('aria-label',node.data)
    spoken.removeAttribute('role')
    spoken.removeAttribute('tabindex')
    tail.append(play)
   }else tail.append(word)
   tail.append(marker)
   parts.append(tail)
   start=end
  }
  if(start){parts.append(node.data.slice(start));node.replaceWith(parts)}
 }
 if(!notes.length)return
 const section=document.createElement('section')
 section.className='lessonNotes'
 section.setAttribute('aria-labelledby',prefix+'-terms')
 section.innerHTML='<h2 id="'+prefix+'-terms">'+(solution?'A megoldás szakkifejezései':'Angol szakkifejezések')+'</h2><ol></ol>'
 section.querySelector('ol').append(...notes)
 if(solution)root.append(section)
 else root.closest('.lessonPlayer').after(section)
}
