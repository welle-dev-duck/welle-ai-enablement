# Közös munka a Welle repóban

## Ágak és együttműködés

- Munkakezdéskor nézd meg a `git status --short --branch`, a `git diff` és a `git diff --cached` eredményét. Őrizd meg a másik fejlesztő és a felhasználó módosításait, beleértve a még nem követett fájlokat is.
- Új feladathoz frissítsd a távoli hivatkozásokat a `git fetch origin` paranccsal, és az aktuális `origin/main` alapján hozz létre saját `feature/<feladat>`, `fix/<feladat>` vagy `docs/<feladat>` ágat. Folyamatban lévő feladatnál annak a meglévő ágán dolgozz tovább.
- Ha az ágváltás összekeverné a munkákat, használj elkülönített munkakönyvtárat. Ne törölj, ne rejts el és ne írj felül más által készített változtatásokat.
- A `main` ágra közvetlenül ne commitolj és ne pusholj. Ne használj force push-t. Ha a távoli ág előrébb tart, vizsgáld meg az eltéréseket, és egyeztesd az ütköző tartalmi döntéseket.

## Commit és átadás

- Csak a feladathoz tartozó fájlokat vagy módosításrészeket készítsd elő név szerint. Kerüld a teljes munkakönyvtár hozzáadását. Commit előtt ellenőrizd a `git diff --cached --stat` és a `git diff --cached --check` eredményét, majd nézd át a tényleges változásokat.
- Bontsd a munkát önálló, áttekinthető commitokra. Futtasd az érintett teszteket, és jelezd, ha valamelyik kimaradt vagy hibát talált.
- GitHubra csak a kért ágat küldd fel. Az összeolvasztás Pull Requesten és a másik fejlesztő átnézésén keresztül történjen. A leírásban szerepeljen a változás célja, az ellenőrzés módja és az esetleges függőség.
- Ne commitolj titkos kulcsot, helyi konfigurációt, résztvevői adatot, generálási gyorsítótárat vagy ideiglenes exportot.

## A kurzus ellenőrzése

- A kurzus helyben, közvetlenül a `kurzus/index.html` fájlból fut. A `landing/assets` megosztott erőforrásait is használja. Őrizd meg az offline működést.
- A `kurzus/audio/` alatti MP3-fájlokat a `.gitattributes` alapján Git LFS kezeli. Új klónban telepített Git LFS mellett futtasd a `git lfs install --local` és a `git lfs pull` parancsot. Hangmódosításkor ellenőrizd a `git lfs status` eredményét, commit után a `git lfs fsck` eredményét is.
- A felolvasott szöveg változásakor frissítsd az érintett hangokat és mondatidőzítéseket együtt. A Piper-időzítések a `kurzus/lessons/` fájljaiban, a Supertonic-időzítések a `kurzus/narration-times.js` fájlban vannak.
- A repó gyökeréből futtasd a `node --test kurzus/course.test.cjs` parancsot. Felületi módosításnál ellenőrizd az érintett nézeteket asztali és mobilméretben is.
