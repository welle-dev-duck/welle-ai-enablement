# Matt Pocock nyilvános skilljei · Engineering

Ezek az eredeti, angol nyelvű fájlok a [mattpocock/skills rögzített változatából](https://github.com/mattpocock/skills/tree/de544d8daf3a6da0c6e55fee8b0c136bef0b1b8e) származnak. A letöltés a kiválasztott skilleket és a velük szállított segédanyagokat tartalmazza. A skillek a kurzustól függetlenül, díjmentesen is elérhetők.

**Copyright (c) 2026 Matt Pocock.** A másolatokra az [eredeti MIT-licenc](mattpocock/LICENSE) vonatkozik. Továbbadáskor tartsd meg a szerzői jogi és engedélyezési közleményt. A Welle-tananyag hozzáférési feltételei nem korlátozzák az MIT-licencben adott jogokat.

## Használat a WEL-17 feladathoz

A kiválasztott skill teljes könyvtárát vedd át a kapcsolódó fájlokkal együtt. Az eszközöd által kezelt skillmappába a mattpocock/skills/engineering és mattpocock/skills/productivity alatti almappák kerüljenek közvetlenül, mindegyik a saját SKILL.md fájljával. Ha már telepítetted Matt Pocock bővítményét, ellenőrizd a verziót, és kerüld a dupla telepítést. Az [eredeti telepítési leírás](https://github.com/mattpocock/skills/tree/de544d8daf3a6da0c6e55fee8b0c136bef0b1b8e#installation-30-second-setup) eszközönként mutatja a lehetőségeket.

A kurzushoz hozz létre saját, elkülönített gyakorlómappát a ticket.md, a rendeles.mjs, a rendeles.test.mjs és a munkalap.md másolatával. A megoldást tartsd külön. A verziókezeléshez saját helyi Git-repót használj, mentett kiinduló állapottal. A setup módosíthatja a projekt leírását. A specifikáció és a ticketek céljaként helyi fájlokat válassz. Az implement helyi commitot hozhat létre és review-t indíthat. A teljes munkamenethez fájlokat kezelő, skilleket meghívó fejlesztői eszköz szükséges. A code-review párhuzamos alügynökökre is támaszkodik. Ha az eszköz nem támogatja ezt, a kurzus önálló kérdéseivel kézzel is ellenőrizheted a megoldást.

## A hét fő lépés

| Mikor | Eredeti skill | Átadás a következő lépésnek |
|---|---|---|
| Induláskor | [setup-matt-pocock-skills](mattpocock/skills/engineering/setup-matt-pocock-skills/SKILL.md) | Beállított helyi feladatkezelés és projektleírás. |
| Csak nyitott témánál | [wayfinder](mattpocock/skills/engineering/wayfinder/SKILL.md) | A kérdés és a következő vizsgálható lépés. A WEL-17 már konkrét, itt kihagyható. |
| 1. lecke | [grill-with-docs](mattpocock/skills/engineering/grill-with-docs/SKILL.md) | Tisztázott fogalmak, például mi számít egyetlen rendelésnek. |
| 2. lecke | [to-spec](mattpocock/skills/engineering/to-spec/SKILL.md) | Az elfogadott követelmények és ellenpéldák helyi specifikációja. |
| 3. lecke | [to-tickets](mattpocock/skills/engineering/to-tickets/SKILL.md) | Kis feladatok és függőségek. |
| 4. lecke | [implement](mattpocock/skills/engineering/implement/SKILL.md) | Minimális módosítás, hibázó majd sikeres próba. |
| 5–6. lecke | [code-review](mattpocock/skills/engineering/code-review/SKILL.md) | Az eredeti állapothoz képest megvizsgált változás. A már lefutott review eredményét használd, új változtatásnál ismételd meg. |

## Mit ad hozzá a grill-with-docs?

A `/grill-me` kérdésekkel segít pontosítani a feladatot. A `/grill-with-docs` közben a projekt szókincsét is gondozza. A `grilling` a már eldönthető kérdéseket gyűjti össze, a `domain-modeling` pedig összeveti a válaszokat a kóddal és a meglévő fogalomtárral. Ha kétféleképpen használod ugyanazt a szót, az ügynök konkrét esetet hoz, és megvárja a döntésedet.

A WEL-17-ben például két hálózati kérés érkezik azonos kulccsal. Ez két rendelés? Mit jelent az ismétlés, ha az első mentés még folyamatban van? És ha mentés nélkül hibázott? A tisztázott fogalmak rögtön bekerülhetnek a `GLOSSARY.md` fájlba.

> **Rendelés** · Egy vásárlói megbízás. Egy futó példányon belül az azonos kulccsal beérkező kérések ugyanahhoz a megbízáshoz tartoznak.

Külön döntési feljegyzést (ADR) akkor érdemes írni a `docs/adr/` mappába, ha valódi alternatívák közül választottatok, a választás később nehezen változtatható meg, és a kódból önmagában nem érthető az oka. A fogalomtárba a jelentés, az ADR-be az indok kerül. A várt mentések számát és a hibát követő újrapróbálás feltételeit a következő lépésben a `/to-spec` segítségével rögzítsd.

## Kapcsolódó skillek

Az implement tesztvezérelt megvalósításhoz a tdd-t használhatja. Az opcionális wayfinder kutatási és prototípusos lépéseket is indíthat. A következő skillek szükség szerint segítik a fő folyamatot.

- [tdd](mattpocock/skills/engineering/tdd/SKILL.md)
- [domain-modeling](mattpocock/skills/engineering/domain-modeling/SKILL.md)
- [codebase-design](mattpocock/skills/engineering/codebase-design/SKILL.md)
- [grilling](mattpocock/skills/productivity/grilling/SKILL.md)
- [writing-for-agents](mattpocock/skills/productivity/writing-for-agents/SKILL.md)
- [prototype](mattpocock/skills/engineering/prototype/SKILL.md)
- [research](mattpocock/skills/engineering/research/SKILL.md)
