# Workflow Design

**Welle Management Framework · 2 × 1 nap · 09:00–16:30 · 2–6 fő · 5–10 munkanap önálló próba · zárás után 30 nappal 45 perc kontroll**  
**Nettó programdíj · 1 190 000 Ft** · a teljes csoportra

| Magyarország · Ft | DE/AT · EUR | CH · CHF | USA · USD | Dubaj · AED |
|---:|---:|---:|---:|---:|
| 1 190 000 | 5 490 | 7 200 | 12 900 | 29 000 |

A külföldi összegek tesztárak. [Feltételek](../tervezett-szolgáltatási-csomagok.md) · [A módszer és a skillek](../skillek/README.md)

**Az oktató első lépése** · A résztvevőnek csak a kibontott indítócsomagot és az addig átadott iratokat tedd elérhetővé. A rövid P-számok az adott program kártyáira mutatnak. A kártya sorszáma azonosító, egy ellenőrzést több alkalommal is meg kell ismételni.

## Az üzleti helyzet és a határ

A Fenyves IT értékesítője elkészíti az ajánlatot (A), a csapatvezető ugyanazt az ügyet státusz szerint a heti riportba emeli (B). Az első nap végén mindkettőnek van működő változata. A zárás feltétele, hogy a helyettes az eredeti készítő segítsége nélkül végigvigye az új ügyet, kétszeres elszámolás nélkül. Az [AI for Managers](ai-for-managers.md) egyetlen feladatára akkor érdemes építeni ezt a programot, ha már ismert, melyik második csapat vagy szerep veszi át a kimenetet.

**Előzetes egyeztetés.** Egy héttel korábban kérj kitakart igényt, árlistát, aláírási szabályt, exportot és jóváhagyott heti riportot. A gazda válasszon külön új ügyet a zárópróbához. Két fő kölcsönösen helyettesíti egymást. Három főnél egy résztvevő a megfigyelő. Négy–nyolc főnél párhuzamos párokat alakíts, félidőben szerepcserével. A nyers exportot soha ne írják felül.

**Nyitómondat.** „Hol szerepel pénteken egy kiküldött ajánlat? Milyen dokumentumot kell látnom, hogy a szerződések közé tegyem?” Írasd le külön mindkét választ. Ha nincs folyamat, a P02 keressen heti dokumentumot és az azt felhasználó kimutatást, P03 pedig kérjen egy hibát, amely átjuthat egyikből a másikba. Ha 09:30-ig nincs ellenőrizhető ügy, indul a Fenyves IT.

## Az oktató induló készlete

- [Indítócsomag résztvevőknek](workflow-design-anyagok/resztvevoi-indulocsomag.zip) • Induláskor csak ezt küldd át.
- [Promptok és bemenetek](workflow-design-anyagok/promptok.md) • A P-kódok az időrendből megnyithatók.
- [Kitölthető munkalap](workflow-design-anyagok/munkalap.md) • Mindenki külön példányban dolgozzon.
- [Megoldások és értékelési szempontok](workflow-design-anyagok/oktatoi-kulcs.md) • Csak az oktatónak.

- [Köztes próbanapló](workflow-design-anyagok/probanaplo.csv) • Egy eset egy sor. Az időbe számíts bele minden javítást.

**A skillek használata.** Minden blokkban előbb a várt kimenetet mondasd el. A résztvevő válassza ki a kártyán megadott skillt, csatolja a felsorolt iratokat és adja meg a rövid kérést. Egyszerű chatben az azonos P-számú TXT tartalmazza a teljes utasítást és a kérést. A két módszer közül egyet használjatok. Az ellenőrzés új beszélgetésben menjen, a forrásokkal, az eredeti kéréssel, a feltételekkel és a tervezettel. A jóváhagyás emberi döntés. Semmit ne küldjetek ki.

**Sorrend.** Kontextus → szükség esetén feladatkeresés és célzott kérdések → szabályok tisztázása az iratokból → elfogadási feltételek → lépések → elkészítés → független ellenőrzés → egy hiba javítása és ellenpróba. A P02 és P03 helyét ismert feladatnál a kritikus kivételek feltárására használd.

## 1. nap · Ajánlat és heti riport egy ügyből

| Idő | Skill és prompt | Kiadandó irat | Oktatói lépés | Elvárt eredmény |
|---|---|---|---|---|
| 09:00–09:15 | [P01](workflow-design-anyagok/promptok.md#p01) `setup-workshop` | [D0](workflow-design-anyagok/indulas/D0.md), [D1](workflow-design-anyagok/indulas/D1.md) | Ki jogosult engedményt adni? Különítsétek el a levél és a heti jelentés címzettjét. | K és két felelős. |
| 09:15–09:30 | [P02](workflow-design-anyagok/promptok.md#p02) `business-wayfinder` → [P03](workflow-design-anyagok/promptok.md#p03) `grill-me` | — | Feladatkeresés vagy egy meglévő átadás vizsgálata. Melyik mező követi az ügyet? | Közös azonosító. |
| 09:30–10:00 | — | [D2](workflow-design-anyagok/indulas/D2.md) | Mérd az első ajánlatot kézzel, az ellenőrzéssel együtt. Mit ígérnél Rékának? | Kiinduló idő és levél. |
| 10:00–10:30 | — | [D3](workflow-design-anyagok/indulas/D3.md) | Másik résztvevő összesítse a heti állományt. Mi igazolja az eladást? | Kézi riport és vitatott sorok. |
| 10:30–10:45 | — | — | Szünet | — |
| 10:45–11:15 | [P04](workflow-design-anyagok/promptok.md#p04) `grill-workflow` → [P05](workflow-design-anyagok/promptok.md#p05) `to-brief` | — | Előbb az iratok alapján tisztázzátok a minimumot, majd írjátok le az elfogadási feltételeket. | A szabályai és jóváhagyó. |
| 11:15–11:45 | [P06](workflow-design-anyagok/promptok.md#p06) `to-tasks` → [P07](workflow-design-anyagok/promptok.md#p07) `draft-proposal` | — | Határozzátok meg a számítás sorrendjét. Készüljön belső lap és külön levél D2-re. | Első ajánlat. |
| 11:45–12:15 | [P08](workflow-design-anyagok/promptok.md#p08) `review-deliverable` | — | Másik pár számolja újra. Hol bizonyítható a kedvezmény? | Javított A, kézi számítással. |
| 12:15–13:15 | — | — | Ebéd | — |
| 13:15–13:40 | [P07](workflow-design-anyagok/promptok.md#p07) `draft-proposal` → [P08](workflow-design-anyagok/promptok.md#p08) `review-deliverable` | [D4](workflow-design-anyagok/kiadas/D4.md) | Mit írhatunk biztosan hiányzó leltárnál? A csoport kérjen további adatot. | Feltételes válasz. |
| 13:40–14:05 | [P07](workflow-design-anyagok/promptok.md#p07) `draft-proposal` → [P08](workflow-design-anyagok/promptok.md#p08) `review-deliverable` | [D5](workflow-design-anyagok/kiadas/D5.md) | Önállóan ellenőrizzék a minimum határát és az egyszeri díjat. | A sablon másik eseten. |
| 14:05–14:30 | [P09](workflow-design-anyagok/promptok.md#p09) `grill-workflow` → [P10](workflow-design-anyagok/promptok.md#p10) `to-brief` | — | A riport gazdája válassza szét az aláírt, kiküldött és elvesztett ügyet D0 és D3 alapján. | B feltételei. |
| 14:30–14:45 | [P11](workflow-design-anyagok/promptok.md#p11) `to-tasks` | — | A csapattárs írja fel, mikor nem mehet be egy sor a szerződésekhez. | B lépéslistája. |
| 14:45–15:00 | — | — | Szünet | — |
| 15:00–15:35 | [P12](workflow-design-anyagok/promptok.md#p12) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | — | Készítsetek riportot az eredeti D3-ból. A forrásból ellenőrizzétek a sorokat. | B első változata. |
| 15:35–16:00 | [P15](workflow-design-anyagok/promptok.md#p15) `review-deliverable` | — | Kössétek össze az IT-41 ajánlatot a riporttal. Hol kezdődne kettős elszámolás? | A és B egyeztetése. |
| 16:00–16:30 | [P16](workflow-design-anyagok/promptok.md#p16) `execute-task` | [K1](workflow-design-anyagok/kiadas/K1.md) | Ha hibáztatok, javítsátok a szabályt és ismételjétek meg. A helyettes az üres fájlokból induljon. | Próbaverzió és köztes felelős. |

## Az önálló hét

A nap végén add át a K1-et, ha az ügyfélnek nincs elegendő biztonságos saját ügye. A következő 5–10 munkanap során az értékesítő készítsen ajánlatot P07–P08-cal. A helyettes a megkapott azonosító, érték és státusz alapján végezze el a riportfrissítést P12–P13-mal. Utána külön körben ellenőrizzék a későbbi állapotváltozást P15-tel. A két ember egymástól függetlenül számoljon. A tulajdonos csak az első rögzített elakadás után segíthet.

Hozzanak vissza egy változatlan forrást, egy hibás és egy javított eredményt, valamint a két mért időt. A nézeteltérést szó szerint jegyezzék le. Saját ügy híján a K1 próbáját jelöljék szimulációnak. Ha elmaradt a próba, 09:00–09:20 között végezzétek el K1-et, a következő tíz percben P17-tel értékeljétek.

## 2. nap · Hibajavítás, helyettesítés és záróügy

| Idő | Skill és prompt | Kiadandó irat | Oktatói lépés | Elvárt eredmény |
|---|---|---|---|---|
| 09:00–09:30 | [P17](workflow-design-anyagok/promptok.md#p17) `measure-improve` | — | A helyettes mutassa meg egy köztes soron az első hibát és az iratot, amely bizonyítja. | Egy igazolt javítási cél. |
| 09:30–10:00 | [P12](workflow-design-anyagok/promptok.md#p12) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | [D6](workflow-design-anyagok/kiadas/D6.md) | Csak D0 és a független D6 maradjon. Pótolható-e az állapot emlékezetből? | Elkülönített hiány. |
| 10:00–10:30 | [P12](workflow-design-anyagok/promptok.md#p12) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | [D7](workflow-design-anyagok/kiadas/D7.md) | Állítsd vissza D3-at, D6-ot zárd ki. Kérdezd meg, hány ügy változott valójában. | Egyszeri átvezetés. |
| 10:30–10:45 | — | — | Szünet | — |
| 10:45–11:15 | [P16](workflow-design-anyagok/promptok.md#p16) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | — | Vizsgáljátok meg a hibás mintát a kulcsból. Kérj egyetlen javítást és D3-as ellenpróbát. | A korábbi helyes eredmény megmarad. |
| 11:15–11:45 | [P14](workflow-design-anyagok/promptok.md#p14) `build-a-skill` | — | Két sikeres riport után állandósítsátok a szabályokat saját skillben. Egyébként ismételjétek D6-ot. | Ügyadatmentes utasítás. |
| 11:45–12:15 | [P12](workflow-design-anyagok/promptok.md#p12) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` → [P15](workflow-design-anyagok/promptok.md#p15) `review-deliverable` | — | A helyettes készítse el B-t és igazolja A-val az összeget. Saját skill esetén P12 helyén fut. | Átadási lap. |
| 12:15–13:15 | — | — | Ebéd | — |
| 13:15–13:45 | [P07](workflow-design-anyagok/promptok.md#p07) `draft-proposal` → [P08](workflow-design-anyagok/promptok.md#p08) `review-deliverable` | [Z1](workflow-design-anyagok/kiadas/Z1.md) | Tiszta beszélgetés, csak D0, D1, üres sablon és új igény. Az oktató nem segít. | Új ajánlat és belső számítás. |
| 13:45–14:15 | [P12](workflow-design-anyagok/promptok.md#p12) `execute-task` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | [Z2](workflow-design-anyagok/kiadas/Z2.md) | D3 eredeti kivonatával induljatok. Válasszátok ki a megfelelő aláírást. | Új heti jelentés. |
| 14:15–14:45 | [P15](workflow-design-anyagok/promptok.md#p15) `review-deliverable` | — | Minden érték egyszer látszik? A másik pár ellenőrizze a forrásokat. Két főnél cseréljetek szerepet, háromnál a harmadik legyen az ellenőr. | Egyedi ügyek és ellenőrző összeg. |
| 14:45–15:00 | — | — | Szünet | — |
| 15:00–15:30 | [P16](workflow-design-anyagok/promptok.md#p16) `execute-task` → [P08](workflow-design-anyagok/promptok.md#p08) `review-deliverable` → [P13](workflow-design-anyagok/promptok.md#p13) `review-deliverable` | — | Egy hibát javítsatok, vagy adj új esetet a tartalékpróbából. Külön ellenőrizzétek az érintett ajánlatot P08-cal. | Hiba oka és ellenpróba. |
| 15:30–16:00 | [P18](workflow-design-anyagok/promptok.md#p18) `delegate-work` → [P15](workflow-design-anyagok/promptok.md#p15) `review-deliverable` | — | Az átadó készítse el P18-cal az útmutatót. A helyettes a saját gépén dolgozza fel az IT-51 ügyet, majd ellenőrizze P15-tel. A gazda hallgasson. | Segítségigény dokumentálva. |
| 16:00–16:30 | [P17](workflow-design-anyagok/promptok.md#p17) `measure-improve` | — | Jelöljétek ki az induló verziót, felelőst, mintavételt és a harmincadik napot. | Két külön használati döntés. |

**IT-51 · oktatói kiadás 15:30-kor.** Első üzenetként csak ennyit adj át. „Új, üres hét. IT-51, 22 eszköz, egy év, listaáron. A levél kiküldve.” A mentett változat után következik az új adat. „Az M-151 aláírt megrendelésről azonos tartalmú értesítés érkezett kétszer.”

## Ha elakadtok

Ha nincs idő saját skillt létrehozni, a P12 szövege és a B-brief együtt marad a sablon. Ha a riport hibás, egyeztessetek azonosítónként, és csak utána nézzétek a végösszeget.

Ha a belépés nem működik, papíron is hasonlítsátok össze az oktatói kulcs hibás mintáját a forrásával. A kimaradt gépi próbát jelöljétek és pótoljátok. Csúszáskor rövidítsd a közös bemutatást, az önálló próbát tartsd meg.

## Zárónap +30 nap · Két külön döntés

Javasolt 45 perc. Első 10 percben használat és esetszám A-ra és B-re. Utána 15 perc az ajánlati eltérésekre és 15 perc a státuszhibákra [P17](workflow-design-anyagok/promptok.md#p17) segítségével. Az utolsó 5 percben mindkét gazda jelölje meg, mit tart meg, javít vagy állít le. Rögzítsétek a verziókat és a következő ellenőrzést.

Az árban foglalt utánkövetés lezárása után, konkrét javítási igénynél javasolható a [Csapat AI-támogatás](../retainerek/02-csapat.md) csomag. Két érintett csapat esetén szóba jöhet a [Vállalati AI-partner](../retainerek/03-vallalati.md) csomag is.

Az árban szereplő kontroll egyetlen egyeztetés a napló alapján.  A kontrollhoz használd a [measure-improve](../skillek/sajat/measure-improve/SKILL.md) skillt. A helyettesnek szánt átadást a [delegate-work](../skillek/sajat/delegate-work/SKILL.md) alapján véglegesítsd.
