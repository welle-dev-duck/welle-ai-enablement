# Welle · Folyamatjavítás és automatizálás

[Bemutató három beérkező ajánlatkéréssel](../landing/automatizalas.html) · [Hazai árösszevetés](hazai-arak.md) · [Másolható munkalap](munkalap.md) · [Árak](../tervezett-szolgáltatási-csomagok.md)

A két alapító az ügyfél munkakörnyezetében építi meg a jóváhagyott megoldást. A folyamatgazda mutatja meg a mai munkát, kijelöli a döntési pontokat, és a helyettesével együtt veszi át a működő folyamatot. A webes példa fiktív adatokkal szemlélteti a működést.

## Első egyeztetés · 20 perc

| Mikor? | Kérdés | Mi kerüljön a munkalapra? |
|---|---|---|
| 0–5 perc | Mutasd meg a legutóbbi ügyet. Mikor indult és ki mondta rá, hogy kész? | Kezdet, végeredmény, gazda |
| 5–10 perc | Hol másoltál adatot, mire vártál, miért küldtek vissza egy ügyet? | Kézi idő, várakozás, kivétel |
| 10–15 perc | Hány ilyen volt az elmúlt hónapban? Melyik két rendszer érintett? | Volumen, minta, jogosultság |
| 15–20 perc | Mit lehet elhagyni? Mi igényel emberi döntést? Mi lenne az első elfogadható eredmény? | Egyszerűsítés, tiltott művelet, próba |

**Hozott folyamat.** Ha van gazda, elérhető tesztkörnyezet, egyértelmű szabály és minta a kivételekre, közvetlenül árazható a kivitelezés. A pontosítás a projekt része. Ha az elakadás pusztán egy hiányzó űrlapmező, előbb ezt javítsuk ki és mérjünk újra.

**Közös feltárás.** Ha a csapat több lehetséges problémát hoz, a külön megrendelt felmérés irányára nettó 490 000 Ft. A keret 12 szakértői óra. A folyamatgazdával dolgozó alapító 4 órában megfigyeli az ügyeket, 2 órában felrajzolja a lépéseket, 2 órában egyezteti a rangsort. A technikai alapító 4 órát fordít az adatokra, kapcsolatokra és költségbecslésre. A vevő megkapja a térképet, az alapmérést és a javaslatot akkor is, ha lezárja itt a munkát.

## Hogyan választunk feladatot?

Vegyünk egy szokásos időszakot és azonos időszakból lezárt mintákat. Mérjük a kézi munkát a visszajavítással együtt. A várakozást külön rögzítsük. Az alábbi számok szemléltető feltételezések.

| Jelölt | Havi ügy | Mai → tervezett kézi idő | Havi időnyereség | Döntés |
|---|---:|---:|---:|---|
| Ajánlatkérésből CRM-feladat | 180 | 14 → 4 perc | 30 óra | Első próba, a gazda és a tesztfiók rendelkezésre áll |
| Heti státuszlista másolása | 4 | 60 → 10 perc | 3 óra 20 perc | Előbb közös nézetet készítünk a meglévő rendszerből |
| Engedmény jóváhagyása | 30 | 12 → 8 perc | 2 óra | A döntés a kereskedelmi vezetőnél marad |

A CRM-példában 10 000 Ft-os óraköltséggel 300 000 Ft/hó, azaz 3 600 000 Ft/év a felszabadítható munkaidő értéke. Az első éves teljes költségbe beletartozik a projekt, a kiválasztott támogatás, a bevezetés belső ideje és a külső eszközök is.

| Példa külső és belső többletköltség nélkül | Költség | Éves időérték mínusz költség | Egyszerű megtérülési idő |
|---|---:|---:|---:|
| Hozott folyamat | 2 490 000 Ft | +1 110 000 Ft | 8,3 hónap |
| Felmérés és kivitelezés | 2 980 000 Ft | +620 000 Ft | 10,0 hónap |
| Mindkettő és három hónap Team | 3 967 000 Ft | −367 000 Ft | 13,3 hónap változatlan feltételekkel |

A megtérülési időket tized hónapra felfelé kerekítettük. Az első évben a teljes csomaghoz legalább 11,1 percet kellene felszabadítani ügyenként. A feltételezett 10 perc mellett a Team csomagot csak külön igazolt érték esetén javasoljuk. Kérdezzük meg, mire fordítja a csapat a felszabadult időt. A költségmegtakarítást a ténylegesen kiváltott kiadásokból mérjük. Ha a vevő küszöbe nem teljesül, egyszerűsítsük a feladatot vagy zárjuk le a felmérést.

## Kivitelezés · nettó 2 490 000 Ft irányár

Egy folyamat, legfeljebb két jóváhagyott rendszer, egy kijelölt gazda és egy helyettes. A két alapító együttes kerete 48 óra, a felméréssel együtt 60 óra. A naptári határidőt az elérhető tesztadatok és a jóváhagyások alapján vállaljuk. Új külső szolgáltatás, további rendszer, új folyamat vagy folyamatos ügyelet esetén külön ajánlatot adunk.

| Sorrend | Üzleti alapító | Technikai alapító | Közös eredmény |
|---|---|---|---|
| 1. Határok | 4 óra, mai ügy és tiltott lépések | 3 óra, kapcsolatok és próbahozzáférés | Jóváhagyott leírás és elfogadási esetek |
| 2. Első működő változat | 5 óra, szabálytábla és minták | 10 óra, olvasás, ellenőrzés és feladatrögzítés | Elkülönített próba külső küldés nélkül |
| 3. Kivételek | 6 óra, próbafuttatás a gazdával | 6 óra, ismétlések, napló és visszaállítás | Egyeztetett eredménylista |
| 4. Átadás | 6 óra, betanítás, útmutató | 3 óra, engedélyezett indítás és visszaállítási próba | A helyettes önállóan feldolgoz egy új ügyet |
| 5. Első kontroll | 3 óra, újramérés és döntés | 2 óra, eltérések vizsgálata | Írásos összegzés a 14. napon |

A felmérés után csak írásos megrendeléssel indul a kivitelezés. Indulás előtt rögzítsük a hozzáféréseket, a megőrzési időt, a visszavonás felelősét és a leállítás menetét. Az elfogadott működés hibáinak javítását a projektben kezeljük.

## Mintafolyamat · közös postafiók → CRM

**Ma** a koordinátor olvassa a levelet, megkeresi az ügyet, ellenőrzi a mennyiséget, majd feladatot oszt ki. **Az új folyamatban** a rendszer a hiteles ügyazonosító alapján ellenőrzi az előzményeket. A szabad szövegből javasolt adatot összevetjük az eredeti üzenettel. Ha a mennyiség vagy az azonosító bizonytalan, az ügy emberhez kerül. Az ügyfélnek szánt ajánlatot minden esetben értékesítő hagyja jóvá.

| Próba | Várt hatás | Elutasítás oka |
|---|---|---|
| AK-18, 24 szék, pénteki szállítás | Egy feladat, hivatkozás a levélre és felelős | Árajánlat megy ki automatikusan vagy más a darabszám |
| AK-19, mennyiség nélkül | Visszakérdezés tervezete kézi ellenőrzésre, nulla új értékesítési feladat | Kitalált mennyiség vagy automatikus küldés |
| AK-17 már létezik | A levél a meglévő ügyhöz kapcsolódik, nulla új feladat | Új feladat vagy felülírt korábbi adat |
| Azonos levél kétszer, egy időben | Egyedi rögzítési kulcs mellett egy feladat marad | Két nyitott feladat |
| A CRM mentés közben elérhetetlenné válik | A koordinátor jelzést kap, újrapróbálás előtt visszaolvassa az ügyet | Elveszett vagy két példányban létrehozott ügy |

Az első három eset a honlapon is kipróbálható. Élesítés előtt a megrendelő saját tesztkörnyezetében az összes esetet ellenőrizzük. A naplóban eseményazonosító, idő, eredmény és kezelő szerepeljen. A teljes levelet ne másoljuk át a naplóba. Jogosulatlan küldés, téves hozzárendelés vagy adatvesztés esetén a gazda leállítja a feldolgozást, kézi listára vált, és egyezteti az utolsó sikeres ügy óta beérkezett tételeket. Újraindítás előtt ismételt próba és jóváhagyás szükséges.

## Átadás és havi támogatás

A 14. napon azonos összetételű mintán hasonlítsuk össze a kézi időt, a kivételeket, az újramunkát és a kimaradt ügyeket. Ha a helyettes önálló és az eredmény stabil, zárjuk le a projektet. Új, ismétlődő kivételekre egy csapatnál [Team](../retainerek/02-csapat.md), két csapatnál [Vállalati](../retainerek/03-vallalati.md) támogatás rendelhető. A [vezetői támogatás](../retainerek/01-vezetoi.md) döntési ügyekhez való. Mindhárom keret három hónapig tart, havi számlázással.
