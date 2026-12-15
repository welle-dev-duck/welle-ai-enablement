import last from './engineering-61.json' with { type: 'json' };
import middle from './engineering-39.json' with { type: 'json' };
import source from './engineering-20.json' with { type: 'json' };
import { engineeringSection, type Lesson } from './types/course.types.js';

const pilotExercise: Lesson['blocks'] = [
  {
    kind: 'code',
    text: 'const request = { buyer: "Emma", requestId: "B42", retry: 2 };',
  },
  {
    kind: 'exercise',
    text: 'Melyik függvény ad azonos kulcsot az ismételt kérésre, de eltérőt más vásárlónál vagy új vásárlásnál?',
    practice: {
      id: '01a2778d-089b-78c3-8be2-907e491a7bea',
      options: [
        'r => r.requestId',
        'r => JSON.stringify([r.buyer, r.requestId])',
        'r => JSON.stringify([r.buyer, r.requestId, r.retry])',
      ],
      tests: [
        {
          label: 'Újrapróbálkozáskor ugyanaz a kulcs',
          outcomes: [true, true, false],
        },
        {
          label: 'Eltérő vásárlók elkülönítése',
          outcomes: [false, true, true],
        },
        {
          label: 'Második rendelés ugyanattól a vevőtől',
          outcomes: [true, true, true],
        },
      ],
      solution:
        'A vásárló és a kérés azonosítója együtt adja a kulcsot. A második megoldás tömbként kódolja a két mezőt, így egy elválasztójel a névben sem okoz ütközést. A próbálkozás sorszáma változhat.',
    },
  },
  {
    kind: 'prompt',
    text: 'Írj tesztet két egyidejű, azonos kérésre. Ellenőrizd a válaszokat és a mentett rendelések számát.',
  },
  {
    kind: 'scenario',
    text: 'Két szerver egyszerre kapja meg a kérést. Hol biztosítanád az egyediséget?',
    practice: {
      id: '01a2778d-089b-789e-9a27-36e0af5fe03e',
      options: [
        'Az adatbázisban egyedi kulccsal és ütközéskezeléssel.',
        'Mindkét szerveren külön memóriában.',
      ],
      tests: [
        {
          label: 'A két szerver közös állapotot ellenőriz',
          outcomes: [true, false],
        },
      ],
      solution:
        'Egy közös adatbázisban az egyedi kulcs egyetlen mentést enged. Ütközéskor a második kérés a meglévő rendelést olvassa vissza.',
    },
  },
];
const sections = [source, middle, last].map((input) =>
  engineeringSection.safeParse(input),
);
const valid = sections.flatMap((result) =>
  result.success ? [result.data] : [],
);
// Keep invalid source data out of module initialization. The catalog validator rejects an incomplete release.
export const engineering =
  valid.length !== sections.length
    ? { chapters: [], assessments: [], lessons: [] }
    : {
        chapters: valid.flatMap((s) => s.chapters),
        assessments: valid.flatMap((s) => s.assessments),
        lessons: valid
          .flatMap((s) => s.lessons)
          .map((lesson, index) => {
            if (index !== 0) return lesson;
            const split = lesson.blocks.findIndex((b) => b.practice);
            return {
              ...lesson,

              blocks: [
                ...lesson.blocks.slice(0, split),
                ...pilotExercise,
                ...lesson.blocks.slice(split),
              ],
            };
          }),
      };
