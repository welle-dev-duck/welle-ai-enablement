# AI for Managers · 10 promptkártya

A [munkalapon](munkalap.md) válassz egy helyzetet, vagy hozd a saját ügyedet. D0–D2 a kiinduló ügy, D3 a később kapott frissítés. Önálló próbán a Z1 és Z2 tényadatait használd a korábbi ügy számai és szereplői helyett.

A skillt a kártyán megadott időben hívd meg, majd add meg a bemenetet és a kérést. Egyszerű chatben az indítócsomag azonos P-számú TXT-fájlját másold be. Új ügyben a saját forrásaidat használd. P02 és P03 csak nyitott témánál szükséges.

<a id="p01"></a>

## P01 · setup-workshop

**09:00** · [setup-workshop](../../skillek/sajat/setup-workshop/SKILL.md)

**Bemenet.** D0

```text
Rögzítsd a választott vezetői feladat célját, címzettjét, felhasználható forrásait és a jóváhagyási határt. Nyitott témánál a szerepkörömmel kezdj.
```

**Továbblépés.** Ismerjük a hatáskört, vagy megneveztük, kivel kell tisztázni.

<a id="p02"></a>

## P02 · business-wayfinder

**09:15** · [business-wayfinder](../../skillek/sajat/business-wayfinder/SKILL.md)

**Bemenet.** Három heti teendő

```text
Kérdezz rá a gyakoriságra, a jellemző hibára és a forrásokra. Javasolj egy ma ellenőrizhető feladatot, majd várj a választásomra.
```

**Továbblépés.** Megnevezhető az utolsó elfogadott eredmény.

<a id="p03"></a>

## P03 · grill-me

**09:25** · [grill-me](../../skillek/forrasok/mattpocock/skills/productivity/grill-me/SKILL.md)

**Bemenet.** Kiválasztott feladat

```text
Kérdezz rá, mitől tűnhet helyesnek egy hibás eredmény, és mikor tilos véglegesíteni. Várj a válaszaimra.
```

**Továbblépés.** Van ellenpélda és megállási feltétel.

<a id="p04"></a>

## P04 · grill-workflow

**10:00** · [grill-workflow](../../skillek/sajat/grill-workflow/SKILL.md)

**Bemenet.** D0, D1, D2

```text
Tárd fel a feladat szabályait egy konkrét ügyön. Mi bizonyított és mi hiányzik? Egyszerre egy kérdést tegyél fel. Kimutatásnál tisztázd a nevezőt és az ismeretlen kódokat is.
```

**Továbblépés.** Kiderül, kitől kell igazolást kérni.

<a id="p05"></a>

## P05 · to-brief

**10:45** · [to-brief](../../skillek/sajat/to-brief/SKILL.md)

**Bemenet.** D0 és tisztázott szabályok

```text
Készíts rövid feladatleírást a cél, a források és az átadandó eredmény alapján. Adj ellenőrizhető feltételt a szokásos és a hiányos esetre is.
```

**Továbblépés.** Az elfogadás és a megállás külön tesztelhető.

<a id="p06"></a>

## P06 · to-tasks

**11:10** · [to-tasks](../../skillek/sajat/to-tasks/SKILL.md)

**Bemenet.** Elfogadott leírás

```text
Bontsd a feladatot előkészítésre, végrehajtásra, ellenőrzésre és átadásra. Mindegyikhez adj bemenetet, felelőst és megállási feltételt.
```

**Továbblépés.** A hiányos ügynek külön útja van.

<a id="p07"></a>

## P07 · execute-task

**11:30** · [execute-task](../../skillek/sajat/execute-task/SKILL.md)

**Bemenet.** D0–D2, később külön D3

```text
Készíts legfeljebb hatsoros első változatot a választott formában. A tényt, a javaslatot és a nyitott kérdést különítsd el. Új forrás után mutasd meg, mi változott.
```

**Továbblépés.** Külön látható az előzetes és a javított változat.

<a id="p08"></a>

## P08 · review-deliverable

**13:30** · [review-deliverable](../../skillek/sajat/review-deliverable/SKILL.md)

**Bemenet.** Eredeti iratok, elfogadott leírás és tervezet új chatben

```text
Ellenőrizd az eredményt az eredeti forráson. Vizsgáld a határidőt, a felelőst, a döntési jogot és a feltételezéseket. Ha van számítás, ismételd meg, és vizsgáld meg a küszöböt.
```

**Továbblépés.** Minden javaslat bizonyítható.

<a id="p09"></a>

## P09 · delegate-work

**14:00** · [delegate-work](../../skillek/sajat/delegate-work/SKILL.md)

**Bemenet.** Ellenőrzött változat és D0

```text
Írj ötsoros helyettesítési útmutatót. Mit dönthet a helyettes, kit kell megkérdeznie és mit kell átadnia?
```

**Továbblépés.** Másik résztvevő segítség nélkül végzi a próbát.

<a id="p10"></a>

## P10 · measure-improve

**15:55** · [measure-improve](../../skillek/sajat/measure-improve/SKILL.md)

**Bemenet.** Kézi mérés, első és önálló próba

```text
Vesd össze a ráfordítást és a javításokat. Különítsd el az eltérő nehézségű ügyeket. Adj egy ellenpróbát a következő két hétre.
```

**Továbblépés.** Felelős, időpont és visszaállítási feltétel.
