'use strict'

// A leckék adatain kívül nincs bemenet vagy külső szolgáltatás.
const guideLabs={}
// A látható szöveg és a lehetséges sortörések ugyanabban a rácscellában vannak.
// Azonos szélességű számjegyekkel a csúszkákhoz is elég néhány méretező minta.
function labText(el,variants){
 const stack=document.createElement('span')
 stack.className='nbStack nbLabText'
 const live=document.createElement('span')
 stack.append(live)
 for(const text of new Set(variants.map(s=>s.replace(/\d/g,'0')))){
  const sample=document.createElement('span')
  sample.inert=true
  sample.textContent=text
  stack.append(sample)
 }
 el.replaceChildren(stack)
 return text=>{live.textContent=text}
}
guideLabs[3]={
 title:'Keresd meg a projekt fájlját',
 html:`<p>Most a saját mappádban állsz. A cél, hogy a képernyőn megjelenjen a <code>package.json</code> fájl neve. Válassz az ablak alatti gombok közül.</p>
 <figure class="macScene"><div class="macShell"><div class="macBar"><i aria-hidden="true"></i>Terminal</div>
 <div class="macBody"><div class="nbPrompt"></div><pre></pre></div></div></figure>
 <div class="nbCommands"><button data-cmd="ls">Tartalom listázása</button>
 <button data-cmd="cd cadence">Belépés a cadence mappába</button>
 <button data-cmd="cd ..">Vissza egy szintet</button></div><output></output>`,
 setup(el){
  let inside=false
  const messages=[
   'Először nézd meg a mappa tartalmát.',
   'Az ls megmutatta a mappákat. A fájlt a cadence mappában keresd.',
   'A cd parancs mappát váltott. Most listázd ki, mi van benne.',
   'Megtaláltad! Az ls kiírta a fájl nevét. A fájl tartalma nem változott. Lépj vissza, ha újra kipróbálnád.',
   'A cd .. visszaléptetett a saját mappádba.'
  ]
  const out=labText(el.querySelector('output'),messages)
  const paths=['Aktuális mappa · Saját','Aktuális mappa · Saját / cadence']
  const path=labText(el.querySelector('.nbPrompt'),paths)
  const lines=['❯ ','❯ ls\ncadence   Pictures','❯ cd cadence','❯ ls\npackage.json   app   scripts','❯ cd ..']
  const screen=labText(el.querySelector('pre'),lines)
  function draw(command=''){
   if(command==='cd cadence')inside=true
   if(command==='cd ..')inside=false
   const step=inside?(command==='ls'?3:2):(command==='ls'?1:command?4:0)
   path(paths[Number(inside)])
   screen(lines[step])
   el.querySelector('[data-cmd="cd cadence"]').disabled=inside
   el.querySelector('[data-cmd="cd .."]').disabled=!inside
   out(messages[step])
  }
  for(const b of el.querySelectorAll('button'))b.onclick=()=>draw(b.dataset.cmd)
  draw()
 }
}
function numberLab(id,title,label,min,max,start,calculate){
 guideLabs[id]={title,html:`<label>${label}<input type="range" min="${min}" max="${max}" value="${start}"></label>
  <div class="nbMeter"><span></span></div><output></output>`,
 setup(el){
  const slide=el.querySelector('input')
  const out=labText(el.querySelector('output'),Array.from({length:max-min+1},(_,i)=>calculate(min+i)[1]))
  slide.oninput=()=>{
   const value=Number(slide.value)
   const [percent,answer]=calculate(value)
   el.querySelector('span').style.width=Math.max(0,Math.min(100,percent))+'%'
   out(answer)
  }
  slide.oninput()
 }}
}
numberLab(2,'Marad elég a tesztre?','Az első válasz ára 1 és 10 pont között',1,10,5,n=>[10*n,`Az első válasz ${n} pont, így ${10-n} marad. ${n<=7?'A 3 pontos ellenőrzés még belefér.':'A 3 pontos ellenőrzéshez már kevés a maradék.'}`])
numberLab(13,'Mekkora fájl fér még be?','A hozzáadott napló mérete',0,80,40,n=>[45+n,`45 + ${n} = ${45+n} egység. ${n>55?'A keretet '+(n-55)+' egységgel túllépted. Rövidítsd a naplót.':(55-n)+' hely marad a válaszra.'}`])
numberLab(14,'Hány kapcsolatot kell követni?','Csapatok száma egy bajnokságban',2,16,5,n=>[100*n*(n-1)/240,`${n} csapatnál ${n} × ${n-1} / 2 = ${n*(n-1)/2} különböző párosítás van. Ez a kapcsolatok növekedését szemlélteti, a modell hibaarányát nem méri.`])
numberLab(16,'Mennyit ér az újrafelhasználás?','A 20 egységből ennyi olvasható olcsóbban',0,20,10,n=>[100*(40-n)/40,`Új rész: ${20-n} × 2 pont. Ismételt rész: ${n} × 1 pont. A háttér összesen ${40-n} játékpontba kerül. A kérdés és a válasz díját külön számolnánk.`])
numberLab(18,'Változtasd meg a szállítmányt','Ennyi alma érkezik',0,15,6,n=>[100*(3+n)/18,`A 23 almából 20 elfogyott. A maradék 3 mellé ${n} érkezett. Így most ${3+n} alma van.`])
numberLab(19,'Mikor fordul meg a sorrend?','Az A modell újrapróbálkozásainak száma',0,5,3,n=>[100*(2+2*n)/12,`A teljes költsége ${2+2*n} pont. B költsége 5 pont. Ha a két eredmény egyformán jó, ${n>=2?'B':'A'} az olcsóbb.`])
numberLab(20,'Mit kérsz vissza a segítőtől?','A jelentés hossza a fő ablakban',1,80,5,n=>[10+n,`10 + ${n} = ${10+n} egység a fő ablakban. ${n<70?(70-n)+' egységet spórolsz a 80-hoz képest.':'Már nem takarítasz meg helyet. Kérj rövidebb jelentést.'}`])
numberLab(30,'Olvasd le a szabad helyet','A foglalt keret százaléka',0,100,60,n=>[n,`${n}% foglalt, ${10000-n*100} egység szabad. ${n<=50?'Az 5000 egységnyi fájl még elfér. A válaszra is hagyj helyet.':'Egy 5000 egységnyi fájlhoz már kevés a hely.'}`])
numberLab(39,'Mennyit adnál még hozzá?','A következő rész mérete száz egységből',0,50,12,n=>[65+n,`65 + ${n} = ${65+n}. ${n>=35?'A mintakeretben nem marad hely a válaszra. Tarts szünetet és rögzítsd a döntéseket.':(35-n)+' egység marad. Gondold végig, mire lesz még szükség.'}`])
numberLab(51,'Számold ki az oktató részét','Tényleges befizetés 0 és 120 között',0,120,100,n=>{
 const fmt=x=>x.toLocaleString('hu-HU',{maximumFractionDigits:2})
 return [100*n/120,`Befizetés: ${n}. A platform része ${fmt(n*.2)}, az oktatóé ${fmt(n*.8)}. A 120-as listaár változatlan.`]
})

function selectLab(id,title,task,items,explanation){
 guideLabs[id]={title,html:`<p>${task}</p>${items.map(([name],i)=>`<label class="nbTick"><input type="checkbox" value="${i}">${name}</label>`).join('')}
  <button class="primary">Ellenőrzés</button><output></output>`,
 setup(el){
  const checkboxes=[...el.querySelectorAll('input')]
  const success='Sikerült. '+explanation
  const hints=items.map(item=>'Nézd meg ezt a sort még egyszer. '+item[2])
  const out=labText(el.querySelector('output'),[success,...hints])
  el.onchange=()=>out('')
  el.querySelector('button').onclick=()=>{
   const index=checkboxes.findIndex((box,i)=>box.checked!==Boolean(items[i][1]))
   out(index<0?success:hints[index])
  }
 }}
}
selectLab(7,'Mit vinnél át a próbába?','Jelöld be, mi kell az elkülönített próbához.',[
 ['A beállítások listája',1,'Lista nélkül nehéz megmondani, mi változott.'],
 ['A személyes profil törlése',0,'Az eredeti profilt tartsd meg.'],
 ['Ellenőrzött másolat',1,'A másolatból vissza is kell tudni olvasni a beállításokat.']
],'Most már van összehasonlítási alapod, és az eredeti is megmaradt.')
selectLab(9,'Mit írnál a segítségkérésbe?','Válaszd ki, mit tennél a közös üzenetbe.',[
 ['A lecke száma és az elvárt eredmény',1,'A címzettnek tudnia kell, mit szerettél volna elérni.'],
 ['A teljes személyes napló',0,'Csak az átnézett, szükséges részletet oszd meg.'],
 ['A hiba rövid leírása adatok nélkül',1,'Írd le, mi jelent meg a várt eredmény helyett.']
],'A többiek látják a célt és a hibát is.')
selectLab(23,'Pontosítsd a kérést','Mely sorok teszik ellenőrizhetővé a címcserét?',[
 ['A fájl neve @app/home.tsx',1,'A hely megjelölése nélkül több oldal is szóba jöhet.'],
 ['Legyen nagyon jó!',0,'Ebből nem derül ki, mi számít késznek.'],
 ['Csak a főcím változzon My courses szövegre.',1,'Add meg a pontos új szöveget és a módosítás határát.']
],'A hely, a cél és a határ is világos.')
selectLab(27,'Mennyi hozzáférés elég?','A cél az ismertető megértése. Válaszd a legszűkebb elegendő műveletet.',[
 ['A README.md egyszeri elolvasása',1,'A kérdéshez magát a fájlt kell megismerni.'],
 ['Az egész projekt átírása',0,'Az összefoglaláshoz nem kell módosítani.'],
 ['A mappa elküldése másnak',0,'A fájlt helyben is el lehet olvasni.']
],'Az egyszeri olvasás elég a magyarázathoz.')
selectLab(29,'Mit hagynál bekapcsolva?','A feladat egy márkanév javítása a szövegben. Jelöld a szükséges elemeket.',[
 ['Szövegszerkesztő',1,'Valamivel át kell írni az elgépelést.'],
 ['Rajzeszköz',0,'Ezúttal nem kell ábrát rajzolni.'],
 ['A márkanév helyes írásmódja',1,'Minta nélkül nem tudod biztosan, hogyan írják a nevet.']
],'Kisebb lett a kérés, és megmaradt minden, ami a javításhoz kell.')
selectLab(36,'Készíts pontos kivonatot','Őrizd meg a két jóváhagyott szabályt.',[
 ['Bárki írhat.',0,'A beiratkozás feltétele kimaradt.'],
 ['Csak beiratkozott diák írhat kérdést.',1,'A hozzáférés feltételét is meg kell őrizni.'],
 ['Az oktató válaszolhat.',1,'A másik szereplőnek külön joga van.']
],'Az új beszélgetésben is eldönthető, ki mit tehet.')
selectLab(37,'Csomagold össze az átadót','Mit küldenél a következő munkatársnak?',[
 ['Cél és érintett fájl',1,'A címzettnek tudnia kell, mihez és hol fogjon hozzá.'],
 ['A már lefuttatott próba eredménye',1,'Különítsd el az ellenőrzött állapotot az elképzeléstől.'],
 ['Az összes félbehagyott színötlet',0,'A színválasztás most nem része a kérdésnek.'],
 ['A következő próba és a várt eredmény',1,'Ettől lesz egyértelmű a folytatás.']
],'A címzett új beszélgetésből is folytathatja.')
selectLab(47,'Válogasd ki a fontos sorokat','Jelöld meg, mi maradjon a rövid projektútmutatóban.',[
 ['Az összes mappa felsorolása',0,'A fájllista eleve megmutatja a mappákat.'],
 ['401 esetén válassz mintafelhasználót.',1,'Ez a projekt saját megoldása, nehéz kitalálni.'],
 ['A formázó teljes beállításfájlja',0,'Az eredeti beállításfájl maradjon a forrás.'],
 ['Kvízeknél ellenőrizd a scripts/seed.ts fájlt is.',1,'A kapcsolatot könnyű kihagyni a felderítésből.']
],'Két konkrét, könnyen kihagyható lépést őriztél meg.')
selectLab(57,'Mit vizsgáljon az ember?','Most csak azokat válaszd ki, amelyeknél felhasználói ítéletre van szükség.',[
 ['A cím érthető egy új oktatónak.',1,'Ezt az oktatótól érdemes megkérdezni.'],
 ['A változónév szerepel a programban.',0,'A név megléte automatikusan ellenőrizhető.'],
 ['Könnyű megtalálni a kurzusváltót.',1,'A megoldást valódi használat közben lehet megítélni.']
],'Az emberi próba a használhatóságra összpontosít.')
selectLab(61,'Mi tartozik az első változatba?','Egy diák ugyanazon a leckén elmenti és újra megnyitja a saját privát jegyzetét.',[
 ['Mentés és visszaolvasás',1,'Az újranyitás bizonyítja, hogy maradt tartalom.'],
 ['Közzététel a teljes csoportnak',0,'A feladat személyes jegyzetet kér.'],
 ['Próba másik diákkal',1,'A második diák nem láthatja az első feljegyzését.']
],'A kész változathoz mindkét felhasználó nézetét ellenőrizd.')

guideLabs[38]={
 title:'Dönts a következő lépésről',
 html:'<p>Gondolj egy feladatra, amelyen épp dolgozol. A válaszok csak javaslatot adnak.</p><div class="nbDecision"></div>',
 setup(el){
  const tree=[
   ['Másik embernek vagy másik programnak adod át?', 'Átadás. Írd le a célt, a jelenlegi állapotot és a következő próbát.',1],
   ['Szükség lesz a mostani előzményre?',2,'Tiszta lap. Mentsd a kész munkát, majd új beszélgetésben kezdd a független feladatot.'],
   ['Van elég hely, és ugyanitt szeretnéd folytatni?','Folytatás. Maradj ebben a beszélgetésben, hogy a részletek kéznél legyenek.',3],
   ['Önállóan elvégezhető a következő feladat külön is?','Subagent. Adj pontos megbízást, és kérj rövid jelentést a végén.','Tömörítés. Rögzítsd a feltételeket, majd ellenőrizd a kivonatot, mielőtt továbblépsz.']
  ]
  const path=[]
  const box=el.querySelector('.nbDecision')
  box.innerHTML=`<strong tabindex="-1"></strong>
   <button class="primary">Igen</button><button class="link">Nem</button><button class="link">Újrakezdem</button>
   <details><summary></summary><div></div></details>`
  const heading=box.querySelector('strong')
  const prompt=labText(heading,tree.flat().filter(x=>typeof x==='string'))
  const buttons=box.querySelectorAll('button')
  const history=box.querySelector('details')
  function render(value,focus){
   const question=Number.isInteger(value)
   prompt(question?tree[value][0]:value)
   history.open=false
   history.querySelector('summary').textContent='Eddigi válaszok ('+path.length+')'
   history.querySelector('div').innerHTML=path.length?path.map(s=>'<p>'+esc(s)+'</p>').join(''):'Még nem válaszoltál.'
   buttons[0].disabled=buttons[1].disabled=!question
   buttons[2].disabled=!path.length
   buttons.forEach((btn,i)=>btn.onclick=()=>{
    if(!question||i===2){path.length=0;render(0,true);return}
    path.push(tree[value][0]+' '+btn.textContent)
    render(tree[value][i+1],true)
   })
   if(focus)heading.focus({preventScroll:true})
  }
  render(0,false)
 }
}
function ticketLab(id){
 guideLabs[id]={
  title:'Melyik jegy indulhat?',
  html:'<p>Jelöld késznek a feladatokat egyenként. A következő lépés akkor nyílik meg, ha az előfeltétele kész.</p><div class="nbTree">'+
  ['Alapozás','Oldalváz','Áttekintés','Részletek','Kvíz és országok'].map((name,i)=>`<button>#${i+5} · ${name}<span></span></button>`).join('')+
  '</div><output></output><button class="link">Újrakezdem</button>',
  setup(el){
   const done=new Set(),buttons=[...el.querySelectorAll('.nbTree button')]
   const finished='Mind az öt jegy kész. Most ellenőrizd együtt a két nézetet.'
   const out=labText(el.querySelector('output'),[finished,'Indítható feladatok · #7, #9'])
   const labels=buttons.map((b,i)=>labText(b.querySelector('span'),i?['Előfeltétel · #5','Indulhat','Kész']:['Indulhat','Kész']))
   function sync(){
    buttons.forEach((b,i)=>{
     const prior=[-1,0,1,1,3][i],ready=prior<0||done.has(prior)
     b.disabled=!ready||done.has(i)
     labels[i](done.has(i)?'Kész':ready?'Indulhat':'Előfeltétel · #'+(prior+5))
    })
    out(done.size===5?finished:'Indítható feladatok · '+buttons.flatMap((b,i)=>b.disabled?[]:['#'+(i+5)]).join(', '))
   }
   buttons.forEach((b,i)=>b.onclick=()=>{done.add(i);sync()})
   el.querySelector('.link').onclick=()=>{done.clear();sync()}
   sync()
  }
 }
}
ticketLab(52)
ticketLab(58)
guideLabs[33]={
 title:'Módosítsd a szavazatodat',
 html:'<p>Korábban két diák 4 és 5 csillagot adott. Válassz értéket kétszer. Figyeld meg a lista és az adatlap átlagát.</p><div class="nbTree"><div>Kurzuslista<b></b></div><div>Adatlap<b></b></div></div><div class="nbRate">'+[1,2,3,4,5].map(i=>'<button aria-label="'+i+' csillag">☆</button>').join('')+'</div><output></output>',
 setup(el){
  const stars=[...el.querySelectorAll('button')]
  const result=n=>n?'3 értékelés. A saját szavazatod '+n+' csillag.':'2 értékelés. Te még nem szavaztál.'
  const out=labText(el.querySelector('output'),[result(0),result(1)])
  function change(n){
   stars.forEach((s,i)=>{s.textContent=i<n?'★':'☆';s.setAttribute('aria-pressed',String(n===i+1))})
   const avg=((9+n)/(n?3:2)).toLocaleString('hu-HU',{minimumFractionDigits:2,maximumFractionDigits:2})
   el.querySelectorAll('b').forEach(b=>b.textContent=avg+' / 5')
   out(result(n))
  }
  stars.forEach((s,i)=>s.onclick=()=>change(i+1))
  change(0)
 }
}
guideLabs[6]={
 title:'Egészítsd ki a táblázatot',
 html:'<p>Először készítsd el az új oszlop leírását, majd alkalmazd a mintatáblán. Figyeld, mikor jelenik meg a második oszlop.</p><table></table><button class="primary"></button><output></output>',
 setup(el){
  let stage=0
  const b=el.querySelector('button')
  const messages=['Egyetlen oszlop van.','A leírás kész, az oszlop még hiányzik.','A régi sor megmaradt, az új mező üres.','A jegyzet most már olvasható.']
  const out=labText(el.querySelector('output'),messages)
  function draw(){
   el.querySelector('table').innerHTML='<tr><th>Kurzus</th>'+(stage>=2?'<th>Jegyzet</th>':'')+'</tr><tr><td>TypeScript</td>'+(stage>=2?'<td>'+(stage===3?'Első lecke':'—')+'</td>':'')+'</tr>'
   b.textContent=['Leírás készítése','Alkalmazás','Jegyzet beírása','Újrakezdem'][stage]
   out(messages[stage])
  }
  b.onclick=()=>{stage=(stage+1)%4;draw()}
  draw()
 }
}
