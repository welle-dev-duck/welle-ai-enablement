'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const money = amount => amount.toLocaleString('hu-HU') + '\u00a0Ft';

const profile = document.body.className;
const programs = JSON.parse(one('#plans').textContent);
const home = profile === 'home';
const digital = profile === 'engineering';
const dialog = one('#contact');
const form = one('form', dialog);
const preview = one('.preview');
const select = one('#program');
function resetPreview() {
  form.hidden = false;
  preview.hidden = true;
}
function contact(index = -1) {
  resetPreview();
  select.selectedIndex = index + 1;

  dialog.showModal();
}
all('[data-contact]').forEach(button => button.onclick = () => contact());
form.onsubmit = event => {
  event.preventDefault();
  one('#message').textContent = [select.value, one('#email').value, one('#task').value.trim()].join('\n\n');
  form.hidden = true;
  preview.hidden = false;
  one('#edit').focus();
};
one('#edit').onclick = () => { resetPreview(); select.focus(); };
all('dialog').forEach(box => {
  one('.close', box).onclick = () => box.close();
  box.onclick = event => {
    if (event.target !== box) return;
    const rect = box.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) box.close();
  };
});

// Ordered skill sequences follow the workshop exercises, including their review loops.
const skillUse = {
  setup: 'Beállítod a projekt környezetét, a dokumentáció és a feladatok helyét. A letöltött útmutatóban találod a teljes parancsot.',
  wayfinder: 'Ha még nyitott a feladat, feltérképezed a lehetőségeket, majd kiválasztod az első vizsgálandó kérdést.',
  'grill-with-docs': 'Az ügynök konkrét példákkal kérdez vissza, és összeveti a válaszaidat a kóddal. Ha két kérés érkezik, az mindig két rendelés? A tisztázott fogalmakat a projekt szótárába írja. Egy nehezen visszafordítható döntésnél külön feljegyzést is javasolhat arról, miért ezt a megoldást választottátok.',
  'to-spec': 'A megbeszélt követelményekből példákkal és ellenpéldákkal ellenőrizhető specifikációt készítesz.',
  'to-tickets': 'A specifikációból kis, külön tesztelhető feladatokat készítesz, a függőségek sorrendjében.',
  implement: 'A kiválasztott feladathoz előbb tesztet, majd a tesztet teljesítő módosítást készítesz az AI-val.',
  'code-review': 'A kódváltozást és a teszteket az eredeti elvárásokhoz méred. Te döntesz arról, mely észrevételeket kell javítani.',
  'setup-workshop': 'Rögzíted a célt, a szerepeket és az engedélyezett forrásokat. Az AI csak a kijelölt anyagokkal dolgozhat.',
  'business-wayfinder': 'Összeveted a visszatérő feladatokat gyakoriság, ráfordítás és kockázat alapján. Kiválasztasz egy kipróbálható esetet.',
  'grill-me': 'Az AI kérdésekkel teszi próbára a feltételezéseidet. Megnézed, melyik kivétel miatt kellene másik feladatot választani.',
  'grill-workflow': 'Végigmész egy konkrét ügyön. Az AI rákérdez a hiányzó szabályokra, a kivételekre és arra, ki dönthet.',
  'to-brief': 'A tisztázott szabályokból rövid feladatleírást készítesz. Rögzíted, milyen eredményt fogadsz el.',
  'to-tasks': 'A feladatleírást lépésekre bontod. Minden lépéshez megadod a szükséges adatot, a felelőst és az ellenőrzést.',
  'execute-task': 'Az AI a megadott forrásokból elkészíti a kijelölt részfeladat első változatát. Az ismeretlen adatokat nyitva hagyja.',
  'review-deliverable': 'Új beszélgetésben összeveted az eredményt az eredeti forrásokkal. Csak az igazolt eltérések alapján javítasz.',
  'delegate-work': 'Átadási lapot készítesz a felelőssel, a határidővel és azokkal a helyzetekkel, amelyekben vissza kell kérdezni.',
  'measure-improve': 'Összeveted a kézi és az AI-val végzett munka idejét és hibáit. Egy változtatást választasz a következő próbához.',
  'draft-proposal': 'A jóváhagyott feltételekből ajánlattervezet készül. A belső számításokat külön tartod az ügyfélnek szánt szövegtől.',
  'build-a-skill': 'Két sikeres próbából kiemeled az állandó szabályokat. Saját, újrahasználható skillt készítesz ügyféladatok nélkül.',
  'decision-memo': 'A forrásokból egyoldalas vezetői feljegyzést készítesz. Külön látszanak az alternatívák, a bizonyítékok és a nyitott feltételek.',
  'challenge-decision': 'Egy új beszélgetésben ellenérveket kérsz az AI-tól. Megkeresed, milyen feltétel mellett fordulna meg az eredmény.'
};
const workshopStart = ['Indulás', 'setup-workshop'];
const findCase = ['Ha még nincs kiválasztott ügy', 'business-wayfinder grill-me', true];
const scopeSteps = 'grill-workflow to-brief to-tasks';
const firstDraft = scopeSteps + ' execute-task review-deliverable';
const decisionSteps = scopeSteps + ' decision-memo review-deliverable challenge-decision';
const delivery = [
  ['A folyamat szabályai', scopeSteps],
  ['Építés és kódellenőrzés', 'grill-with-docs to-spec to-tickets implement code-review'],
  ['Átvételi próba és betanítás', 'review-deliverable delegate-work'],
  ['Mérés a 14. napon', 'measure-improve']
];
const pathsByProgram = {
  'Welle Engineering': [
    ['Projektbeállítás', 'setup'],
    ['Ha nyitott a feladat', 'wayfinder', true],
    ['1–3. lecke · Követelményből fejlesztési feladat', 'grill-with-docs to-spec to-tickets'],
    ['4–6. lecke · Kód, ellenőrzés és önálló próba', 'implement code-review']
  ],
  'AI for Managers': [
    workshopStart, findCase,
    ['A feladat pontosítása', scopeSteps],
    ['Első változat és ellenőrzés', 'execute-task review-deliverable'],
    ['Átadás és önálló próba', 'delegate-work review-deliverable measure-improve']
  ],
  'Workflow Design': [
    workshopStart, findCase,
    ['1. nap · Ajánlat készítése', scopeSteps + ' draft-proposal review-deliverable'],
    ['1. nap · Az ajánlat átvezetése a csapat kimutatásába', firstDraft],
    ['2. nap · A csapat próbájának mérése és javítása', 'measure-improve execute-task review-deliverable'],
    ['Két sikeres próba után · Saját skill', 'build-a-skill', true],
    ['Önálló próba és átadás', 'draft-proposal review-deliverable execute-task review-deliverable delegate-work review-deliverable'],
    ['Utánkövetés', 'measure-improve']
  ],
  'Executive Intelligence': [
    workshopStart, findCase,
    ['Első alkalom · Tárgyalási lap', firstDraft],
    ['Második alkalom · Döntési feljegyzés', 'to-brief to-tasks decision-memo review-deliverable'],
    ['Új feltétel és önálló ellenpróba', 'decision-memo review-deliverable challenge-decision']
  ],
  'CEO Private': [
    ['1. nap · Személyes keretek', 'setup-workshop'], findCase,
    ['8. nap · Vezetői áttekintés', firstDraft],
    ['8. nap · Döntés előkészítése', decisionSteps],
    ['20. nap · A megbeszélés vállalásai', firstDraft],
    ['20. nap · Feladatkiadás és átadás', scopeSteps + ' delegate-work review-deliverable'],
    ['30. nap · Mérés, célzott javítás és ellenőrzés', 'review-deliverable measure-improve execute-task review-deliverable']
  ],
  'Hozott folyamat': [['A hozott ügy és a hozzáférések', 'setup-workshop'], ...delivery],
  'Felmérés és kivitelezés': [
    ['Felmérés · Melyik feladatot érdemes javítani?', 'setup-workshop business-wayfinder grill-me grill-workflow'],
    ['A felmérés lezárása · Javaslat és ügyféldöntés', 'to-brief review-deliverable'],
    ...delivery
  ],
  'Vezetői támogatás': [['Egyéni gyakorlás', 'grill-workflow to-brief decision-memo review-deliverable']],
  'Csapattámogatás': [['Példa egy ajánlat javítására', 'review-deliverable grill-workflow to-brief to-tasks draft-proposal review-deliverable']],
  'Vállalati partner': [['Két csapat közös próbája', 'setup-workshop ' + firstDraft]]
};
function skillPath(name, supportOnly = false) {
  const stages = pathsByProgram[name];
  if (!stages) return;
  const box = document.createElement(supportOnly ? 'details' : 'section');
  box.className = 'skillPath';
  const heading = document.createElement(supportOnly ? 'summary' : 'h4');
  heading.textContent = 'AI-skillek sorrendje';
  box.append(heading);
  const intro = document.createElement('div');
  intro.className = 'pathIntro';
  intro.textContent = supportOnly ? 'A végső jóváhagyás a felelősé. Válassz egy skillt a részletekhez.' :
    profile === 'automation' ? 'A mintaprojektet mi valósítjuk meg. Válassz egy skillt, és nézd meg, hogyan használnád az adott lépésben.' + (name === 'Hozott folyamat' ? '' : ' A második szakasz után csak a jóváhagyásoddal kezdjük a kivitelezést.') :
    'A skill egy újrahasználható utasítássor az AI-nak. A következő lépésben az általad ellenőrzött eredményt használod. Válassz egy skillt, és nézd meg, mit ad tovább.';
  box.append(intro);
  const list = document.createElement('ol');
  const controls = [];
  stages.forEach(([title,names,optional],index) => {
    const row = document.createElement('li');
    const caption = document.createElement('div');
    caption.className = 'phaseLabel';
    caption.textContent = title;
    if (optional) {
      const note = document.createElement('i');
      note.textContent = 'Kihagyható';
      caption.append(note);
    }
    const chain = document.createElement('div');
    chain.className = 'chain';
    const result = document.createElement('div');
    result.className = 'stepInfo';
    result.hidden = true;
    result.setAttribute('aria-live','polite');
    names.split(' ').forEach(skill => {
      const node = document.createElement('button');
      node.type = 'button';
      node.textContent = skill;
      node.setAttribute('aria-expanded','false');
      node.onclick = () => {
        const show = node.getAttribute('aria-expanded') === 'false';
        controls.forEach(([button,desc]) => {
          button.setAttribute('aria-expanded','false');
          desc.hidden = true;
        });
        if (show) {
          node.setAttribute('aria-expanded','true');
          result.textContent = skillUse[skill];
          result.hidden = false;
        }
      };
      controls.push([node,result]);
      const link = document.createElement('span');
      link.className = 'linkStep';
      if (chain.childElementCount) {
        const arrow = document.createElement('span');
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden','true');
        link.append(arrow);
      }
      link.append(node);
      chain.append(link);
    });
    row.append(caption,chain,result);
    list.append(row);
  });
  box.append(list);
  return box;
}

const pictures = all('.paper img');
if (!home) {
const entries = programs.map(([name,time,size,price,art,description], index) => {
  const entry = document.createElement('details');
  entry.name = 'workshops';
  entry.innerHTML = '<summary><span>' + name + '<small>' + [time,size].join(' · ') +
    '</small></span><b>' + (digital ? money(price)+' / fő' : money(price)) + '</b><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><use href="#plus"/></svg></summary><p>' + description +
    '</p><button class="pill primary">Érdekel <svg viewBox="0 0 24 24" class="icon ne"><use href="#arrow"/></svg></button>';
  one('button',entry).onclick = () => contact(index);
  const path = skillPath(name);
  if (path) entry.append(path);
  one('#offers').append(entry);
  select.add(new Option(name + ' · ' + time));
  return entry;
});
entries[0].open = true;
one('.seeSkills').onclick = () => {
  if (!entries.some(entry => entry.open)) entries[0].open = true;
};
function openProgram(index) {
  entries[index].open = true;

  requestAnimationFrame(() => {
    one('summary',entries[index]).focus({preventScroll:true});
    entries[index].scrollIntoView({block:'center'});
  });
}

const demo = one('#demo');
if (demo) {
if (profile === 'automation') {
  const request = one('#requestType');
  const sample = [
    {id:'AK-18',quantity:24}, {id:'AK-19'}, {id:'AK-17',quantity:12}
  ];
  const existing = new Set(['AK-17']);
  function previewRequest(){
    const item = sample[request.selectedIndex];
    const duplicate = existing.has(item.id);
    one('#requestBody').textContent = item.id+' · „Kérünk ajánlatot '+(item.quantity ? item.quantity+' darab ' : '')+'irodai székre, pénteki szállítással.”';
    one('#verdict').textContent = duplicate ? 'A kérés már szerepel.' : item.quantity ? 'Egy új feladat az értékesítőnek.' : 'Pontosítás szükséges.';
    one('#arithmetic').textContent = duplicate ? 'Az üzenet a meglévő ügyhöz kerül. Új feladatok száma 0.' : item.quantity ? item.quantity+' darab · pénteki szállítás. Az ajánlat kiküldése jóváhagyásra vár.' : 'A mennyiség hiányzik. A kolléga ellenőrzi a visszakérdezést. Új feladatok száma 0.';
  }
  request.onchange = previewRequest;
  previewRequest();
} else {
if (profile === 'executive') {
  const prompts = all('.questionsToAI button');
  prompts.forEach((button, index) => {
    button.onclick = () => {
      prompts.forEach(item => item.setAttribute('aria-pressed',String(item === button)));
      one('#exampleReply').textContent = index
        ? 'Az első év jelenleg 5 040 000 Ft. Az új ajánlat 4 860 000 Ft az átállással együtt, plusz az ismeretlen költöztetési díj. 180 000 Ft-os díjnál az éves költség azonos.'
        : 'Az új partner havidíja 55 000 Ft-tal alacsonyabb.';
      one('#coach').textContent = index
        ? 'Ellenőrizd a számítást. A havi különbség 12 × 55 000 Ft, ebből vond le a 480 000 Ft-os átállást. A hiányzó díjra kérj írásos árat.'
        : 'A havidíj helyes, de az átállás kimaradt. Próbáld ki a második kérdést.';
      one('#selfCheck').hidden = !index;
    };
  });
}
if (profile === 'management') {
  const cases = JSON.parse(one('#managerExamples').textContent);
  const picker = one('#managerTopic');
  const buttons = all('.topicList button');
  const columns = all('.method article p');
  function chooseTopic(index) {
    const row = cases[index];
    picker.selectedIndex = index;
    buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(i===index)));
    columns.forEach((p,i) => {p.textContent = row[i+1];});
    one('#situation').textContent = row[1];
    one('#exampleReply').textContent = row[4];
    one('#feedback').textContent = row[5];
    one('#betterPrompt').textContent = row[2];
    one('#hintManager').open = false;
    one('#reportExample').hidden = row[0] !== 'Riportolás';
  }
  cases.forEach(([name],i) => {
    picker.add(new Option(name));
    buttons[i].onclick = () => chooseTopic(i);
  });
  picker.onchange = () => chooseTopic(picker.selectedIndex);
  chooseTopic(0);
}
const slider = one('#migration');
function calculate() {
  const fee = Number(slider.value);
  if (profile === 'management') {
    const value = fee + ' db';
    one('#cost').textContent = value;
    slider.setAttribute('aria-valuetext',value);
    one('#verdict').textContent = 'A tényleges arány ' + (16-fee) + '%.';
    one('#arithmetic').textContent = fee === 8 ? 'Nincs változás a múlt héthez képest.' : Math.abs(8-fee) + ' százalékponttal ' + (fee < 8 ? 'magasabb' : 'alacsonyabb') + ' a múlt hetinél.';
    return;
  }
  const oldCost = 420000 * 12;
  const newCost = 365000 * 12 + 480000 + fee;
  const difference = oldCost - newCost;
  one('#cost').textContent = money(fee);
  slider.setAttribute('aria-valuetext',money(fee));
  one('#verdict').textContent = difference === 0 ? 'Az első évben ugyanannyiba kerülnek.' :
    (difference > 0 ? 'Váltással' : 'A jelenlegi partnerrel') + ' az első évben ' + money(Math.abs(difference)) + ' a megtakarítás.';
  one('#arithmetic').textContent = 'Jelenlegi partner ' + money(oldCost) + ' · Új partner ' + money(newCost);
}
slider.oninput = calculate;
calculate();
}
all('[data-try]').forEach(button => button.onclick = () => demo.showModal());
one('#goExecutive').onclick = () => { demo.close(); openProgram(0); };
}

const inputs = one('#inputs');
const course = one('#course');
const support = one('#package');
const extra = one('#extra');
const format = (number, precision = 0) => number.toLocaleString('hu-HU',{maximumFractionDigits:precision});
programs.forEach(([name,time,size,price],index) => {
  const title = name;
  const option = new Option(title,index,index === 0,index === 0);
  course.add(option);
  const actions = document.createElement('div');
  actions.className = 'programActions';
  const ask = one('button.pill',entries[index]);
  const jump = document.createElement('button');
  jump.innerHTML = 'Megtérülés <svg class="icon se" viewBox="0 0 24 24"><use href="#arrow"/></svg>';
  jump.onclick = () => {
    course.selectedIndex = index;
    updateReturn();
    one('#roi').scrollIntoView();
    course.focus({preventScroll:true});
  };
  actions.append(ask,jump);
  entries[index].append(actions);
});
const plot = one('#plot');
const timeline = one('.timeline');
const month = one('#month');
const tip = one('.tooltip');
let chart;
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
function axisValue(value) {
  if (!value) return '0 Ft';
  if (value >= 1e9) return format(value/1e9,2)+' Mrd Ft';
  if (value >= 1e6) return format(value/1e6,2)+' M Ft';
  return format(value/1000,1)+' e Ft';
}
function drawChart(monthly,total) {
  const width = Math.round(timeline.clientWidth);
  if (!width) return;
  const height = width < 440 ? 238 : 270;
  const left = width < 370 ? 69 : 79;
  const right = width - 18;
  const base = height - 31;
  const top = 42;
  const annual = Math.round(monthly * 12);
  const ceiling = Math.max(total,annual);
  const order = Math.pow(10, Math.floor(Math.log10(ceiling/4)));
  const step = [1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10].find(s=>s*order*4>=ceiling) * order;
  const y = n => base - n/(step*4)*(base-top);
  const x = m => left + m/12*(right-left);
  const costY = y(total);
  chart = {monthly,total,width,x,y,base};
  plot.setAttribute('viewBox','0 0 '+width+' '+height);
  const axes = [];
  for (let i=0;i<=4;i++) {
    const row = y(step*i);
    axes.push('<path d="M'+left+' '+row+'H'+right+'" stroke="#cedcff" opacity="'+(i ? .18 : .38)+'"/>',
      '<text x="'+(left-10)+'" y="'+(row+4)+'" text-anchor="end">'+axisValue(step*i)+'</text>');
  }
  for (let i=0;i<=12;i++) {
    axes.push('<path d="M'+x(i)+' '+base+'v'+(i%3?3:6)+'" stroke="#7793cb"/>');
    if (!(i%3)) axes.push('<text x="'+x(i)+'" y="'+(base+25)+'" text-anchor="middle">'+(i? i+'. hó':'0')+'</text>');
  }
  one('#axes').innerHTML = axes.join('');
  one('#threshold').setAttribute('d','M'+left+' '+costY+'H'+right);
  const line = 'M'+left+' '+base+'L'+right+' '+y(annual);
  one('#series').setAttribute('d',line);
  one('#area').setAttribute('d',line+'V'+base+'Z');
  const crossing = annual >= total ? x(total/monthly) : null;
  one('#surplus').setAttribute('d',crossing===null ? '' : 'M'+crossing+' '+costY+'L'+right+' '+y(annual)+'V'+costY+'Z');
  const description = crossing===null ? 'Az első évben '+money(total-annual)+' hiányzik a megtérüléshez.' :
    'A becsült megtérülés '+one('#months').textContent+'.';
  one('#plotDesc').textContent = description + ' A teljes költség '+money(total)+', a felszabaduló idő éves értéke '+money(annual)+'.';
  const label = one('#months').textContent;
  let annotation = '';
  if (crossing !== null) {
    const badge = label.length*7+25;
    const px = clamp(crossing-badge/2,left,right-badge);
    annotation = '<path d="M'+crossing+' '+costY+'V'+base+'" stroke="#ffc086" stroke-dasharray="3 4"/>'+
      '<circle cx="'+crossing+'" cy="'+costY+'" r="6" stroke="#10192f" stroke-width="2.5" fill="#ffc086"/>'+
      '<g transform="translate('+px+' '+(costY-38)+')"><rect width="'+badge+'" height="26" rx="13" fill="#ffc98d"/><text x="'+badge/2+'" y="17.5" text-anchor="middle" fill="#111d39" font-weight="700">'+label+'</text></g>';
  }
  one('#crossing').innerHTML = annotation;
  one('#hintMonth').textContent = crossing === null ? description :
    'Válassz hónapot a grafikonon az addigi egyenleghez.';
  month.style.left = (100*left/width)+'%';
  month.style.width = (100*(right-left)/width)+'%';
  inspectMonth(!tip.hidden);
}
function inspectMonth(visible) {
  if (!chart) return;
  const {monthly,total,width,x,y,base} = chart;
  const m = Number(month.value);
  const value = Math.round(m*monthly);
  const balance = value-total;
  const at = x(m), level = y(value);
  const summary = m+'. hónap · Időérték '+money(value)+' · Egyenleg '+money(balance);
  month.setAttribute('aria-valuetext',summary);
  one('#cursor').setAttribute('visibility',visible?'visible':'hidden');
  one('#crossing').setAttribute('visibility',visible?'hidden':'visible');
  tip.hidden = !visible;
  if (!visible) return;
  one('#cursor').innerHTML = '<path d="M'+at+' 15V'+base+'" stroke="#ffffff" opacity=".8" stroke-dasharray="2 4"/>'+
    '<circle cx="'+at+'" cy="'+level+'" r="5" fill="#10192f" stroke="#bbd2ff" stroke-width="3"/>';
  tip.innerHTML = '<strong>'+m+'. hónap</strong><span>Időérték <b>'+money(value)+'</b></span><span>Egyenleg <b>'+(balance>0?'+':'')+money(balance)+'</b></span>';
  tip.style.left = clamp(at-tip.offsetWidth/2,0,width-tip.offsetWidth)+'px';
  tip.style.top = (level>118 ? level-tip.offsetHeight-13 : level+14)+'px';
}
function pointMonth(event) {
  const rect = month.getBoundingClientRect();
  month.value = Math.round(12*clamp((event.clientX-rect.left)/rect.width,0,1));
  inspectMonth(true);
}
month.onpointerdown = e => { month.setPointerCapture(e.pointerId); pointMonth(e); };
month.onpointermove = pointMonth;
month.onpointerleave = e => { if (e.pointerType==='mouse') inspectMonth(false); };
month.oninput = () => inspectMonth(true);
month.onfocus = () => inspectMonth(true);
month.onblur = () => inspectMonth(false);
month.onkeydown = e => { if(e.key==='Escape') inspectMonth(false); };
new ResizeObserver(() => { if(chart) drawChart(chart.monthly,chart.total); }).observe(timeline);
function rangeValue(id,unit) {
  const field = one('#'+id);
  const label = format(field.valueAsNumber) + ' ' + unit;
  one('output[for="'+id+'"]').textContent = label;
  field.setAttribute('aria-valuetext',label);
  return field.valueAsNumber;
}
function updateReturn() {
  const fee = programs[course.selectedIndex][3] * (digital ? rangeValue('seats','fő') : 1);
  one('output[for="course"]').textContent = money(fee);
  const volume = rangeValue('volume','db');
  const hours = volume * rangeValue('minutes','perc') / 60;
  const rate = rangeValue('rate','Ft');
  const monthly = hours * rate;
  const annual = Math.round(monthly * 12);
  const extras = Math.max(0,Math.min(Number(extra.max),Math.round(extra.valueAsNumber || 0)));
  const total = fee + Number(support.value)*3 + extras;
  const balance = annual - total;
  const required = Math.ceil(total*600/(12*volume*rate))/10;
  one('#minimum').innerHTML = 'Az egyéves megtérüléshez feladatonként legalább <strong>'+format(required,1)+' percet</strong> kell nyerni.';
  const percent = balance * 100 / total;
  const payback = monthly > 0 ? total / monthly : Infinity;
  const percentage = one('#percentage');
  const period = one('#months');
  percentage.textContent = (percent > 0 ? '+' : '') + (format(percent,1)) + '%';
  if (percent && Math.abs(percent)<.05) percentage.textContent = percent > 0 ? '< +0,1%' : '> −0,1%';
  period.textContent = monthly === 0 ? 'Nincs' : balance < 0 ? '12 hónapon túl' : payback < .1 ? '< 0,1 hó' : format(Math.ceil(payback*10-1e-9)/10,1) + ' hó';
  for (const stat of [percentage,period]) stat.classList.toggle('compact',stat.textContent.length > 7);
  one('#saved').textContent = hours < 1 ? Math.round(hours*60)+' perc' : format(hours,2)+' óra';
  one('#annual').textContent = money(Math.round(annual));
  one('#total').textContent = money(total);
  one('#balance').textContent = money(Math.round(balance));
  inspectMonth(false);
  drawChart(monthly,total);
}
inputs.oninput = updateReturn;
inputs.onchange = () => {
  if (!extra.validity.valid) extra.value = Math.max(0,Math.min(Number(extra.max),Math.round(extra.valueAsNumber||0)));
  updateReturn();
};
inputs.onsubmit = event => event.preventDefault();
inputs.onreset = () => requestAnimationFrame(updateReturn);
updateReturn();

} else {
const intro = one('#intro');
const offers = one('#showOffers');
const slides = JSON.parse(one('#slides').textContent);
let current = 0;
const dots = slides.map(([first,second],index) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', first + ' ' + second);
  if (!index) dot.setAttribute('aria-current','true');
  dot.onclick = () => turn(index);
  one('#steps').append(dot);
  return dot;
});
function turn(index) {
  current = (index + slides.length) % slides.length;
  pictures.forEach((pic,id) => {
    pic.classList.toggle('current',id===current);
    pic.setAttribute('aria-hidden',String(id!==current));
    if (id===current) dots[id].setAttribute('aria-current','true');
    else dots[id].removeAttribute('aria-current');
  });
  const [first,second,text,cta] = slides[current];
  intro.classList.toggle('teamTitle',cta === 'Management');
  one('h1', intro).innerHTML = first + '<br><em>' + second + '</em>';
  one('p',intro).textContent = text;
  one('span',offers).textContent = cta;
  offers.href = slides[current][4];
  if (motion.matches) intro.animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
}
all('[data-turn]').forEach(button => button.onclick = () => turn(current + Number(button.dataset.turn)));
one('.controls').onkeydown = event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turn(current + (event.key === 'ArrowLeft' ? -1 : 1));
    dots[current].focus();
  }
};
let start;
const flight = one('.flight');
flight.ontouchstart = event => start = event.touches[0];
flight.ontouchend = event => {
  const touch = event.changedTouches[0];
  const dx = start.clientX - touch.clientX;
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(touch.clientY - start.clientY)) turn(current + Math.sign(dx));
};
  programs.forEach(([name])=>select.add(new Option(name)));
}
all('.retainers summary').forEach((summary,index) => {
  select.add(new Option(summary.textContent.trim()));
  const button = document.createElement('button');
  button.innerHTML = 'Érdekel <svg class="icon ne" viewBox="0 0 24 24"><use href="#arrow"/></svg>';
  button.onclick = () => contact(programs.length + index);
  const path = skillPath(summary.textContent.trim(),true);
  if (path) summary.parentNode.append(path);
  summary.parentNode.append(button);
});
if (profile === 'automation') select.add(new Option('Csak folyamatfelmérés · 490 000 Ft'));
const paper = one('.paper');
one('.cover').onpointermove = event => {
  if (!motion.matches || event.pointerType !== 'mouse') return;
  paper.style.setProperty('--dx',(event.clientX / innerWidth - .5) * 23 + 'px');
  paper.style.setProperty('--dy',(event.clientY / innerHeight - .5) * 16 + 'px');
};

const toggle = one('.toggle');
const menu = one('#menu');
function setMenu(visible) {
  menu.classList.toggle('open',visible);
  toggle.setAttribute('aria-expanded',String(visible));
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => { if (!toggle.contains(event.target)) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
});
if ('IntersectionObserver' in window) {
  const folds = new IntersectionObserver(items => {
    for (const {target,isIntersecting} of items) {
      if (!isIntersecting) continue;
      folds.unobserve(target);
      if (!motion.matches) continue;
      const delay = innerWidth > 760 ? all('article').indexOf(target) * 190 : 0;
      one('svg',target).animate([{transform:'perspective(360px) rotateX(68deg) translateY(28px)',opacity:.1},{transform:'none',opacity:1}],{duration:800,delay,fill:'backwards',easing:'ease-out'});
    }
  },{threshold:.18});
  all('article').forEach(article => folds.observe(article));
}
if ('IntersectionObserver' in window) {
  const sheets = new IntersectionObserver(items => {
    for (const {target, isIntersecting} of items) {
      if (!isIntersecting) continue;
      sheets.unobserve(target);
      if (!motion.matches) continue;
      target.animate([{transform:'translateY(24px)',opacity:.46},{transform:'none',opacity:1}],{duration:690,easing:'cubic-bezier(.21,.7,.25,1)'});
    }
  },{rootMargin:'0px 0px -3% 0px'});
  all('.folder h2,.folder .lead,.sample,.questions,.retainers,.offers,.bottom').forEach(part => sheets.observe(part));
}
