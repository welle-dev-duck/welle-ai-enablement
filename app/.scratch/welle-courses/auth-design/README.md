# Welle · Belépés és meghívók

[Interaktív látványterv megnyitása](index.html)

A **Tervek** gombbal 30 nézet közül lehet választani. A bal és jobb nyíl végigléptet a változatokon. A gombok helyi mintanézeteket nyitnak, az adatok rögzített példák. A terv nem kér be adatot, nem küld e-mailt és nem módosít fiókot. A tervválasztó, a sorszám és az alsó léptetősáv csak a bemutató része.

## Miért tér el a belépés a főoldaltól?

Az áttekintés alapja a megadott képernyőkép, a Next.js útvonalak és a hozzájuk tartozó komponensek forrása. A látványterveket böngészőben ellenőriztem. Az éles hitelesítés állapotait nem jártam végig valódi fiókkal.

- Az [auth elrendezés](../../../apps/web/src/app/%28account%29/auth/layout.tsx) a `ThemeScope` beállítását követi. A képen a [fiókoldalak sötét palettája](../../../apps/web/src/app/%28account%29/globals.css) látszik, amelynek háttere #18231e. A kék illusztrációs terület közben világos marad.
- Az [EntryShell](../../../apps/web/src/features/auth/client/components/entry-shell.css) fejlécének saját 5 vw oldalsó térköze és 92 px minimális magassága van. A történetpanel 24 px-re kezdődik, az űrlap legfeljebb 390 px széles. A két egyenlő oszlop nagy kijelzőn sok üres helyet hagy.
- A [fiókoldali logó](../../../apps/web/src/components/brand.tsx) felirata 19 px. A link relatív gyökérre mutat, így az auth aldomainen a [proxy](../../../apps/web/src/proxy.ts) ismét a belépésre küld. A végleges logó célja a közös `homeUrl`. A fejlécbe nem kerül külön Főoldal menüpont.
- Az Albert és az Instrument már rendelkezésre áll. A különbséget a kis címméret, a csupa nagybetűs monospace címkék, a szolgáltatói gombok 12 px-es szövege és a külön felületstílus okozza.

## Közvetlenül érintett oldalak

| Útvonal és tervek | Jelenlegi eltérés | Javasolt megoldás |
| --- | --- | --- |
| [01–03 · Belépés](index.html#belepes) · `/auth/sign-in` | Az Apple és a Google gombjai megelőzik az e-mailt. Az adatkezelési és használati feltételek szövege nem kattintható. | Az e-mailes út az elsődleges. A másik két lehetőség egyenrangú másodlagos gombot kap. A két dokumentum külön linkről érhető el. A címformátum és a küldés hibája a mezőnél látszik. |
| [04–06 · Kód](index.html#kod) · ugyanazon az oldalon | A kód és a küldési hiba különböző felületen jelenhet meg. | A célcím végig látszik. Hat számjegy, egyetlen beilleszthető mező, helyben látható hiba, címcsere és újraküldés. A 60 másodperces várakozás a jelenlegi szabályt követi. |
| [07–08 · Megszakítás](index.html#kulso) · `?error=…`, `?reauth=1` | A visszatérő felhasználó általános belépési címet lát, a szolgáltatói hiba rövid értesítésben jelenik meg. | Tartós magyarázat és egyértelmű következő művelet. A visszatérési cél, a meghívó és az újbóli azonosítás jelzése végig megmarad. |
| [09–12 · Meghívó belépés előtt](index.html#meghivo) · `/auth/invitation/[id]` és `/auth/sign-in?invitation=…` | A meghívó külön kártyából indítja a közös űrlapot. A felhasználó könnyen elveszítheti a meghívás összefüggését. | Megmarad a meghívóhoz kapcsolódó út. A cím és a kód lépése után a csatlakozás következik. A szervezet adatai csak az ellenőrzés után jelennek meg. |
| [13–17 · Meghívó belépés után](index.html#csatlakozas) · `/auth/invitation/[id]` | A hibás azonosító, betöltési hiba és másik fiók eltérő megjelenítést kap. A csatlakozás könnyen összetéveszthető a kurzus aktiválásával. | Külön betöltés, elfogadás, névpótlás, fiókváltás és érvénytelen link. A meghívó neve, a szerepkör és a csapattagság hatása a döntés előtt olvasható. A hiba csak biztosan ismert okot állít. |
| [18–20 · Továbbítás](index.html#atadas) · `/auth/course-return` | A közös történetpanel mellett egy állapotsor vagy egyetlen újrabelépési link jelenik meg. | Rövid, célhoz igazított állapotjelzés. Sikertelen átadásnál [újrabelépési lehetőség](index.html#atadas-hiba). Az átadás továbbra is automatikus, a bemutató csak szemlélteti. |

A bejelentkezést és az első fióklétrehozást ugyanaz a [SignInForm](../../../apps/web/src/features/auth/client/components/sign-in-form.tsx) kezeli. Külön regisztrációs vagy jelszó-visszaállítási oldal nincs a három auth útvonal között. A [meghívó](../../../apps/web/src/features/organization/client/components/invitation-response.tsx) elfogadása a kurzusos ágon a csapatoldalra, elutasítása a tanulmányokhoz vezet. A munkaterületen más az átirányítás, ezt az átültetéskor meg kell őrizni.

## Kapcsolódó felületek

| Terv | Hol jelenik meg és mi változna |
| --- | --- |
| [21 · Oldalhiba](index.html#oldalhiba) | `(account)/error.tsx` az általános hibát külön értesítésben és címben is kiírja. Egyetlen érthető hiba és újrapróbálkozás elég. |
| [22–23 · Csapatválasztás és létrehozás](index.html#csapat-nelkul) | `/app` szervezet nélkül a [NoOrganization](../../../apps/web/src/features/organization/client/components/no-organization.tsx) nézetet használja, ugyanazzal az EntryShell-lel. A függő meghívó és az új csapat létrehozása külön lépés. Az `/app?invitation=…` közvetlenül is használhatja az InvitationResponse komponenst. |
| [24 · Profil](index.html#profil) | `/profile` és `/app/settings/profile` közös űrlap, eltérő külső elrendezéssel. A személyes fiók képernyőjén megmarad a visszaút a tanulmányokhoz. A terv az űrlap tartalmát mutatja. |
| [25–28 · Címcsere](index.html#csere) | `/settings` és `/app/settings/account` közös AccountForm. Az azonosítómező a belépésnél is használt EmailOtpField. A jelenlegi, majd az új cím megerősítése külön címet kap. A második ellenőrzés újrakezdhető. |
| [29–30 · Jogi hivatkozások](index.html#feltetelek) | `/terms` és `/privacy` a [LegalShell](../../../apps/web/src/features/marketing/server/components/legal-shell.tsx) eltérő fejlécét használja. Az olvasási szélesség maradhat szűkebb, a logó és a konténer igazodjon a főoldalhoz. A terv a visszautat mutatja, a dokumentumok szövegét nem módosítja. |

A `/session` technikai POST-végpont, nincs önálló felülete. A kijelentkezés menüművelet. A `/redeem/[link]` kurzusaktiválás, saját kurzusoldali megjelenéssel és belépés utáni visszatéréssel. A `/app/onboarding` üzleti adatokhoz tartozó folyamat. Ezekhez nem készült új belépési oldal.

## Megvalósítási terv

1. **Közös keret.** A [site-frame.css](../../../apps/web/src/app/site-frame.css) adja a legfeljebb 1510 px széles konténert, a reszponzív margókat és a logót. A belépés világos palettája legyen helyi. A munkaterületen kiválasztott világos, sötét vagy rendszerbeállítás változatlan maradjon.
2. **Felépítés.** A bal oldalon az eredeti Welle madár és az „AI a napi munkában” cím áll. A jobb oldali fehér űrlap legfeljebb 575 px széles. 850 px-ig eltűnik az illusztráció, 560 px-ig az űrlap közvetlenül a világos háttérre kerül. A CTA gombok legalább 50 px magasak. A prototípusban állóképként megjelenített mezők helyére a meglévő űrlapvezérlők kerüljenek.
3. **Működés.** A belépési, meghívási és visszatérési logika maradjon meg. A kód beilleszthető és automatikusan kitölthető legyen. A hibát a mezővel össze kell kapcsolni. A fókusz lépésváltáskor az új címen vagy a javítandó mezőn legyen. Az átirányítást a képernyőolvasó is jelezze.
4. **Ellenőrzés.** Világos és sötét rendszerbeállítás mellett is hasonlítsuk össze a fejléceket. Próbáljuk ki a megszakított Apple- és Google-belépést, a hibás kódot, a fiókváltást, a meghívó elfogadását és elutasítását, az e-mail-cserét és a visszatérést a korábbi leckéhez. Az aktív felületen ezek az ellenőrzések az átültetés után szükségesek.
