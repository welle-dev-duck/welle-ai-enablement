'use strict'
// A bemutatók rögzített példákat és a böngésző helyi adatait használják.
function demo(id){
 const root=$('#demo')
 function show(title,description,content){
  root.innerHTML='<figure><figcaption>Cadence · '+title+'</figcaption><p>'+description+'</p>'+content+'</figure>'
 }
 function choices(title,desc,options,onChange){
  show(title,desc,'<select aria-label="'+title+'">'+options.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')+'</select><div class="response" aria-live="polite"></div>')
  const field=root.querySelector('select')
  field.onchange=()=>root.querySelector('.response').innerHTML=onChange(+field.value)
  field.onchange()
 }
 if(id===5)choices('package.json','Válts a két állapot között. Figyeld meg a leírásban az egyetlen megváltozott betűt.',['main','try-the-cli'],n=>'<pre class="code">"description": "An awesome <mark>'+(n?'c':'h')+'</mark>ourse platform"</pre>'.replace('ourse',n?'ourse':'orse'))
 if(id===8)choices('A Hello! kérés naplója','Nyisd meg a rövidített kérés részeit. Hol van a saját üzeneted?',['tools','system-prompt','messages','response'],n=>'<pre class="code">'+esc(['Read · Write · Bash …\nAz eszközök paraméterei és sémái','Munkakönyvtár, platform, állandó utasítások','Rendszeremlékeztető a dátumról\nFelhasználó → Hello!','A modell válasza és a tokenhasználat'][n])+'</pre>')
 if(id===11){
  show('A következő token','my favorite color is …','<button class="primary" id="sampleToken">Mintavétel 100 alkalommal</button><div class="bars" aria-live="polite"></div>')
  $('#sampleToken').onclick=()=>{
   const bins=[0,0,0,0]
   for(let i=0;i<100;i++){const r=Math.random();bins[r<.32?0:r<.60?1:r<.74?2:3]++}
   $('#demo .bars').innerHTML=['red','blue','orange','egyéb'].map((t,i)=>'<div><span>'+t+'</span><div><i style="width:'+bins[i]+'%"></i></div><b>'+bins[i]+'</b></div>').join('')
  }
  $('#sampleToken').click()
 }
 if(id===18)choices('A menza almái','A menzán 23 alma volt. Ebédre 20 elfogyott, utána 6 érkezett. Ellenőrizd a modell válaszát.',['Első válasz','Bontsd két lépésre'],n=>n?'Ebéd után 23 − 20 = 3. A szállítás után 3 + 6 = 9 alma maradt.':'A modell első tippje 27. Hogyan ellenőriznéd?')
 if(id===24)choices('A szerkesztő változásnézete','A kérés csak a tesztfigyelő eltávolítása. Hasonlítsd össze a két módosítást.',['Első javaslat','Második javaslat'],n=>'<pre class="code">'+(n?'  "test": "vitest run"':'− "test": "vitest run",')+'\n− "test:watch": "vitest"</pre>')
 if(id===35){
  show('Connecting to a Database','Írj egy kérdést Oliviaként, majd válts az oktatóra. A válasz után nézd meg ismét a diák nézetét. A minta csak itt, ezen az eszközön marad.','<select id="role" aria-label="Felhasználó"><option>Olivia Martinez · beiratkozott diák</option><option>James Park · nincs beiratkozva</option><option>Oktató · várólista</option></select><div id="thread"></div>')
  const role=$('#role'),thread=$('#thread')
  const redraw=()=>{
   const teacher=role.selectedIndex===2
   const threads=state.threads||[]
   if(role.selectedIndex===1){thread.textContent='James nem fér hozzá a Node.js leckéhez.';return}
   thread.innerHTML=(teacher?'<b>Megválaszolatlan kérdések · '+threads.filter(t=>!t.reply).length+'</b>':'<label>Olivia kérdése<input id="post" maxlength="400" placeholder="Hol nyílik meg az adatbázis-kapcsolat?"></label><button class="primary" id="sendPost">Kérdés mentése</button>')+
    threads.map((t,i)=>teacher&&t.reply?'':'<div class="review"><b>Olivia</b><p>'+esc(t.deleted?'Törölt hozzászólás':t.text)+'</p>'+(teacher?'<label>Oktatói válasz<input maxlength="400" id="reply'+i+'"></label><button class="primary" data-reply="'+i+'">Válasz mentése</button>':(t.reply?'<b>Oktató</b><p>'+esc(t.reply)+'</p>':'Válaszra vár')+(!t.deleted?' <button class="link" data-remove="'+i+'">Saját kérdés törlése</button>':''))+'</div>').join('')
   if(!teacher)$('#sendPost').onclick=()=>{const text=$('#post').value.trim();if(text){threads.push({text});state.threads=threads;save();redraw()}}
   for(const b of $$('[data-reply]'))b.onclick=()=>{const i=b.dataset.reply,value=$('#reply'+i).value.trim();if(value){threads[i].reply=value;save();redraw()}}
   for(const b of $$('[data-remove]'))b.onclick=()=>{const i=b.dataset.remove;if(threads[i].reply)threads[i]={deleted:true,reply:threads[i].reply};else threads.splice(i,1);save();redraw()}
  }
  role.onchange=redraw;redraw()
 }
 if(id===47){
  const rules=['A dev parancs a package.json része.','Az adatút sorrendje route → service → Drizzle, a szolgáltatások a közös adatbázist használják.','A formázást a .prettierrc írja le.','401-es hibánál válassz felhasználót a DevUI panelen.','Hiányzó +types esetén futtasd a typecheck parancsot.']
  show('Az AGENTS.md rövidítése','Jelöld meg a megtartandó sorokat. A cél a helyi döntések és a tipikus hibák megőrzése.',rules.map(r=>'<label class="task"><input type="checkbox">'+r+'</label>').join('')+'<button class="primary" id="prune">Ellenőrzés</button><p role="status"></p>')
  $('#prune').onclick=()=>$('#demo [role=status]').textContent=$$('#demo input').every((b,i)=>b.checked===[1,3,4].includes(i))?'A helyi adatút és a két hibajavítás megmaradt.':'Nézd meg, mit árul el eleve a package.json és a formázó konfigurációja.'
 }
 if(id===51){
  show('Az oktatói statisztikák specifikációja','Az /grill-me válaszai alapján állítsd össze a specifikációt. A megvalósítás a ticketek után következik.','<label>Bevétel<select id="income"><option>Aktuális listaár</option><option>Befizetések, 20% platformrész</option></select></label><label>Haladás<select id="progress"><option>Megnézett videópercek</option><option>Megnézett leckék aránya diákonként</option></select></label><button id="spec" class="primary">/to-spec</button><p role="status"></p>')
  $('#spec').onclick=()=>{
   const pass=$('#income').selectedIndex===1&&$('#progress').selectedIndex===1
   $('#demo [role=status]').textContent=pass?'Spec · Oktatóként látni szeretném a saját kurzusaim forgalmát, a rám eső 80%-ot és a diákok átlagos haladását. Időtávok · 30 nap, 90 nap, összes. Új oktatónál legyen külön üres nézet.':'A sémában a vásárláskori összeg és a megtekintett leckék szerepelnek. Melyik mutatók számolhatók ki ezekből?'
   if(pass){state.spec=true;save();updateStatus()}
  }
  if(state.spec){$('#income').selectedIndex=$('#progress').selectedIndex=1;$('#spec').click()}
 }
 if(id===53||id===58)choices('Oktatói statisztikák','Válts oktatót a mintaadatokon. Figyeld meg, hogy a panelek egyszerre frissülnek-e.',['Sarah Chen','Marcus Johnson','Új oktató'],i=>{
  if(i===2)return '<b>Még nincs kurzusod.</b><p>Az első kurzus után jelennek meg a statisztikák.</p>'
  const name=i?'Marcus':'Sarah',rows=purchases.filter(r=>r.instructor===name)
  const gross=rows.reduce((s,r)=>s+r.amountPaid,0)
  return tableHTML([['Kurzus','Bruttó','Oktatói rész'],[i?'Node.js':'TypeScript',gross,gross*.8]])+tableHTML([['Haladás','Kvízsiker','Országonkénti forgalom'],i?['50%','1 / 2','HU 90']:['75%','2 / 2','HU 100 · AT 50']])
 })
 if(id===61){
  const ideas=course[60].blocks.find(b=>b[0]==='table')[1].slice(1)
  show('Szabadon választott feladat','Válassz az eredeti tíz ötletből, és rögzítsd a saját tervedet. A lentebbi, külön értékelt kódpróba a könyvjelzőket használja.','<select aria-label="Feladat" id="idea">'+ideas.map(r=>'<option>'+esc(r[1])+'</option>').join('')+'</select><p id="issue"></p>'+['Mi fér bele az első változatba?','Mit hagysz későbbre?','Hogyan építed meg és hogyan ellenőrzöd?'].map(t=>'<label>'+t+'<textarea rows="3" maxlength="2500"></textarea></label>').join(''))
  const loadIdea=()=>{
   const id=$('#idea').selectedIndex
   $('#issue').textContent=ideas[id][2]+' · '+ideas[id][4]
   state.plans??={};state.plans[id]??=[]
   $$('#demo textarea').forEach((field,i)=>{field.value=state.plans[id][i]||'';field.oninput=()=>{state.plans[id][i]=field.value;save()}})
  }
  $('#idea').onchange=loadIdea;loadIdea()
 }
}
