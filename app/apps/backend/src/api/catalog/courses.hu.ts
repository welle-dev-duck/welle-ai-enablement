import { engineering } from './engineering.hu.js';
import { secondLessons, secondQuizzes } from './foundations-second.hu.js';
import { secondTracks } from './foundations-second-tracks.js';
import { firstLessons, firstQuizzes } from './foundations-first.hu.js';
import { firstTracks } from './foundations-first-tracks.js';
import { narrated } from './foundations-narration.js';
import { CourseId, type CatalogRevision } from './types/course.types.js';
export const pilotCatalog: CatalogRevision = {
  version: 17,
  courses: [
    {
      id: CourseId.FOUNDATIONS,
      slug: 'llm-fundamentals',
      cover: 'bird',
      label: 'Alapozó',
      language: 'Magyar',
      duration: '90–120 perc',
      prerequisite: 'Előismeret nélkül is elkezdheted.',
      title: 'LLM-ek és AI-harness-ek',
      price: 9900,
      level: 'Kezdő',
      description:
        'Értsd meg, mit lát a nyelvi modell, és hogyan kapcsolja össze egy alkalmazás a fájljaiddal és az eszközeiddel.',
      chapters: [
        {
          id: '01a2771f-00a5-7e4c-88d1-e2f458e9ea1d',
          title: 'A nyelvi modellek működése',
        },
        {
          id: '01a2771f-00a5-72d6-b911-a1eb149fb71d',
          title: 'Következtetés és tévedések',
        },
        {
          id: '01a2771f-00a5-7f60-8eac-477344e2a6c0',
          title: 'Kontextus és memória',
        },
        {
          id: '01a2771f-00a5-790f-af62-43223a952f5f',
          title: 'Modellválasztás',
        },
        {
          id: '01a2771f-00a5-70a7-9035-b4b0f883c0f4',
          title: 'Az AI-harness szerepe',
        },
        {
          id: '01a2771f-00a5-722e-bb34-88b44677d830',
          title: 'Agentek és eszközök',
        },
        {
          id: '01a2771f-00a5-7d77-b9a6-40a92c33a432',
          title: 'Mindennapi munkafolyamatok',
        },
        {
          id: '01a2771f-00a5-7e43-933c-35d79f036aa1',
          title: 'Záróvizsga',
        },
      ],
      assessments: [
        {
          id: '01a27793-047c-746a-8f8c-b1d74be8aa4a',
          title: 'Szintfelmérő',
          kind: 'diagnostic',
          questions: [
            {
              prompt: 'Miben segít a nyelvi modell?',
              options: [
                'Egy jegyzet összefoglalásában.',
                'Minden tény automatikus igazolásában.',
              ],
              correct: 0,
            },
          ],
        },
        {
          id: '01a27793-047c-72e9-bcb6-57f245713292',
          title: 'Fejezetzáró kvíz',
          kind: 'quiz',
          chapterId: '01a2771f-00a5-7e4c-88d1-e2f458e9ea1d',
          required: true,
          threshold: 100,
          questions: [
            {
              prompt: 'Miből dolgozik a modell válaszadáskor?',
              options: [
                'Az összes korábbi beszélgetésből mindig.',
                'Az aktuális bemenetből és tanult mintákból.',
              ],
              correct: 1,
            },
          ],
        },
        {
          id: '01a2771f-00a5-72a5-96d6-7a3f66634f8b',
          title: 'Záróvizsga',
          kind: 'final',
          chapterId: '01a2771f-00a5-7e43-933c-35d79f036aa1',
          questions: [
            {
              prompt: 'Mi a token?',
              options: [
                'Mindig egy teljes mondat.',
                'A modell által kezelt szövegegység.',
              ],
              correct: 1,
            },
            {
              prompt: 'Mi történik következtetéskor?',
              options: [
                'A modell a kapott előzményből folytatást számol.',
                'A modell minden kérdésnél újratanulja a teljes nyelvet.',
              ],
              correct: 0,
            },
            {
              prompt: 'Mi segít egy hosszú előzménynél?',
              options: [
                'Az összes üzenet ismétlése.',
                'A releváns tények rövid összefoglalása.',
              ],
              correct: 1,
            },
            {
              prompt: 'Mikor biztonságos egy levél elküldése?',
              options: [
                'Amikor az agent elkészítette a vázlatot.',
                'A címzett és a tartalom ellenőrzése és jóváhagyása után.',
              ],
              correct: 1,
            },
            {
              prompt: 'Hogyan ellenőrzöl egy fontos állítást?',
              options: [
                'Összevetem az eredeti forrással.',
                'Megkérem a modellt, hogy írja magabiztosabban.',
              ],
              correct: 0,
            },
          ],
        },
        ...firstQuizzes,
        ...secondQuizzes,
      ],
      lessons: [
        ...narrated(firstLessons, firstTracks),
        ...narrated(secondLessons, secondTracks),
      ],
    },
    {
      id: CourseId.ENGINEERING,
      slug: 'ai-engineering-crash-course',
      cover: 'plane',
      label: 'Engineering',
      language: 'Magyar',
      duration: 'Kb. 110 perc felolvasás',
      prerequisite:
        'A feladatokhoz alapvető programozási ismeretekre lesz szükséged.',
      title: 'AI Engineering Crash Course',
      price: 30000,
      level: 'Haladó',
      description:
        'Vigyél végig egy fejlesztési feladatot az első kérdéstől az ellenőrzött kódig. Gyakorold a tervezést, a tesztelést és a kódellenőrzést.',
      ...engineering,
    },
  ],
};
