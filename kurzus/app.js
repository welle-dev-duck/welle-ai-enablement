'use strict'
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const main=$('main'), dialog=$('dialog')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const modules=['Mielőtt elkezdjük','Alapfogalmak','Ismerkedés a Claude Code-dal','Alapok','Az ügynök irányítása','Megvalósítás és átadás']
const begin=[1,10,21,28,40,49,62], mod=id=>begin.findIndex(x=>x>id)-1
const pad=x=>String(x).padStart(2,'0')
const required=[29,31,32,33,35,41,43,47,51,52,53,58,61]
const quizzes=makeQuizzes(course,prompts,project,begin)
const nextReq=()=>required.find(i=>!complete(i))
const nameOf=i=>esc(course[i-1].title)
const range=(start,end)=>Array.from({length:end-start},(_,i)=>i+start)
const arr=range(1,62)
const lessonPath=id=>'lesson/'+id+(state.notes?'/notes':'')
const item=(id,c='')=>'<a class="item '+c+'" href="#'+lessonPath(id)+'"><span>'+pad(id)+'</span><strong>'+nameOf(id)+'</strong><span class="meta">'+(complete(id)?'✓ Kész':required.includes(id)?(id===61?'Záróprojekt':'Kijelölt'):'')+'</span></a>'
const anchor=(to,label,cls='primary')=>'<a href="#'+(/^lesson\/\d+$/.test(to)?lessonPath(to.split('/')[1]):to)+'" class="'+cls+'">'+label+' <span aria-hidden="true">↗</span></a>'
const btn=(a,t,c='plain')=>'<button type="button" class="'+c+'" data-action="'+a+'">'+t+'</button>'
function fresh(){return {seed:Math.floor(Math.random()*1e8),voice:'fb',rate:1,correct:{},tried:{},runs:{},order:{},dialogs:{},visited:{},exams:[[],[]],group:'',mode:'group',person:'',last:0}}
const key='welle-course-cadence-1'
let state=fresh(), storage=true
try{state={...state,...JSON.parse(localStorage.getItem(key))}}catch{}
if(!Object.hasOwn(narrators,state.voice))state.voice='fb'
if(!speeds.includes(state.rate))state.rate=1
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{storage=false}
 $('#storage').textContent=storage?'Haladás mentve ezen az eszközön':'A mentés nem elérhető ebben a böngészőben'
}
const good=id=>!!state.correct[id]
function practiceDone(id){return (id!==51||!!state.spec)&&(!labs[id]||state.runs[id]?.pass)&&(!sequences[id]||state.order[id])}
function complete(id){return practiceDone(id)&&quizzes[mod(id)].every(x=>x.id!==id||good(x.key))}
function nextTask(id){
 if(!id)return anchor('results','Kurzus teljesítve','link')
 return practiceDone(id)?anchor('quiz/'+(mod(id)+1),(mod(id)+1)+'. fejezet · Kvíz','link'):anchor('lesson/'+id,'Következő kijelölt · '+pad(id),'link')
}
const count=()=>required.filter(complete).length
const meter=(a,b)=>'<progress value="'+a+'" max="'+b+'" aria-label="Teljesítés"></progress>'
let active=0, toastTimer
function notify(t){$('#toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3500)}
function openDialog(html){
 dialog.innerHTML='<div class="end">'+btn('close','×','close')+'</div>'+html
 dialog.querySelector('.close').setAttribute('aria-label','Bezárás')
 if(!dialog.open)dialog.showModal()
}
function shuffled(k,n){
 let a=range(0,n),seed=state.seed
 for(const c of String(k))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
 for(let j=n-1;j>0;j--){
  seed=(seed+0x9e3779b9)>>>0
  let t=Math.imul(seed^(seed>>>16),0x21f0aaad)
  t=Math.imul(t^(t>>>15),0x735a2d97)
  const i=((t^(t>>>15))>>>0)%(j+1)
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function home(overview=false){
 const next=nextReq(), last=state.last||1, resume=state.lastQuiz
 const chapterList=modules.map((m,i)=>{
  const here=overview&&(resume?resume===i+1:state.last&&mod(last)===i)
  const size=begin[i+1]-begin[i]
  return `<details ${!overview&&(resume?resume===i+1:mod(last)===i)?'open':''}>
  <summary><span>${pad(i+1)}</span><b>${m}</b><small>${here?'<strong class="here">Itt tartasz · '+(resume?'Kvíz':last+'. lecke')+'</strong>':(i===2?'Választható · ':'')+size+' lecke'}</small></summary>
  ${range(begin[i],begin[i+1]).map(n=>item(n,here&&!resume&&n===last?'active':'')).join('')}${quizLink(i)}</details>`
 }).join('')
 main.innerHTML=`
 ${overview?'':`<section class="hero"><div>
 <div class="eyebrow">Welle Engineering &nbsp; / &nbsp; Interaktív kurzus</div>
 <h1>Fejlesztés<br><em>AI-val.</em></h1>
 <p>Fejleszd a Cadence kurzusplatformot egy AI-ügynökkel. A csillagos értékeléstől az oktatói statisztikákig végigköveted, hogyan lesz egy ötletből tesztelt funkció.</p>
 <div class="actions">${!resume&&!state.last&&!tested(0)&&!state.exams[1].length?anchor('exam/0',state.exams[0].length?'Előmérés folytatása':'Előmérés')+anchor('lesson/1','Első lecke','link'):(resume?anchor('quiz/'+resume,'Folytatás · '+resume+'. fejezet kvíze'):anchor('lesson/'+last,state.last?'Folytatás · '+pad(last)+'. lecke':'Első lecke'))+anchor(tested(0)||state.exams[1].length?'results':'exam/0',tested(0)||state.exams[1].length?'Eredményeim':'Előmérés','link')}<a class="link" href="#notes">Képes jegyzetek</a></div>
 </div><div class="art"><svg viewBox="0 0 600 380" aria-hidden="true"><path d="M8 334H155Q180 334 180 309V247Q180 222 205 222H350Q375 222 375 197V115Q375 90 400 90H680"/><circle cx="8" cy="334" r="6"/><circle cx="180" cy="268" r="6"/></svg><img alt="" src="../landing/assets/plane.webp"></div></section>`}
 <div class="outline${overview?' overview':''}"><section><div class="row">${overview?'<h1>Összes fejezet</h1>':'<h2>Tanmenet</h2>'}<span class="muted">6 fejezet · 61 lecke</span></div>
 <input id="search" type="search" placeholder="Keresés a leckékben…" aria-label="Keresés a leckékben"><div id="found"></div>
 <div id="chapters">${chapterList}</div>
 </section><aside><div class="paper"><div class="row"><b>Teljesítés</b><strong>${count()} / ${required.length}</strong></div>${meter(count(),required.length)}
 <p>Mind a hat fejezet végén egy kvíz vár. A teljesítéshez a 12 kijelölt gyakorlat, a záróprojekt és a hozzájuk tartozó kvízkérdések helyes megoldása kell.</p>
 ${nextTask(next)}
 </div><h3>Tudásmérés</h3><p>Az elő- és utómérés a fejlődésedet mutatja. Az eredményed nem feltétele a teljesítésnek.</p>
 ${anchor('results','Eredményeim','link')}<h3>Felolvasás</h3><p>Válassz tizennégy magyar hang közül, és állítsd be a tempót. A felolvasott mondatot kiemeljük, és a szöveg együtt gördül a hanggal.</p>${btn('settings','Hang kiválasztása','link')}</aside></div>`
 $('#search').oninput=e=>{
  const q=e.target.value.toLocaleLowerCase('hu').trim()
  $('#chapters').hidden=!!q
  $('#found').innerHTML=q?arr.filter(n=>JSON.stringify([course[n-1].blocks,course[n-1].questions]).toLocaleLowerCase('hu').includes(q)).map(n=>item(n)).join('')||'<p>Nincs találat.</p>':''
 }
}
function getNarration(voice){
 return {times:course[active-1][voice],src:"audio/"+voice+"/"+active+".mp3"}
}
const smallScreen=matchMedia('(max-width:740px)')
function updateOutline(){
 const reader=$('.reader')
 if(!reader)return
 const open=smallScreen.matches?reader.classList.contains('mobileOpen'):!state.outlineClosed
 reader.classList.toggle('folded',!open)
 $('#toggleOutline').setAttribute('aria-expanded',String(open))
 $('#toggleOutline').title=open?'Tanmenet összecsukása':'Tanmenet kinyitása'
}
smallScreen.addEventListener('change',updateOutline)
let playerResize
function connectPlayer(f){
 const a=$('#listen'),pane=$('#transcript'),lines=$$('#transcript .spoken'),follow=$('#follow')
 const reader=$('.reader'),player=pane.closest('.lessonPlayer'),dock=$('.dock')
 const toolbar=$('.lessonTools')
 function measureBars(){
  document.documentElement.style.setProperty('--lesson-tools-height',toolbar.offsetHeight+'px')
  reader.style.setProperty('--dock-height',dock.offsetHeight+'px')
 }
 const presenting=()=>reader.classList.contains('presenting')
 const boxed=()=>presenting()||player.classList.contains('expanded')
 function fitPlayer(){
  if(!boxed()||!follow.checked||a.paused||dialog.open)return
  const bounds=player.getBoundingClientRect()
  if(bounds.height<=innerHeight-toolbar.offsetHeight&&(bounds.bottom>innerHeight||bounds.top<toolbar.offsetHeight)){
   player.scrollIntoView({block:'nearest'})
  }
 }
 const times=()=>f[a.dataset.voice]
 let old=-1,frame,stopTimer,single=null,manual=false
 a.defaultPlaybackRate=a.playbackRate=state.rate
 bindPlaybackBar(a,times,()=>mode(null))
 follow.checked=state.follow!==false
 const smaller=$('#fontDown'),larger=$('#fontUp'),resetSize=$('#fontSize')
 function applySize(){
  const normal=Math.max(18,Math.min(28,2*Math.round(innerWidth*.0165/2)))
  const size=Number.isInteger(state.slideFont)?Math.max(14,Math.min(48,state.slideFont)):normal
  pane.style.setProperty('--slide-font',size+'px')
  resetSize.textContent=size+' px'
  resetSize.setAttribute('aria-label','Betűméret '+size+' képpont. Alapméret visszaállítása')
  smaller.disabled=size<=14
  larger.disabled=size>=48
 }
 function resizeText(delta){
  changeLayout(()=>{
   if(delta)state.slideFont=parseInt(resetSize.textContent,10)+delta
   else delete state.slideFont
   applySize()
   save()
  })
 }
 smaller.onclick=()=>resizeText(-2)
 larger.onclick=()=>resizeText(2)
 resetSize.onclick=()=>resizeText(0)
 applySize()
 function mode(i){
  clearTimeout(stopTimer)
  single=i
  $('#playHint').textContent=i===null?'A lejátszó folyamatosan olvas. Kattints egy mondatra, ha csak azt hallgatnád meg.':'Csak a kiválasztott mondat hangzik el.'
 }
 function track(line){
  if(!follow.checked||dialog.open)return
  if(boxed()){
   // A lecke két végén a természetes görgetési határnál állunk meg.
   if(line===lines[0]){pane.scrollTop=0;return}
   if(line===lines.at(-1)){pane.scrollTop=pane.scrollHeight;return}
   const panel=pane.getBoundingClientRect()
   const rect=line.getBoundingClientRect()
   const delta=rect.top+rect.height/2-(panel.top+panel.height/2)
   if(Math.abs(delta)>.5)pane.scrollTop+=delta
   return
  }
  if(manual)return
  const rect=line.getBoundingClientRect()
  const top=toolbar.offsetHeight+dock.offsetHeight+16,bottom=innerHeight-16
  if(rect.top<top||rect.bottom>bottom){
   const target=top+Math.max(0,(bottom-top-rect.height)/2)
   window.scrollBy({top:rect.top-target,behavior:'instant'})
  }
 }
 function sync(reposition=false){
  if(!a.isConnected)return
  const i=a.ended?-1:stampIndex(times(),Math.round(a.currentTime*1000))
  const changed=old!==i
  if(changed){
   lines[old]?.removeAttribute('aria-current')
   old=i
   manual=false
   $('#position').textContent=(i<0?lines.length:i+1)+' / '+lines.length
   lines[i]?.setAttribute('aria-current','true')
  }
  // Lejátszás közben csak a mondatváltás igazítja a szöveget.
  if(i>=0&&(changed||reposition))track(lines[i])
 }
 // Az időbélyeg előtti 60 ms még a mondatok közötti csend része.
 function checkStop(){
  clearTimeout(stopTimer)
  if(single===null||a.paused||a.seeking||!a.isConnected)return
  const left=times()[single+1]-60-a.currentTime*1000
  if(left>0){
   stopTimer=setTimeout(checkStop,Math.max(8,left/a.playbackRate))
   return
  }
  a.pause()
  mode(null)
 }
 function tick(){
  if(!a.isConnected||a.paused)return
  if(single!==null&&a.currentTime*1000>=times()[single+1]-60)checkStop()
  sync()
  frame=requestAnimationFrame(tick)
 }
 a.onplay=()=>{
  if(!a.isConnected)return
  manual=false
  fitPlayer()
  cancelAnimationFrame(frame);checkStop();tick()
 }
 a.onpause=()=>{cancelAnimationFrame(frame);clearTimeout(stopTimer)}
 a.onratechange=checkStop
 a.ontimeupdate=()=>{if(a.currentTime||old>=0)sync()}
 a.onseeking=()=>{
  if(!a.isConnected)return
  if(single!==null&&stampIndex(times(),Math.round(a.currentTime*1000))!==single)mode(null)
 }
 a.onseeked=()=>{sync();checkStop()}
 a.onended=()=>{if(a.isConnected){mode(null);sync()}}
 document.onvisibilitychange=()=>{if(document.hidden&&single!==null)a.pause()}
 for(const event of ['wheel','touchmove','pointerdown','keydown']){
  pane.addEventListener(event,()=>{manual=true},{passive:true})
 }
 follow.onchange=()=>{
  state.follow=follow.checked;manual=false;save()
  if(state.follow)sync(true)
 }
 function seek(i,once=false){
  i=Math.max(0,Math.min(lines.length-1,i))
  manual=false
  mode(once?i:null)
  a.currentTime=times()[i]/1000
  sync(true)
  if(once)a.play().catch(err=>{
   if(a.isConnected&&err.name!=='AbortError'){mode(null);notify('A felolvasást nem sikerült elindítani.')}
  })
 }
 $('#prevLine').onclick=()=>seek(old-1)
 $('#nextLine').onclick=()=>seek(Math.max(old,0)+1)
 function changeLayout(change){
  const top=Math.max(dock.getBoundingClientRect().bottom,pane.getBoundingClientRect().top)
  const anchor=Array.from(pane.children).find(el=>el.getBoundingClientRect().bottom>top)
  const offset=anchor?anchor.getBoundingClientRect().top-top:0
  const atStart=pane.scrollTop===0&&window.scrollY===0
  change()
  measureBars()
  if(old>=0&&follow.checked&&(presenting()||!manual))sync(true)
  else if(anchor&&!atStart){
   if(boxed())pane.scrollTop+=anchor.getBoundingClientRect().top-pane.getBoundingClientRect().top-offset
   else window.scrollBy(0,anchor.getBoundingClientRect().top-toolbar.offsetHeight-dock.offsetHeight-offset)
  }
  fitPlayer()
 }
 const noteButton=$('#noteView')
 const inNotes=()=>reader.classList.contains('noting')
 function setView(present,notes=false){
  reader.classList.toggle('noting',notes)
  noteButton.setAttribute('aria-pressed',String(notes))
  state.notes=notes
  for(const a of reader.querySelectorAll('a[href^="#lesson/"]'))a.setAttribute('href','#'+lessonPath(a.hash.split('/')[1]))
  reader.querySelector('.allChapters').setAttribute('href',notes?'#notes':'#chapters')
  if(notes)a.pause()
  reader.classList.toggle('presenting',present)
  $('#studyView').setAttribute('aria-pressed',String(!present&&!notes))
  $('#slideView').setAttribute('aria-pressed',String(present))
  pane.setAttribute('aria-label',present?'Prezentáció szövege':'Leckeszöveg')
 }
 const openNotes=location.hash==='#lesson/'+f.id+'/notes'
 setView(!openNotes&&state.presentation===true,openNotes)
 connectNotebook($('#notebook'),f)
 updateOutline()
 playerResize?.disconnect()
 measureBars()
 playerResize=new ResizeObserver(()=>{
  if(!pane.isConnected)return
  measureBars()
  if(!presenting())return
  applySize()
  if(old>=0&&follow.checked)sync(true)
 })
 for(const el of [toolbar,dock,pane])playerResize.observe(el,{box:'border-box'})
 $('#toggleOutline').onclick=()=>{
  const toggle=()=>{
   if(smallScreen.matches)reader.classList.toggle('mobileOpen')
   else state.outlineClosed=!state.outlineClosed
   updateOutline()
  }
  if(inNotes()||smallScreen.matches)toggle()
  else changeLayout(toggle)
  save()
 }
 for(const button of $$('.viewSwitch button')){
  button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return
   const present=button.id==='slideView'
   const notes=button===noteButton
   if(notes||inNotes()){
    setView(present,notes)
    history.replaceState(null,'','#lesson/'+f.id+(notes?'/notes':''))
    window.scrollTo(0,0)
   }else{
    changeLayout(()=>setView(present))
    if(present&&player.getBoundingClientRect().top<toolbar.offsetHeight)player.scrollIntoView({block:"start"})
   }
   if(!notes)state.presentation=present
   save()
  }
 }
 const practice=$('#toPractice')
 if(!$('#practiceStart').querySelector('figure,.branch,#demo:not(:empty),#seq,#lab,#solution'))practice.hidden=true
 practice.onclick=()=>{
  a.pause()
  $('#studyView').click()
  const first=$('#practiceStart')
  first.focus({preventScroll:true})
  first.scrollIntoView({block:'start'})
 }
 const expand=$('#expandReader')
 expand.onclick=()=>{
  changeLayout(()=>{
   const wide=player.classList.toggle('expanded')
   expand.setAttribute('aria-pressed',String(wide))
   expand.title=wide?'Vissza a normál nézethez (Esc)':'Olvasó nagyítása'
  })
  expand.focus({preventScroll:true})
 }
 pane.onclick=e=>{
  const span=e.target.closest('.spoken')
  if(!span||!window.getSelection().isCollapsed)return
  seek(+span.dataset.say,true)
 }
 pane.onkeydown=e=>{
  const span=e.target.closest('.spoken')
  if(span&&e.target.matches('[role="button"]')&&['Enter',' '].includes(e.key)){
   e.preventDefault()
   if(!e.repeat)seek(+span.dataset.say,true)
  }
 }
 mode(null)
}
function options(key,q,exam=false){
 const choice=state.tried[key]
 return '<div class="answers">'+shuffled(key,q.length-2).map((i,n)=>btn((exam?'exam:':'choose:')+key+':'+i,'<b>'+String.fromCharCode(65+n)+'</b><span>'+esc(q[i+1])+'</span>','answer '+(!exam&&choice===i?(i===0?'ok':'wrong'):'')+(exam&&chosen===i?'picked':''))).join('')+'</div>'
}
function question(k,q){
 let ix=state.tried[k]
 return '<h3>'+esc(q[0])+'</h3>'+options(k,q)+(ix===undefined?'':'<div role="status" class="feedback '+(ix===0?'success':'')+'"><b>'+(ix===0?'Helyes.':'Gondold át még egyszer.')+'</b> '+esc(q.at(-1))+'</div>')
}
function tableHTML(rows){
 return '<div class="scroll"><table>'+rows.map((r,i)=>'<tr>'+r.map(x=>i?'<td>'+esc(x)+'</td>':'<th scope="col">'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'
}
function blocks(list,start=0){
 let n=start
 return list.map(([kind,body,say])=>{
  if(kind==='table')return tableHTML(body)
  const t=say?body.map(s=>'<span class="spoken" role="button" tabindex="0" title="Csak ezt a mondatot hallgatom meg" data-say="'+n+++'">'+esc(s)+'</span>').join(' '):esc(body)
  switch(kind){
   case 'title':return '<h1>'+t+'</h1>'
   case 'goal':case 'recap':return '<section class="study '+kind+'"><div class="eyebrow">'+(kind==='goal'?'A lecke célja':'Amit érdemes megjegyezni')+'</div>'+t+'</section>'
   case 'code':return '<pre class="code">'+t+'</pre>'
   case 'h':return '<h2>'+t+'</h2>'
   case 'ref':return '<div class="ref">'+t+'</div>'
   case 'task':return '<div class="task"><input type="checkbox" aria-label="Lépés megjelölése" data-task="'+list.findIndex(b=>b[1]===body)+'"><div>'+t+'</div></div>'
   case 'li':return '<div class="bullet">'+t+'</div>'
   default:{
    const captions={
     'Egy diák megjegyzést ír:':'Olivia · Hol nyílik meg az adatbázis-kapcsolat?',
     'Az oktató válaszol:':'Oktató · Az app/db/index.ts fájlban keresd a kapcsolat első használatát.',
     'Szerkesztés után „(edited)” jelzés:':'Olivia (edited) · Mikor nyílik meg először a kapcsolat?',
     'A törölt hozzászólás helye látható marad.':'[Törölt hozzászólás] → Az oktató válasza továbbra is látható.',
     'Az oktatónak várólistája van:':'Unanswered Questions · Connecting to a Database · Válasz írása',
     'Amikor ellenőrzést kértek, webes keresést indított:':'Web Search → API pricing → az árak összevetése a forrással',
     'Például npm run typecheck:':'! npm run typecheck\\nCannot find module "zod"'
    }
    const caption=captions[String(body)]
    return '<p>'+t+'</p>'+(caption?'<pre class="code">'+esc(caption).replaceAll('\\n','\n')+'</pre>':'')
   }
  }
 }).join('')
}
function diagram(id){
 const flow={
  1:['Kifaggatás','Spec','Ticketek','Megvalósítás','Átnézés'],
  6:['schema.ts','db:generate','db:migrate','data.db'],
  12:['Kérés','Write','Eszköz eredménye','Újabb kérés'],
  33:['Csillagok','Közös konstansok','1–5'],
  35:['/grill-me','Közös döntés','Megvalósítás','/clear'],
  43:['pricePaid','Migráció','amountPaid'],
  51:['/grill-me','/to-spec','/to-tickets','/implement']
 }[id]
 if(flow)return '<figure><figcaption>Cadence · A folyamat</figcaption><div class="flow">'+flow.map(x=>'<span>'+x+'</span>').join('')+'</div></figure>'
 if(id===14)return '<figure><label>Hány csapat indul a bajnokságban?<input type="range" min="2" max="30" value="5" id="teams"></label><output id="pairs"></output></figure>'
 if(id===58)return '<figure><figcaption>Az oktatói statisztikák függőségei</figcaption><div class="fork"><b>#5 Alapozás → #6 Oldalváz</b><svg viewBox="0 0 200 30" aria-hidden="true"><path d="M100 0V15H20V30 M100 15H180V30"/></svg><div><b>#7 Áttekintés</b><b>#8 Részletek → #9 Kvíz és országok</b></div></div></figure>'
 return ''
}
function lesson(id){
 state.notes=location.hash==='#lesson/'+id+'/notes'
 active=state.last=id;state.lastQuiz=null;state.visited[id]=true;save()
 const f=course[id-1],m=mod(id),d=dialogues[id]
 main.innerHTML=`<div class="reader">
 <div class="lessonTools">
 <a class="allChapters" href="#chapters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Összes fejezet</a>
 <button id="toggleOutline" aria-controls="outlineList" aria-expanded="true">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16"/><path class="foldArrow" d="m16.5 9-3 3 3 3"/></svg>Tanmenet</button>
 <div class="lessonLabel">${pad(id)} / 61 <span>· &nbsp; ${modules[m]}${required.includes(id)?' &nbsp; / &nbsp; Kijelölt':''}</span></div>
 <div class="viewSwitch" role="group" aria-label="Leckenézet">
 <button id="studyView" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>Tananyag</button>
 <button id="slideView" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/></svg>Prezentáció</button>
 <button id="noteView" aria-controls="notebook" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="16" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h6m-6 4h5"/></svg>Jegyzet</button>
 </div></div>
 <aside class="side" id="outlineList" aria-label="Fejezet leckéi">
 <div class="row"><b>${pad(m+1)} / 06</b><small>${count()} / 13 kijelölt</small></div>${meter(count(),13)}
 <h3>${modules[m]}</h3><div>${range(begin[m],begin[m+1]).map(n=>item(n,n===id?'active':'')).join('')}${quizLink(m)}</div></aside>
 <article>
 ${id===1?firstNotebook():lessonNotebook(f)}
 <section class="lessonPlayer" aria-label="Lecke és felolvasás">
 ${narrationDock()}
 <div id="transcript" class="reading" role="region" aria-label="Görgethető leckeszöveg" aria-describedby="playHint" tabindex="0">
 ${blocks(f.blocks.slice(0,2))}
 ${blocks(f.blocks.slice(2),f.blocks[0][1].length+f.blocks[1][1].length)}
 </div>
 <div class="hint" id="playHint"></div></section>
 <div class="studyOnly">
 <div class="ref"><strong>Forrásjegyzet</strong> · Matt Pocock, AI Coding Crash Course · Cadence<br> A verziók és árak a felvétel idejére vonatkoznak. A helyi feladatokhoz minden itt van, a parancsokat nem kell futtatnod.</div>
 <div id="practiceStart" tabindex="-1">
 ${diagram(id)}
 ${d?`<section class="branch"><div class="eyebrow">Gyakorló párbeszéd · előre megírt válaszok</div><h3>${d[0]}</h3>${d.slice(1).map((x,i)=>'<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>').join('')}</section>`:''}
 <section id="demo"></section>
 ${sequences[id]?'<section class="practice" id="seq"></section>':''}
 ${labs[id]?'<section id="lab"></section>':''}
 ${f.solution.length?'<details id="solution" class="reading"><summary><b>Megoldás lépésről lépésre</b></summary>'+blocks(f.solution)+'</details>':''}
 <div id="status"></div></div></div>
 <div class="row next">${id>1?anchor('lesson/'+(id-1),'Előző','link'):''}<button class="link" id="toPractice">Gyakorlatok</button>${id<61&&id===begin[m+1]-1?'<a class="link nbForward" href="#lesson/'+(id+1)+'/notes">Következő jegyzet</a>':''}${id===begin[m+1]-1?anchor('quiz/'+(m+1),'Fejezetzáró kvíz'):anchor('lesson/'+(id+1),'Következő lecke')}</div></article></div>`
 addLessonNotes($('#transcript'))
 if($('#solution'))addLessonNotes($('#solution'),true)
 demo(id)
 connectPlayer(f)
 if(id===14){
  const slider=$('#teams')
  slider.oninput=()=>{const n=+slider.value;$('#pairs').textContent=n+' csapat · '+n+' × '+(n-1)+' / 2 = '+n*(n-1)/2+' mérkőzés'}
  slider.oninput()
 }
 for(const box of $$('[data-task]')){
  const k=id+'-'+box.dataset.task
  box.checked=!!state.tasks?.[k]
  box.onchange=()=>{state.tasks??={};state.tasks[k]=box.checked;save()}
 }
  if(sequences[id]){sequence=[];drawSeq()}
 if(labs[id]){labChoice=state.runs[id]?.choice||0;part=state.runs[id]?.part||0;drawLab()}
 updateStatus()
}
function updateStatus(){
 save()
 const el=$('#status')
 if(!el)return
 let todo=[]
 if(active===51&&!state.spec)todo.push('specifikáció összeállítása')
 if(labs[active]&&!state.runs[active]?.pass)todo.push('sikeres kódfuttatás')
 if(sequences[active]&&!state.order[active])todo.push('sorrend')
 el.innerHTML=!required.includes(active)?'':todo.length?'<p>Még hátravan · '+todo.join(', ')+'</p>':complete(active)?'<div class="success feedback">✓ '+(active===61?'Záróprojekt':'Gyakorlat')+' teljesítve</div>':'<p>A gyakorlati rész kész. A kapcsolódó kérdéseket a fejezetzáró kvízben találod.</p>'
 $('.side progress').value=count();$('.side small').textContent=count()+' / 13 kijelölt'
 $('.side .active .meta').textContent=complete(active)?'✓':required.includes(active)?'Kijelölt':''
}
let sequence=[],labChoice=0,part=0
function drawSeq(){
 const [title,list]=sequences[active]
 const left=shuffled('s'+active,list.length).filter(i=>!sequence.includes(i))
 const done=left.length===0
 if(done && sequence.every((x,j)=>x===j))state.order[active]=true
 $('#seq').innerHTML='<div class="eyebrow">Sorrend</div><h3>'+title+'</h3><p>Válaszd ki a lépéseket időrendben.</p><ol>'+sequence.map(i=>'<li>'+list[i]+'</li>').join('')+'</ol>'+left.map(i=>btn('seq:'+i,list[i],'answer')).join('')+(done?'<p role="status">'+(sequence.every((x,j)=>x===j)?'✓ Helyes sorrend.':'Valamelyik lépés megelőzte a saját feltételét. Próbáld újra.')+'</p>':'')+btn('seq:reset','Újrakezdés','link')
 updateStatus()
}
function drawLab(){
 const id=active,[title,body,fs,samples]=labs[id],shown=state.runs[id]
 $('#lab').innerHTML=`<div class="eyebrow">Kódműhely · a böngészőben fut</div><h2>${title}</h2><p>${body}</p>
 ${id===33?'<figure><figcaption>Cadence · Próbáld ki az értékelést</figcaption><div id="starDemo"></div></figure>':''}
 <details><summary>Bemenetek és elvárt eredmények</summary>${tableHTML([['Próba','Bemenet','Elvárás'],...samples.map(([n,x,y])=>[n,JSON.stringify(x),JSON.stringify(y)])])}</details>
 <label>Kódváltozat<select id="snippet">${fs.map((f,i)=>'<option value="'+i+'">'+String.fromCharCode(65+i)+' változat</option>').join('')}</select></label>
 <pre class="code" id="code"></pre><div class="actions">${btn('run','▷ &nbsp; Tesztek futtatása','primary')}${btn('restore','Kezdőváltozat','link')}</div>
 <div id="output" aria-live="polite"></div>`
 function display(){
  $('#code').textContent=String(fs[labChoice])
  $('#output').innerHTML=shown&&shown.choice===labChoice?reportRun(shown):'<p>Ez a változat még nincs ellenőrizve.</p>'
 }
 $('#snippet').value=labChoice
 $('#snippet').onchange=e=>{labChoice=+e.target.value;display()}
 display()
 if(id===33)stars()
}
function stars(){
 const ratings=[4,5,...(state.rating?[state.rating]:[])]
 const avg=(ratings.reduce((a,b)=>a+b)/ratings.length).toLocaleString('hu-HU',{maximumFractionDigits:2})
 $('#starDemo').innerHTML='<div>Kurzuslista · TypeScript &nbsp; ★ '+avg+'</div><h3>TypeScript · Adatlap</h3>'+range(1,6).map(n=>'<button aria-label="'+n+' csillag" aria-pressed="'+(state.rating===n)+'" data-star="'+n+'">'+(n<=state.rating?'★':'☆')+'</button>').join('')+'<p aria-live="polite">Átlag · '+avg+' / 5 · '+ratings.length+' értékelés</p>'
 for(const el of $$('[data-star]'))el.onclick=()=>{state.rating=+el.dataset.star;save();stars();$('[data-star="'+state.rating+'"]').focus({preventScroll:true})}
}
function reportRun(r){
 return '<h3>'+(r.pass?'✓ Minden próba sikerült':'Van még eltérés')+'</h3>'+r.checks.map(([title,a,b,ok])=>'<p class="run '+(ok?'pass':'fail')+'"><strong>'+(ok?'✓ ':'× ')+esc(title)+'</strong><br>Mért eredmény · '+esc(a)+'<br>Elvárt eredmény · '+esc(b)+'</p>').join('')
}
let chosen=null
const examQuestions=v=>assessments[v].concat(caseQuestions(v))
const tested=v=>state.exams[v].length===20
function grade(v){
 if(!tested(v))return null
 const scores=[0,0,0,0,0]
 state.exams[v].forEach((a,i)=>{if(a===0)scores[Math.min(4,Math.floor(i/3))]++})
 return scores
}
const total=s=>s.reduce((x,y)=>x+y,0)
const signed=n=>n>0?'+'+n:String(n).replace('-','−')
function assessment(v){
 const answers=state.exams[v],i=answers.length
 const name=v?'Utómérés':'Előmérés'
 if(tested(v)){results();return}
 if(!v&&state.exams[1].length){main.innerHTML='<section class="sheet"><h1>Az utómérés már elkezdődött</h1><p>Utólag nem tudunk kiinduló mérést rögzíteni.</p>'+anchor('results','Eredményeim')+'</section>';return}
 const q=examQuestions(v)[i],c=cases[v][i<16?0:1]
 main.innerHTML=`<section class="sheet exam"><a class="link" href="#results">← Mérések</a><div class="row"><h1>${name}</h1><b>${i+1} / 20</b></div>${meter(i,20)}
 ${!i?'<p>12 kérdés és két négylépéses eset. Egy döntés egy pont. A véglegesített válaszaidat mentjük, a magyarázatokat az utómérés után kapod meg.</p>':''}
 ${!i&&v&&!tested(0)?'<p class="feedback">Előmérés nélkül csak a végső pontszámot látod. Az első válasz mentése után az előmérés lezárul. <a href="#exam/0">Előmérés kitöltése</a></p>':''}
 ${!i&&v&&!complete(61)?'<p class="feedback">Az utómérést érdemes a záróprojekt után kitölteni. A mérés egyszer rögzíthető.</p>':''}
 ${i>=12?'<div class="paper"><b>'+c[0]+'</b><p>'+c[1]+'</p></div>':'<div class="eyebrow">'+domains[Math.floor(i/3)]+'</div>'}
 <h3>${q[0]}</h3><div id="options">${options(v+'-'+i,q,true)}</div>
 <div class="actions"><button id="submit" class="primary" data-action="submit:${v}" disabled>${i===19?'Mérés lezárása':'Válasz mentése →'}</button><a href="#results">Folytatás később</a></div></section>`
}
function points(g){
 return g?'<strong class="big">'+total(g)*5+'%</strong><span> '+total(g)+' / 20 pont</span>':'<p>Még nincs teljes mérés.</p>'
}
function results(){
 const a=grade(0),b=grade(1),next=nextReq()
 main.innerHTML=`<section class="sheet wide"><div class="eyebrow">Welle Engineering</div><h1>Eredményeim</h1>
 <h3>${next?'Kijelölt gyakorlatok · '+count()+' / 13':'✓ A kurzust teljesítetted'}</h3>${meter(count(),13)}
 <p>Az elő- és utómérés pontszáma nem befolyásolja a teljesítést. Az első véglegesített válaszokat hasonlítjuk össze.</p>
 <div class="pair">${[a,b].map((s,v)=>'<div class="paper"><b>'+(v?'Utómérés':'Előmérés')+'</b><div>'+points(s)+'</div>'+(!s?(!v&&state.exams[1].length?'Lezárva':anchor('exam/'+v,state.exams[v].length?'Folytatás · '+state.exams[v].length+'/20':'Mérés indítása','link')):'')+'</div>').join('')}</div>
 ${a&&b?'<h2>Változás · '+signed((total(b)-total(a))*5)+' százalékpont</h2>':''}
 ${a||b?scoreTable(a,b):''}
 ${b?[0,1].filter(tested).map(v=>'<details><summary>'+(v?'Utó':'Elő')+'mérés · válaszok és magyarázatok</summary>'+examQuestions(v).map((q,i)=>'<div class="review"><b>'+(i+1)+'. '+q[0]+'</b><p>Válaszod · '+q[1+state.exams[v][i]]+'</p>'+(state.exams[v][i]===0?'<b>✓ Helyes</b>':'<b>Helyes válasz · '+q[1]+'</b>')+'<p>'+q[4]+'</p></div>').join('')+'</details>').join(''):''}
 <h2>Fejezetzáró kvízek</h2>${modules.map((m,i)=>quizLink(i,pad(i+1)+' · '+m)).join('')}
 <h2>Teljesítési lista</h2>${required.map(i=>item(i)).join('')}
 <div class="actions">${!state.last?anchor('lesson/1','Első lecke'):next?nextTask(next):anchor('home','Tanmenet')}${anchor('company','Céges riport','link')}</div></section>`
}
function scoreTable(a,b){
 return '<div class="scroll"><table><thead><tr><th>Terület</th><th>Előtte</th><th>Utána</th></tr></thead><tbody>'+[...domains,'Gyakorlati esetek'].map((d,i)=>'<tr><td>'+d+'</td>'+[a,b].map(x=>'<td>'+(x?Math.round(100*x[i]/(i===4?8:3))+'%':'–')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function company(){
 main.innerHTML=`<section class="sheet wide"><div class="eyebrow">Welle Engineering · helyi fájlok</div><h1>Céges riport</h1>
 <p>A képzés szervezője adja meg a csoport nevét és a riport módját. A résztvevők adatfájljait a szervező összesíti. Az ügyfélnek csak a végleges riportot add át. Nincs automatikus adatküldés.</p>
 <div class="pair"><label>Csoport neve<input id="group" maxlength="60" placeholder="Például Őszi képzés" value="${esc(state.group)}"></label>
 <label>Riport módja<select id="mode"><option value="group">Csoportszintű összesítés</option><option value="named">Összesítés és név szerinti teljesítés</option></select></label></div>
 <h3>Résztvevő · saját eredmény átadása</h3>
 <label id="personLabel">Megjelenő név<input id="person" maxlength="70" value="${esc(state.person)}"></label>
 <p id="explain"></p>${btn('download','Saját adatfájl letöltése','primary')}
 <h3>Szervező · csoport összesítése</h3><p>Válaszd ki az azonos csoporthoz és módhoz tartozó JSON-fájlokat egyszerre. Egy résztvevő több mentéséből a legfrissebbet használjuk. Az összesítés az átadott fájlokra vonatkozik.</p>
 <label>Résztvevői adatfájlok<input id="files" type="file" accept=".json" multiple></label><div id="report" role="status"></div>
 <button class="primary" data-action="print" id="print" hidden>Ügyfélriport nyomtatása vagy mentése PDF-ként</button>
 <p class="muted">A helyi bemutatóban a fájlokat a felhasználó kezeli. Éles vállalati bevezetéshez külön hozzáférés-kezelés és hitelesített eredménytárolás szükséges.</p></section>`
 $('#mode').value=state.mode
 function read(){
   state.mode=$('#mode').value;state.group=$('#group').value.trim();state.person=$('#person').value.trim();save()
   $('#personLabel').hidden=state.mode!=='named'
   $('#explain').textContent='Az adatfájl tartalma egy véletlen azonosító, csoport, időpont, teljesítési állapot és az összesítéshez szükséges pontszámok területenként.'+(state.mode==='named'?' A nevedet és a teljesítési állapotodat külön fájlba mentjük.':' A neved kimarad.')+' A válaszok és a kód nem kerülnek bele. A fájl tartalma megnyitható, ezért csak a kijelölt szervezőnek add át.'
   $('#report').innerHTML='';$('#files').value='';$('#print').hidden=true
 }
 for(const s of ['#group','#mode','#person'])$(s).oninput=read
 read()
 $('#files').onchange=async e=>{
   const files=[...e.target.files];$('#print').hidden=true
   try{
    if(!state.group)throw Error('Add meg a csoport nevét.')
    if(files.some(f=>f.size>16000))throw Error('Túl nagy adatfájl.')
    const list=await Promise.all(files.map(async f=>JSON.parse(await f.text())))
    renderGroup(list)
   }catch{ $('#report').textContent='Ellenőrizd a csoport nevét, a riport módját és a kiválasztott Welle-adatfájlokat.' }
 }
}
function download(file,data){
 const a=document.createElement('a');a.download=file
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function exportReport(){
 if(!state.group||(state.mode==='named'&&!state.person)){notify('Add meg a szükséges neveket.');return}
 if(!state.id)state.id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 save()
 const data={version:2,group:state.group,mode:state.mode,time:Date.now(),done:!nextReq()}
 download('welle-meres-'+state.id.slice(-6)+'.json',{...data,id:state.id,before:grade(0),after:grade(1)})
 if(state.mode==='named')openDialog('<h2>Név szerinti teljesítés</h2><p>A mérési adatok mellett ezt a külön fájlt is add át a szervezőnek. Csak a nevet, a teljesítés állapotát és a csoport adatait tartalmazza.</p>'+btn('named','Teljesítési fájl letöltése','primary'))
}
function renderGroup(list){
 const entries=new Map(),names=new Map()
 const valid=s=>s===null||Array.isArray(s)&&s.length===5&&s.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i===4?8:3))
 for(const x of list){
  if(x.version!==2||x.group!==state.group||x.mode!==state.mode||typeof x.done!=='boolean'||!Number.isFinite(x.time))throw Error()
  if(x.person&&state.mode==='named'&&typeof x.person==='string'){
   if(!names.has(x.person)||names.get(x.person).time<x.time)names.set(x.person,x)
  }else if(typeof x.id==='string'&&valid(x.before)&&valid(x.after)){
   if(!entries.has(x.id)||entries.get(x.id).time<x.time)entries.set(x.id,x)
  }else throw Error()
 }
 const all=[...entries.values()],paired=all.filter(x=>x.before&&x.after)
 $('#print').hidden=false
 const avg=k=>range(0,5).map(i=>paired.reduce((s,x)=>s+x[k][i],0)/paired.length)
 const done=all.filter(x=>x.done).length
 $('#report').innerHTML='<h2>'+esc(state.group)+'</h2><p>Welle Engineering · Fejlesztés AI-val · '+new Date().toLocaleDateString('hu-HU')+'</p><p>Teljesítés · '+done+' / '+all.length+(all.length?' ('+Math.round(done/all.length*100)+'%)':'')+' · Mérési párok · '+paired.length+'</p><p>Az arány az átadott mérési fájlokra vonatkozik. A változás számításához mindkét kitöltés szükséges.</p>'+
 (paired.length>=3?'<h3>Átlagos változás · '+signed(Math.round((total(avg('after'))-total(avg('before')))*5))+' százalékpont</h3>'+scoreTable(avg('before'),avg('after')):'<p>Kompetenciánkénti eredmény legalább három mérési pártól látható.</p>')+
 (state.mode==='named'?'<h3>Név szerinti teljesítés</h3>'+([...names.values()].map(x=>'<div class="row review">'+esc(x.person)+'<b>'+(x.done?'Teljesítve':'Folyamatban')+'</b></div>').join('')||'Válaszd ki a teljesítési fájlokat is.'):'')
}
function route(){
 playerResize?.disconnect()
 document.onvisibilitychange=null
 if(dialog.open)dialog.close()
 $$('audio').forEach(x=>x.pause())
 active=0;chosen=null
 const [path,id]=location.hash.slice(1).split('/')
 if(path==='lesson'&&arr.includes(+id))lesson(+id)
 else if(path==='quiz'&&quizzes[+id-1])chapterQuiz(+id-1)
 else if(path==='results')results()
 else if(path==='exam'&&['0','1'].includes(id))assessment(+id)
 else if(path==='company')company()
 else if(path==='notes')notebookIndex()
 else home(path==='chapters')
 document.title=(active?nameOf(active):path==='notes'?'Képes jegyzetek':path==='quiz'&&quizzes[+id-1]?'Fejezetzáró kvíz · '+modules[+id-1]:path==='chapters'?'Összes fejezet':path==='company'?'Céges riport':path==='results'?'Eredményeim':'Fejlesztés AI-val')+' · Welle'
 $$('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(path==='company'?'company':['exam','results'].includes(path)?'results':'home')?'page':'false'))
 main.focus({preventScroll:true});window.scrollTo(0,0)
}
document.addEventListener('click',async e=>{
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 const target=e.target.closest('[data-action]')
 if(!target)return
 const [act,k,x]=target.dataset.action.split(':')
 if(act==='seq'){
   if(k==='reset')sequence=[];else sequence.push(+k)
   drawSeq()
 }else if(act==='run'){
   const id=active,choice=labChoice,extra=part
   const checks=await runLab(id,choice,extra)
   const result={choice,part:extra,checks,pass:checks.every(r=>r[3])}
   state.runs[id]=result;$('#output').innerHTML=reportRun(result);updateStatus()
   $('#output').scrollIntoView({block:'nearest'})
 }else if(act==='restore'){labChoice=part=0;drawLab()}
 else if(act==='exam'){
   chosen=+x;$$('#options button').forEach(b=>b.classList.toggle('picked',b===target));$('#submit').disabled=false
 }else if(act==='submit'&&chosen!==null){
   state.exams[+k].push(chosen);chosen=null;save()
   if(tested(+k))location.hash='results'
   else {assessment(+k);main.focus();window.scrollTo(0,0)}
 }else if(act==='settings'){$('#listen')?.pause();settings()}
 else if(act==='close')dialog.close()
 else if(act==='download')exportReport()
 else if(act==='print')window.print()
 else if(act==='named'){
   download('welle-teljesites.json',{version:2,group:state.group,mode:state.mode,time:Date.now(),done:!nextReq(),person:state.person})
   dialog.close()
 }
})
dialog.onclose=()=>{dialog.querySelector('audio')?.pause();dialog.innerHTML=''}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open)$('.lessonPlayer.expanded #expandReader')?.click()
})
window.addEventListener('hashchange',route)
save();route()
