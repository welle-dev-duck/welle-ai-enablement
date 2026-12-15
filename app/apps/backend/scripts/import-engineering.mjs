// Run from the workspace with Node 24. Only the original, trusted Git lessons
// are evaluated at import time. Nothing from a learner is executed.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { randomUUIDv7, createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
const through = Number(process.argv[2]);
if (![20, 39, 61].includes(through))
  throw Error('Choose a chapter boundary: 20, 39 or 61');
const offline = new URL('../../../../kurzus/', import.meta.url);
const dest = new URL('../src/api/catalog/', import.meta.url);
const read = (name) => readFileSync(new URL(name + '.js', offline), 'utf8');
const parts = [
  'const course=[]',
  ...[1, 2, 3, 4, 5, 6].map((i) => read('lessons/' + i)),
  ...[
    'narration-times',
    'labs',
    'tests',
    'demos',
    'glossary',
    'notebook-lessons',
    'quiz',
  ].map(read),
  read('narration').split('const narratorGroups')[0],
  read('app')
    .split('\n')
    .filter((line) => /^const (modules|begin|required)=/.test(line))
    .join('\n'),
];
const original = runInNewContext(
  parts.join('\n') +
    '\n;({course,notebookLessons,glossaryMatches,labs,runLab,sequences,dialogues,assessments,caseQuestions,cases,narrators,modules,begin,required,quizzes:makeQuizzes(course,prompts,project,begin)})',
  { structuredClone },
);
const {
  course,
  notebookLessons,
  glossaryMatches,
  labs,
  runLab,
  sequences,
  dialogues,
  assessments,
  caseQuestions,
  cases,
  narrators,
  modules,
  begin,
  required,
  quizzes,
} = original;
const file = new URL('engineering-ids.json', dest);
const ids = JSON.parse(readFileSync(file, 'utf8'));
const key = (name) => (ids[name] ??= randomUUIDv7());
const save = (name, data) => {
  const target = new URL(name, dest);
  const json = JSON.stringify(data, null, 2) + '\n';
  if (
    !existsSync(target) ||
    readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== json
  )
    writeFileSync(target, json);
};
function question(q, prefix = '') {
  const [text, ...rest] = q;
  const explanation = rest.pop();
  const correct = createHash('sha256').update(text).digest()[0] % rest.length;
  rest.splice(correct, 0, rest.shift());
  return { prompt: prefix + text, options: rest, correct, explanation };
}
function exam(index) {
  return {
    id: key('exam-' + index),
    title: index ? 'Záróvizsga · Utómérés' : 'Előmérés',
    kind: index ? 'final' : 'diagnostic',
    questions: [...assessments[index], ...caseQuestions(index)].map((q, i) =>
      question(
        q,
        i < 12
          ? ''
          : cases[index][i < 16 ? 0 : 1].slice(0, 2).join(' · ') + '\n',
      ),
    ),
  };
}
function termsFor(text, seen) {
  const terms = Array.from(
    glossaryMatches(text, seen),
    ({ term, start, end }) => ({
      term: text.slice(start, end),
      definition:
        term.slice(1).join('. ') +
        (term[0] === 'Cadence'
          ? ' A feladatok során ugyanennek a projektnek az állapotát ellenőrzöd a módosítások előtt és után.'
          : ''),
    }),
  );
  return terms.length ? { terms } : {};
}
function stringify(body) {
  return Array.isArray(body)
    ? body
        .map((row) => (Array.isArray(row) ? row.join('  ·  ') : row))
        .join(Array.isArray(body[0]) ? '\n' : ' ')
    : body;
}
function convert(lesson) {
  const seen = new Set();
  const blocks = [];
  const { id: n, title } = lesson;
  const flow = {
    1: ['Kifaggatás', 'Spec', 'Ticketek', 'Megvalósítás', 'Átnézés'],
    6: ['schema.ts', 'db:generate', 'db:migrate', 'data.db'],
    12: ['Kérés', 'Write', 'Eszköz eredménye', 'Újabb kérés'],
    33: ['Csillagok', 'Közös konstansok', '1–5'],
    35: ['/grill-me', 'Közös döntés', 'Megvalósítás', '/clear'],
    43: ['pricePaid', 'Migráció', 'amountPaid'],
    51: ['/grill-me', '/to-spec', '/to-tickets', '/implement'],
    58: [
      '#5 Alapozás',
      '#6 Oldalváz',
      '#7 Áttekintés és #8 Részletek',
      '#9 Kvíz és országok',
    ],
  }[n];
  const guide = notebookLessons[n];
  const narration = {
    sentences: lesson.blocks.filter((b) => b[2]).flatMap((b) => b[1]),
    recordings: Object.entries(narrators).map(([voice, { name }]) => {
      const times = lesson[voice];
      const file = new URL('audio/' + voice + '/' + n + '.mp3', offline);
      if (Math.abs(statSync(file).size / 8 - times.at(-1)) >= 300)
        throw Error('Missing audio or stale timing: ' + file);
      return {
        voice,
        label: name,
        asset: 'engineering-' + voice + '-' + n + '.mp3',
        times,
      };
    }),
  };
  for (const [kind, value] of lesson.blocks) {
    const text = stringify(value).trim();
    if (!text) continue;
    if (kind === 'title') continue;
    if (kind === 'code' || kind === 'table') {
      blocks.push({ kind: 'code', text });
      continue;
    }
    blocks.push({
      kind:
        kind === 'h'
          ? 'heading'
          : kind === 'task'
            ? 'question'
            : kind === 'recap'
              ? 'explanation'
              : 'paragraph',
      text,
      ...termsFor(text, seen),
    });
    if (kind === 'goal') {
      if (guide) {
        blocks.push({
          kind: 'diagram',
          text: guide.title,
          steps: guide.states.map((state) => state[0]),
          frames: guide.states.map(([, screen, explanation, value]) => ({
            screen: screen.replaceAll('~', '\n'),
            explanation,
            ...(guide.type === 'bars' ? { percent: Number(value) } : {}),
          })),
        });
        blocks.push({ kind: 'example', text: guide.intro });

        blocks.push({
          kind: 'paragraph',
          text: guide.term + ' · ' + guide.meaning,
          terms: [{ term: guide.term, definition: guide.meaning }],
        });
      } else
        blocks.push({
          kind: 'diagram',
          text: 'A Cadence fejlesztésének lépései',
          steps: flow,
        });
    }
  }
  if (n !== 1 && flow)
    blocks.push({ kind: 'diagram', text: 'Cadence · A folyamat', steps: flow });
  if (labs[n]) {
    const [title, description, functions, tests] = labs[n];
    const runs = functions.map((_, choice) => runLab(n, choice));
    const valid = runs.findIndex((run) => run.every((result) => result[3]));
    const options = functions.map((fn) => fn.toString());
    blocks.push({
      kind: 'exercise',
      text: title + ' · ' + description,
      practice: {
        id: key('lab-' + n),
        required: required.includes(n),
        options,
        tests: tests.map(([label], i) => ({
          label,
          outcomes: runs.map((run) => run[i][3]),
        })),
        solution:
          options[valid] +
          '\n' +
          runs[valid]
            .map(([label, , expected]) => label + ' → ' + expected)
            .join('\n'),
      },
    });
  }
  if (sequences[n]) {
    const [prompt, steps] = sequences[n];
    const order = steps.join(' → ');
    blocks.push({
      kind: 'scenario',
      text: prompt,
      practice: {
        id: key('sequence-' + n),
        required: required.includes(n),
        mode: 'sequence',
        options: [[...steps].reverse().join(' → '), order],
        tests: [{ label: 'A lépések sorrendje', outcomes: [false, true] }],
        solution: order,
      },
    });
  }
  if(n===51){
    const income=['Aktuális listaár','Befizetések, 20% platformrész'];
    const progress=['Megnézett videópercek','Megnézett leckék aránya diákonként'];
    blocks.push({
      kind:'scenario',text:'Az oktatói statisztikák specifikációja · Az /grill-me válaszai alapján állítsd össze a specifikációt.',
      practice:{id:key('spec-51'),required:true,mode:'spec',
        options:income.flatMap(a=>progress.map(b=>a+' · '+b)),
        tests:[{label:'A vásárláskori befizetésekből számolunk',outcomes:[false,false,true,true]},{label:'A megtekintett leckéket mérjük',outcomes:[false,true,false,true]}],
        solution:'Spec · Oktatóként látni szeretném a saját kurzusaim forgalmát, a rám eső 80%-ot és a diákok átlagos haladását. Időtávok · 30 nap, 90 nap, összes. Új oktatónál legyen külön üres nézet.'
      }
    });
  }
  if (dialogues[n]) {
    const [intro, ...turns] = dialogues[n];
    blocks.push({
      kind: 'example',
      text: [intro, ...turns.map((pair) => pair.join('\n'))].join('\n\n'),
    });
  }
  if (guide) {
    const [prompt, right, wrong, why] = guide.check;
    const options = [right, wrong];
    if (n % 2) options.reverse();
    blocks.push({
      kind: 'scenario',
      text: prompt,
      practice: {
        id: key('check-' + n),
        options,
        tests: [
          { label: 'Önellenőrzés', outcomes: options.map((a) => a === right) },
        ],
        solution: why,
      },
    });
    blocks.push({ kind: 'prompt', text: guide.ask });
  }
  if (lesson.solution.length) {
    const text = lesson.solution
      .map(([, body]) => stringify(body).trim())
      .filter(Boolean)
      .join('\n\n');
    if (text) blocks.push({ kind: 'solution', text, ...termsFor(text, new Set()) });
  }
  return {
    id: key('lesson-' + n),
    chapterId: key('chapter-' + (begin.findIndex((i) => i > n) - 1)),
    title,
    blocks,
    narration,
    required: required.includes(n),
  };
}
for (let start = 0; start < through;) {
  const end = start === 0 ? 20 : start === 20 ? 39 : 61;
  const chapters = [0, 1, 2, 3, 4, 5].filter(
    (i) => begin[i] > start && begin[i] <= end,
  );
  const tests = chapters.map((i) => ({
    id: key('quiz-' + i),
    title: modules[i] + ' · Kvíz',
    kind: 'quiz',
    chapterId: key('chapter-' + i),
    required: quizzes[i].some(({id})=>required.includes(id)),
    questions: quizzes[i].map(({ q,id }) => ({...question(q),milestone:required.includes(id)})),
  }));
  if (!start) tests.unshift(exam(0));
  if (end === 61) tests.push(exam(1));
  save('engineering-' + end + '.json', {
    chapters: chapters.map((i) => ({
      id: key('chapter-' + i),
      title: modules[i],
    })),
    lessons: course.slice(start, end).map(convert),
    assessments: tests,
  });
  start = end;
}
save('engineering-ids.json', ids);
console.log('Engineering lessons imported:', through);
