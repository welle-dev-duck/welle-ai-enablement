# WEL-17 · Egy rendelés csak egyszer menthető

Egyetlen futó példányon belül azonos szöveges kulcs ugyanazt a megbízást jelöli. A tároló függvény aszinkron és vagy az új rekordot adja vissza, vagy mentés nélkül hibázik. Az első sikeres eredményt minden későbbi hívó ugyanúgy kapja meg. Egyidejű, azonos kéréshez csak egy mentés tartozhat. Különböző kulcsok egymástól függetlenek. Sikertelen kísérlet után lehessen újra próbálni. A tároló tartalmát és a hívókat ne módosítsd.
