import { CourseSlug, type PilotCourse } from './types/course.types.js';

export const courses: Record<CourseSlug, PilotCourse> = {
  [CourseSlug.FOUNDATIONS]: {
    title: 'LLM-ek és AI-harness-ek',
    price: 9900,
    level: 'Kezdő',
    description:
      'Értsd meg, mit lát a nyelvi modell, és hogyan kapcsolja össze egy alkalmazás a fájljaiddal és az eszközeiddel.',
    chapters: [
      'A nyelvi modellek működése',
      'Következtetés és tévedések',
      'Kontextus és memória',
      'Modellválasztás',
      'Az AI-harness szerepe',
      'Ágensek és eszközök',
      'Mindennapi munkafolyamatok',
      'Záróvizsga',
    ],
    lesson: {
      title: 'Mit lát a nyelvi modell?',
      introduction:
        'Képzeld el, hogy egy kollégád egy másik irodában ül. Üzenetet írhatsz neki, de a képernyődet nem látja. Egy nyelvi modell is csak a kérésben kapott információkból és a tanulás során elsajátított mintákból tud kiindulni.',
      example:
        '„Foglald össze a múlt heti megbeszélést, és sorold fel a felelősöket!”',
      question:
        'Mi hiányzik ahhoz, hogy a modell megbízhatóan válaszoljon erre a kérésre?',
      answer:
        'A megbeszélés tartalma. Mellékeld az erre a célra megosztható jegyzetet, és kérd meg a modellt, hogy jelölje a hiányzó adatokat. Egyes alkalmazások maguk is lekérhetik a jegyzetet. Az eszközöket kezelő és az eredményeket a modellhez továbbító környezetet nevezzük harnessnek.',
    },
  },
  [CourseSlug.ENGINEERING]: {
    title: 'AI Engineering Crash Course',
    price: 30000,
    level: 'Haladó',
    description:
      'Vigyél végig egy fejlesztési feladatot az első kérdéstől az ellenőrzött kódig. Gyakorold a tervezést, a tesztelést és a kódellenőrzést.',
    chapters: [
      'A feladat pontosítása',
      'Kontextus és eszközök',
      'Tervezés',
      'Megvalósítás',
      'Tesztek',
      'Kódellenőrzés',
    ],
    lesson: {
      title: 'Mikor kész egy hibajavítás?',
      introduction:
        'Egy vásárló lassú hálózaton kétszer nyomja meg a rendelés gombot. Az ügyfélszolgálat két rendelést lát. Mielőtt kódot íratnál egy ágenssel, fogalmazd meg, mit kell tudnia a rendszernek.',
      example: '„Tiltsd le a gombot az első kattintás után!”',
      question:
        'Milyen eset marad ki ebből a megoldásból? Írj egy ellenőrizhető elfogadási feltételt.',
      answer:
        'A böngésző egy elveszett válasz után újraküldheti ugyanazt a kérést. Ha ugyanaz a vásárló ugyanazzal a rendelési azonosítóval kétszer küldi el a rendelést, pontosan egy rendelés jöjjön létre. Mindkét válasz ugyanarra a rendelésre mutasson.',
    },
  },
};
