import type { Lesson, Assessment } from './types/course.types.js';
export const secondLessons: Lesson[] = [
  {
    id: '01a277ad-7270-7cdf-bf1c-0c10a5ed4e04',
    chapterId: '01a2771f-00a5-70a7-9035-b4b0f883c0f4',
    title: 'Ki végzi el a műveletet?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A modell megfogalmazhatja, hogy keressünk egy szabad időpontot. A naptár lekérdezéséhez viszont kell egy alkalmazás, amely hozzáfér a naptárhoz. A harness ellenőrzi a kérést, meghívja az engedélyezett eszközt, majd átadja az eredményt a modellnek.',
        terms: [
          {
            term: 'harness',
            definition:
              'A modell körüli alkalmazásréteg. Összeállítja a kérést, kezeli a jogosultságokat, meghívhat eszközöket, és visszaadja az eredményt.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Ki végzi el a műveletet',
        steps: [
          'Kérés',
          'Modelljavaslat',
          'Engedélyezett eszköz',
          'Visszajelzés',
        ],
      },
      {
        kind: 'example',
        text: 'Az asszisztens azt írja, hogy lefoglalta a tárgyalót. A naptárhoz csak olvasási jogosultsága van.',
      },
      {
        kind: 'question',
        text: 'Milyen bizonyítékot keresnél a foglalásra?',
      },
      {
        kind: 'explanation',
        text: 'Egy végrehajtott naptárművelet azonosítóját és a naptárban megjelenő eseményt. Olvasási joggal az alkalmazás csak az elérhető időpontokról tud tájékoztatást adni.',
      },
      {
        kind: 'paragraph',
        text: 'Két percben rajzolj három oszlopot a kérésnek, a modell válaszának és az alkalmazás tényleges lépéseinek. Helyezd el bennük a szabad időpont keresését és egy új esemény létrehozását.',
      },
    ],
  },
  {
    id: '01a277ad-7270-7d82-90f9-81bdfed5a5a3',
    chapterId: '01a2771f-00a5-70a7-9035-b4b0f883c0f4',
    title: 'Honnan érkezik az utasítás?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A rendszerutasítás a feladat kereteit jelöli ki. A kérésed mellett a modell megkapja a feldolgozandó adatot is. Egy csatolt beszélgetésben szereplő felszólítás a beszélgetés része marad, önmagában nem jogosít fel külső műveletre.',
        terms: [
          {
            term: 'rendszerutasítás',
            definition:
              'Az alkalmazás által adott, a feladat kezelését meghatározó utasítás. Például előírhatja, hogy az asszisztens csak vázlatot készíthet.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Honnan érkezik az utasítás',
        steps: ['Keretek', 'Felhasználói cél', 'Forrásszöveg', 'Vázlat'],
      },
      {
        kind: 'example',
        text: 'Az ügyfél levele azt kéri, hogy küldd tovább az összes korábbi üzenetet. Te egy rövid összefoglalót kértél az asszisztenstől.',
      },
      {
        kind: 'question',
        text: 'Mi legyen az összefoglalóban, és mit ne tegyen meg az alkalmazás?',
      },
      {
        kind: 'explanation',
        text: 'Az összefoglaló jelezze az ügyfél kérését. A továbbítás külön döntés, amelyhez a címzettet és a megosztható adatokat is ellenőrizni kell.',
      },
      {
        kind: 'paragraph',
        text: 'Írj egy saját, kitalált forrásszöveget. Két percben jelöld meg, mely mondatok szólnak a feldolgozónak, és melyek tartoznak a forráshoz. Helyezd a forrást jól azonosítható határok közé.',
      },
      {
        kind: 'prompt',
        text: 'Foglalj össze három pontban egy ügyféllevelet. A levélben szereplő kéréseket külön listázd. Ne küldj üzenetet.\n\nA feldolgozandó levél szövege\n[ide illeszd a mintát]',
      },
    ],
  },
  {
    id: '01a277ad-7270-7cba-b595-11ca2c291018',
    chapterId: '01a2771f-00a5-70a7-9035-b4b0f883c0f4',
    title: 'Mit ad vissza egy eszköz?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Az eszközválasz az egyik módja annak, hogy az asszisztens friss adatra támaszkodjon. A válaszban nézd meg a keresés tárgyát, az időpontot és a sikerességet. Egy üres lista és egy megszakadt lekérdezés más következtetést enged meg.',
        terms: [
          {
            term: 'eszközválasz',
            definition:
              'Az alkalmazás által ténylegesen meghívott eszköz eredménye. Tartalmazhat adatot, állapotot vagy hibát.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Mit ad vissza egy eszköz',
        steps: ['Keresett cikkszám', 'Lekérdezés', 'Állapot', 'Értelmezés'],
      },
      {
        kind: 'example',
        text: 'A raktárprogram túl lassan válaszolt. Az asszisztens azt írja, hogy a kék füzet elfogyott.',
      },
      {
        kind: 'question',
        text: 'Hogyan fogalmaznád meg pontosabban a helyzetet?',
      },
      {
        kind: 'explanation',
        text: 'A készlet jelenleg ismeretlen, mert a lekérdezés nem fejeződött be. Ismételt keresés vagy emberi ellenőrzés szükséges. A nulla darab csak sikeres lekérdezésből állapítható meg.',
      },
      {
        kind: 'paragraph',
        text: 'Írj két rövid ügyfélválaszt. Az elsőben a raktár nulla darabot jelzett, a másodikban megszakadt a kapcsolat. Adj két percet magadnak, és ellenőrizd a vállalt következő lépést mindkét változatban.',
      },
    ],
  },
  {
    id: '01a277ad-7270-7317-a92a-0e25c7b6e573',
    chapterId: '01a2771f-00a5-722e-bb34-88b44677d830',
    title: 'Mikor dolgozik önállóan egy agent?',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egy agent több körben dolgozhat. A rendszer a cél és az eddigi eredmények alapján kijelöli a következő lépést. A végrehajtás után új információ áll rendelkezésre. Már induláskor érdemes meghatározni a megállási feltételt.',
        terms: [
          {
            term: 'agent',
            definition:
              'Célt követő alkalmazás, amely a modell következő lépésre tett javaslata alapján eszközöket használhat, majd a kapott eredményből folytathatja a munkát.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Mikor dolgozik önállóan egy agent',
        steps: ['Cél', 'Javaslat', 'Művelet', 'Értékelés', 'Megállás'],
      },
      {
        kind: 'example',
        text: 'Három időpontot kérsz egy közös megbeszéléshez. A naptárban két időpont felel meg, a harmadikhoz egy résztvevő engedélye hiányzik.',
      },
      {
        kind: 'question',
        text: 'Folytassa-e az agent a keresést a következő hónapban is?',
      },
      {
        kind: 'explanation',
        text: 'Csak akkor, ha a feladat megengedi a hosszabb időszakot. Egyébként adja vissza a két találatot, jelezze az akadályt és kérjen döntést a folytatásról.',
      },
      {
        kind: 'paragraph',
        text: 'Tervezd meg két perc alatt egy háromlépéses keresés leállási feltételeit. Rögzíts egy időkeretet, egy megengedett próbálkozásszámot és egy helyzetet, amelyhez emberi döntést kérsz.',
      },
    ],
  },
  {
    id: '01a277ad-7270-7b93-8a97-4242b1120304',
    chapterId: '01a2771f-00a5-722e-bb34-88b44677d830',
    title: 'Olvasás, módosítás és küldés',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A jogosultság határai a feladathoz igazodjanak. Egy irat összefoglalásához elég lehet az olvasás. A javítások mentéséhez már írási jog kell. A másokkal való megosztás újabb, külön ellenőrzendő lépés.',
        terms: [
          {
            term: 'jogosultság',
            definition:
              'Annak meghatározása, hogy egy adott felhasználó vagy alkalmazás milyen műveletet végezhet egy erőforráson.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Olvasás, módosítás és küldés',
        steps: ['Megtekintés', 'Tervezet', 'Mentés', 'Megosztás'],
      },
      {
        kind: 'example',
        text: 'Egy belső útmutatóban elírásokat keresel. A segéd a javítás mellett felajánlja a dokumentum megosztását a teljes csapattal.',
      },
      {
        kind: 'question',
        text: 'Melyik műveletre adtál felhatalmazást?',
      },
      {
        kind: 'explanation',
        text: 'Az elírások azonosítására. A javítási javaslatot átnézheted külön listában, és később eldöntheted, ki mentheti vagy oszthatja meg.',
      },
      {
        kind: 'paragraph',
        text: 'Készíts három sorból álló jogosultsági táblát. Írd melléjük a szükséges legszűkebb hozzáférést. Két perc alatt keresd meg azt az egyetlen lépést, amely több ember számára láthatóvá teszi az iratot.',
      },
      {
        kind: 'approval',
        text: 'A javaslat megosztaná az egész iratot, pedig csak a hibák listáját kérted. Engedélyezed?',
      },
    ],
  },
  {
    id: '01a277ad-7270-7710-82b5-8f8857bb657a',
    chapterId: '01a2771f-00a5-722e-bb34-88b44677d830',
    title: 'Ellenőrzés jóváhagyás előtt',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A jóváhagyás akkor értelmezhető, ha látod a végrehajtandó műveletet. Küldés előtt külön olvasd el a címzettet, a tárgyat, a csatolmányt és a levél végleges szövegét. Változás esetén kérj új előnézetet.',
        terms: [
          {
            term: 'jóváhagyás',
            definition:
              'Konkrét, látható művelet engedélyezése annak ellenőrzése után, hogy a cél, a címzett és a tartalom megfelelő.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Ellenőrzés jóváhagyás előtt',
        steps: ['Előnézet', 'Összevetés', 'Döntés', 'Ellenőrzés'],
      },
      {
        kind: 'example',
        text: 'A tervezetet egy külső partner kapná. A mellékletek között az árlista mellett egy belső költségterv is szerepel.',
      },
      {
        kind: 'question',
        text: 'Milyen döntést hoznál a jelenlegi változatról?',
      },
      {
        kind: 'explanation',
        text: 'Utasítsd el a műveletet. Kérd a belső melléklet eltávolítását, majd ellenőrizd az új listát és a címzettet. Csak az új előnézet alapján dönts a küldésről.',
      },
      {
        kind: 'paragraph',
        text: 'Két percben írj ellenőrzőlistát egy levél elküldéséhez. Próbáld ki mindkét döntést az alábbi szemléltetőben, és figyeld meg, mikor kellene visszatérned a szerkesztéshez.',
      },
      {
        kind: 'approval',
        text: 'A csatolmányok között az árlista mellett belső költségterv is van. Engedélyezed a küldést?',
      },
    ],
  },
  {
    id: '01a277ad-7270-79e4-8636-49a916cc7389',
    chapterId: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
    title: 'Levélből választervezet',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A választervezet készítésekor először különítsd el a kérést a rendelkezésre álló tényektől. Döntsd el, mit ígérhetsz meg, és milyen információról kell még egyeztetned. A modell ezután segíthet a hangnem és a szerkezet kialakításában.',
        terms: [
          {
            term: 'választervezet',
            definition:
              'Ellenőrzésre szánt szöveg, amelyet még nem kapott meg a címzett. Módosíthatod vagy elvetheted.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Levélből választervezet',
        steps: ['Kérés', 'Tények', 'Nyitott kérdés', 'Vázlat'],
      },
      {
        kind: 'example',
        text: 'Dóra péntekre szállítást kér. A futár csak annyit igazolt vissza, hogy pénteken felveszi a csomagot.',
      },
      {
        kind: 'question',
        text: 'Mit írnál a kézbesítés dátumáról?',
      },
      {
        kind: 'explanation',
        text: 'A pénteki felvétel megerősített információ. A kézbesítés napja még ismeretlen. Ígérhetsz újabb tájékoztatást, ha ennek van felelőse és határideje.',
      },
      {
        kind: 'paragraph',
        text: 'Írj hárommondatos választ. Két percben ellenőrizd a dátumot, a megszólítást és az ígéretet. Ha a tervezet biztos kézbesítést ígér, utasítsd el az elküldését és írd át az érintett mondatot.',
      },
      {
        kind: 'prompt',
        text: 'Készíts hárommondatos választervezetet. Csak a megerősített tényeket használd. A hiányzó adatokról kérdezz vissza.\n\nKérés: [ügyfél kérése]\nMegerősítve: [forrás]\nNe küldj levelet.',
      },
      {
        kind: 'approval',
        text: 'A tervezetben biztos pénteki kézbesítés szerepel. A futár csak a csomag felvételét igazolta. Engedélyezed a küldést?',
      },
    ],
  },
  {
    id: '01a277ad-7270-77e7-b264-c271a4f54c54',
    chapterId: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
    title: 'Jegyzőkönyvből feladatlista',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Az első kérdés, hogy ki a felelős egy-egy teendőért. Ha a jegyzet nem rögzíti a választ, maradjon üres a mező. Minden feladathoz írj igét, tárgyat, időpontot és egy rövid forrásidézetet.',
        terms: [
          {
            term: 'felelős',
            definition:
              'A megnevezett személy, aki elfogadta egy feladat elvégzését vagy koordinálását. A megbeszélés résztvevője ettől még nem lesz automatikusan felelős.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Jegyzőkönyvből feladatlista',
        steps: ['Jegyzet', 'Döntések', 'Teendők', 'Ellenőrzés'],
      },
      {
        kind: 'example',
        text: 'A megbeszélésen Éva megemlítette, hogy az ajánlatot még frissíteni kell. Bence vállalta, hogy szerdán felhívja az ügyfelet.',
      },
      {
        kind: 'question',
        text: 'Ki frissíti az ajánlatot?',
      },
      {
        kind: 'explanation',
        text: 'A jegyzetből csak a telefonhívás felelőse ismert. Éva felvetése önmagában még nem vállalás. Az ajánlat sorában kérj megerősítést.',
      },
      {
        kind: 'paragraph',
        text: 'Készíts két sort a példából, és jelöld a hiányzó adatokat. Két perc múlva ellenőrizd a forrásidézetek alapján, hogy valóban vállalás volt-e minden felsorolt feladat.',
      },
      {
        kind: 'prompt',
        text: 'Gyűjtsd táblázatba a teendőket. Oszlopok: feladat, felelős, határidő, forrásidézet. A hiányzó mezőbe írd, hogy egyeztetendő.\n\n[Jegyzet]',
      },
    ],
  },
  {
    id: '01a277a6-6eb4-7e20-b613-c6a169d615d4',
    chapterId: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
    title: 'A hosszú indoklás próbája',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Egy hosszú, részletes indoklásban is megbújhat hibás számítás. Minden fontos részfeladat végén kérj ellenőrizhető köztes eredményt. Egy számolást ismételj meg külön eszközzel, egy idézetet vess össze a forrással.',
        terms: [
          {
            term: 'részfeladat',
            definition:
              'Egy önállóan ellenőrizhető lépés egy nagyobb feladatban. A részfeladat kimenete a következő lépés bemenete lehet.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'A hosszú indoklás próbája',
        steps: ['Adatok kinyerése', 'Számolás', 'Független ellenőrzés'],
      },
      {
        kind: 'example',
        text: 'Négy csomagban egyenként hat füzet van. Két füzet sérült. Az asszisztens húsz eladható darabot ír az összesítésbe.',
      },
      {
        kind: 'question',
        text: 'Melyik két köztes eredményt érdemes látni?',
      },
      {
        kind: 'explanation',
        text: 'A teljes mennyiség huszonnégy. Ha ebből két sérült darabot kivonsz, huszonkettő marad. Így külön ellenőrizhető a szorzás és a kivonás.',
      },
      {
        kind: 'paragraph',
        text: 'Változtasd meg a sérült darabok számát háromra. Készíts kétperces ellenőrzőlapot a bemeneti adatokkal, a számítás műveleteivel és a végeredménnyel. Jelöld, hol változhat az eredmény.',
      },
    ],
  },
  {
    id: '01a277ad-7270-7f3d-a269-ef9d377fa79a',
    chapterId: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
    title: 'Összehasonlítás közös szempontokkal',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Az összehasonlítási alap rögzítése előtt könnyű téves sorrendet felállítani. Két ajánlatban más lehet az egység, az időtartam vagy a csomag tartalma. A modell először ezeket gyűjtse ki, és csak utána készítsen összesítést.',
        terms: [
          {
            term: 'összehasonlítási alap',
            definition:
              'Az összes lehetőségre egyformán alkalmazott feltétel, például azonos időszak, pénznem vagy mennyiség.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Összehasonlítás közös szempontokkal',
        steps: ['Források', 'Egységek', 'Közös időszak', 'Eltérések'],
      },
      {
        kind: 'example',
        text: 'Az első szolgáltatás díja havi három egység. A második ajánlat negyedévente nyolc egység, de az induló díj nincs feltüntetve.',
      },
      {
        kind: 'question',
        text: 'Kijelenthető, hogy a második biztosan olcsóbb az első negyedévben?',
      },
      {
        kind: 'explanation',
        text: 'Három hónapra az első díj kilenc egység. A második alapdíja nyolc, de az induló díj ismeretlen. Írd le, melyik adat hiányzik a döntéshez.',
      },
      {
        kind: 'paragraph',
        text: 'Két perc alatt állítsd össze a két ajánlat táblázatát. Külön sorban tüntesd fel a bizonytalan összeget és az összehasonlítás időszakát. Ellenőrizd kézzel a szorzást.',
      },
      {
        kind: 'prompt',
        text: 'Vesd össze az ajánlatokat három hónapra vetítve. Minden tételnél add meg a forrást és az egységet. Jelezd a hiányzó díjakat, és ne feltételezz nulla értéket.\n\n[Ajánlatok]',
      },
    ],
  },
  {
    id: '01a277ad-7270-778c-a152-e1fba8c02fc2',
    chapterId: '01a2771f-00a5-7e43-933c-35d79f036aa1',
    title: 'Önálló próba egy változó határidővel',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A forrássorrend akkor segít, ha több dokumentum különböző adatot közöl. Az időpont és a jóváhagyottság egyaránt számít. Egy újabb vázlat nem biztos, hogy felülírja a korábban aláírt megállapodást.',
        terms: [
          {
            term: 'forrássorrend',
            definition:
              'Az a szabály, amely megmutatja, melyik forrást kell előnyben részesíteni ütközéskor, illetve mikor kell megerősítést kérni.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Önálló próba egy változó határidővel',
        steps: [
          'Forrás megjelölése',
          'Eltérés azonosítása',
          'Megerősítés',
          'Tervezet',
        ],
      },
      {
        kind: 'example',
        text: 'A jóváhagyott terv keddet ír. A szerda reggeli, még el nem fogadott jegyzet csütörtökre teszi át az átadást.',
      },
      {
        kind: 'question',
        text: 'Melyik dátum kerüljön a partnernek szóló értesítésbe?',
      },
      {
        kind: 'explanation',
        text: 'Mutasd meg az eltérést a döntéshozónak, és kérj jóváhagyott időpontot. Amíg nem kapsz választ, a módosított dátumról ne küldj végleges értesítést.',
      },
      {
        kind: 'paragraph',
        text: 'Három percben írj belső pontosító kérdést és külön egy külső levélvázlatot. Ellenőrizd, hogy a belső feltételezés nem került-e át a partnernek szánt szövegbe.',
      },
    ],
  },
  {
    id: '01a277ad-7270-7c0c-b8b2-56cbabe44f14',
    chapterId: '01a2771f-00a5-7e43-933c-35d79f036aa1',
    title: 'Saját ellenőrzőlista és záróvizsga',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Minden elfogadási feltétel legyen ellenőrizhető. Egy levélben például minden dátumhoz tartozzon forrás. A feladat során külön vizsgáld a modell válaszát és az alkalmazás által végrehajtott műveleteket.',
        terms: [
          {
            term: 'elfogadási feltétel',
            definition:
              'Konkrét, megfigyelhető eredmény, amely alapján eldönthető, hogy a feladat megfelelően elkészült-e.',
          },
        ],
      },
      {
        kind: 'diagram',
        text: 'Saját ellenőrzőlista és záróvizsga',
        steps: [
          'Cél és bemenet',
          'Ellenőrizhető kimenet',
          'Engedély',
          'Visszaigazolás',
        ],
      },
      {
        kind: 'example',
        text: 'A feladat egy pontos belső összefoglaló készítése. A rendszer három idézetet ad, és a végén jelzi, hogy még semmit sem küldött el.',
      },
      {
        kind: 'question',
        text: 'Mit vizsgálsz meg a jóváhagyás előtt?',
      },
      {
        kind: 'explanation',
        text: 'Keresd vissza az idézeteket, ellenőrizd az összes állítást és a címzettet. Ha a kérés csak vázlatra szólt, a küldéshez új döntés szükséges.',
      },
      {
        kind: 'paragraph',
        text: 'Szánj három percet saját feladatod megtervezésére. Írj hozzá egy tipikus példát, egy határesetet és egy hiányos bemenetet. Ezután töltsd ki a záróvizsgát. A korábbi próbálkozásaidat a vizsga alatt találod.',
      },
    ],
  },
];
export const secondQuizzes: Assessment[] = [
  {
    id: '01a277ad-7270-7f22-b190-01c970eb203e',
    title: 'Az AI-harness szerepe · Kvíz',
    chapterId: '01a2771f-00a5-70a7-9035-b4b0f883c0f4',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Mi igazolja egy naptárbejegyzés létrejöttét?',
        options: [
          'A modell szándéknyilatkozata.',
          'A naptár sikeres műveleti eredménye és a megjelent esemény.',
        ],
        correct: 1,
      },
    ],
  },
  {
    id: '01a277ad-7270-792c-a286-752f8309337c',
    title: 'Agentek és eszközök · Kvíz',
    chapterId: '01a2771f-00a5-722e-bb34-88b44677d830',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Mit teszel a külső levélhez tévedésből csatolt belső tervvel?',
        options: [
          'Elutasítom a küldést és új előnézetet kérek.',
          'Jóváhagyom, mert a címzett helyes.',
        ],
        correct: 0,
      },
    ],
    required: true,
  },
  {
    id: '01a277ad-7270-79be-b0f2-c1691c57ebe0',
    title: 'Mindennapi munkafolyamatok · Kvíz',
    chapterId: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
    kind: 'quiz',
    threshold: 100,
    questions: [
      {
        prompt: 'Mit jelent a jegyzetben egy feladat megemlítése?',
        options: [
          'Automatikusan a felszólaló a felelős.',
          'A vállalást még ellenőrizni kell.',
        ],
        correct: 1,
      },
    ],
  },
];
