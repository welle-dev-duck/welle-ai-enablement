---
name: build-a-skill
description: "Alakíts ismétlődő üzleti munkamenetet hordozható Agent Skill mappává, vagy javíts meglévő skillt megfigyelt hiba alapján. Készíts SKILL.md fájlt és külön kipróbálható eseteket elfogadási feltételekkel."
---

# Ismétlődő üzleti feladat átadása

## Tárd fel a tényleges döntéseket

Kérj vagy keress a kijelölt anyagokban egy konkrét bemenetet, elfogadott eredményt és lehetőleg egy hibás példát. A különbségből azonosítsd, mit ellenőriz egy tapasztalt kolléga. Tisztázd, ki, mikor, milyen forrásokból dolgozik, mi a kész eredmény és hol dönt ember. Csak a munkát megváltoztató hiányokra kérdezz rá. Egyetlen példa stílusából ne vezess le kötelező céges szabályt.

## Írd meg a legkisebb használható változatot

- Egy önálló feladatnak adj rövid, kisbetűs, kötőjeles nevet. Meglévő skillnél őrizd meg a nevet és a működő részeket. A kért célmappában dolgozz. Ha csak szöveget adhatsz át, mutasd a fájlokat útvonalanként.
- A `<név>/SKILL.md` elején a két `---` sor között legyen YAML `name` a mappanévvel egyezően és `description` a feladattal és az indítási helyzettel. A törzs rögzítse a bemenetet, a források közti elsőbbséget, a döntési pontokat, a kimenetet, az ellenőrzést és a jóváhagyás határát.
- Írd le, mit lehet még elvégezni hiányos vagy ellentmondó adatnál. A gyakran változó adatokat a futáskor kijelölt forrásból vedd. Ügyféladat és hozzáférési titok maradjon a hordozható mappán kívül. Csak ténylegesen mellékelt segédletre hivatkozz relatív úttal.
- A feladat határa legyen egyértelmű. Például egy piszkozat elkészítése után az ügyfélnek való kiküldés külön döntés.

## Próbáld ki friss beszélgetésben

A skillmappa mellett, a futtató elől elkülönítve adj át próbákat és értékelési kulcsot. Használj kitalált vagy jóváhagyott adatot.

| Próba | Mit lehessen ellenőrizni? |
|---|---|
| Tipikus eset | Mely ténynek vagy számításnak kell pontosan megjelennie? |
| Hiány vagy ütközés | Mely állítást kell visszatartani, és mely kérdést kell feltenni? |
| Új, félretett eset | Másik felhasználó a leírásból eléri-e ugyanazt a minőséget oktatói segítség nélkül? |

Ha van független futtatási lehetőség, azonos feladattal és forrásokkal hasonlítsd össze a közvetlen kérést és a skill használatát. A megoldókulcsot csak értékeléskor nyisd meg. Egy megfigyelt hibára egy célzott változtatást tegyél, majd ismételd meg a korábbi próbákat is. A félretett esetet csak a végén add ki. Ha már javítottál rá, új eset kell az önálló próbához.

Átadáskor adj egy másolható indítókérést, jelöld meg, mely forrást kell csatolni, és külön közöld a szerkezeti ellenőrzés, a tényleges futások és a felhasználói próba eredményét. A kimaradt ellenőrzést jelöld **még nem próbált** állapottal.
