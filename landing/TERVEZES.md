# Welle Framework · Webes prototípus

A [nyitólap](index.html) négy területet és három havi támogatási csomagot mutat be. Az [Engineering](engineering.html) hat leckés, önálló kurzus. A [Management](management.html) és az [Executive](executive.html) két-két élő programot kínál. A Management oldalon a delegálás az első példa. A hét vezetői helyzethez tartozó gyakorlatok és előre megírt mintaválaszok a management.html managerExamples blokkjában találhatók. Az Executive egyéni AI-oktatást mutat be. A gyakorlatban a két kérésre előre megírt válaszok érkeznek, a költségellenőrzés a csúszka értékéből számol. Az [Automatizálás](automatizalas.html) oldalon egy ajánlatkérés három esetét lehet kipróbálni. A bemutató helyben fut, fiktív adatokkal. Rendszerkapcsolatot, levelezést és ügyféladatokat nem használ.

A megtérülési modell a havi ügyszám, a nettó időnyereség és az óraköltség alapján számol. A felszabadult idő értéke csak akkor hoz pénzügyi eredményt, ha a csapat ki is tudja használni. A díjak nettó forintban szerepelnek. A kurzus ára 30 000 Ft/fő. A többi kalkulátor a kiválasztott támogatás háromhavi díját adja hozzá az egyszeri árhoz. A felmérés és kivitelezés együttes irányára már tartalmazza a felmérést.

Az érdeklődésből csak helyi előnézet készül. A prototípus nem küld e-mailt és nem kezel fizetést. Az eredeti fejlesztői skillek forrásjelölése és engedélye a letöltés része.

## Módosítás

Az oldalak saját `plans` adatai adják a programneveket és az árakat. A havi díjak módosításakor egyeztesd a nyitólapot, a részoldalak támogatási leírásait és a kalkulátorok `package` mezőjét. A nyitóképek sorrendje a `slides` tömböt követi. A `python portable.py` parancs itt futtatva újragenerálja az [egy fájlból működő változatot](Welle.html). A közvetlen útvonal például `Welle.html?oldal=automatizalas`. A képek és a betűkészletek helyben elérhetők az assets mappában.


## AI-skillek a programokban

A `page.js` fájlban a `pathsByProgram` a program vagy támogatás pontos nevéhez kapcsolja a szakaszokat. Az egy szakaszba írt skillnevek sorrendjét a nyilak jelzik. A harmadik mezőben a `true` kihagyható szakaszt jelöl. A magyarázatokat a `skillUse` tartalmazza. A workshopok a gyakorlatok fő sorrendjét mutatják, az azonos javítási köröket összevonva. A Workflow Design ajánlatkészítési példája és a kivitelezési szolgáltatások mintaprojektje szemléltető eset. A megrendelő saját folyamata módosíthatja a konkrét lépéseket. Az Engineering első lépését az oldalon röviden setup jelöli, a teljes indítóparancs a letölthető útmutatóban szerepel.
