'use strict'
const {entries,titles,tracks}=pronunciationData
const $=id=>document.getElementById(id)
const paths={
 left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
 open:'M6 18 18 6M6 6h12v12',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
 check:'m4 12 5 5L20 6',pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 sound:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 play:'M6 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'
}
function icon(name){
 const fill=['play','pause'].includes(name)?'currentColor':'none'
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const form=document.querySelector('form')
const voices=document.querySelectorAll('[data-voice]')
const filters=['query','category','lesson','status','source'].map($)
const storageKey='welle-pronunciation-v1'
let reviews=new Map(), voice='fb', current=0, results=[], ref, speed=1
function noStorage(){
 $('notice').textContent='A böngésző nem tudja tárolni az értékeléseket. Bezárás előtt mentsd le őket fájlba.'
}
try{
 const saved=new Map(JSON.parse(localStorage.getItem(storageKey)||'[]'))
 for(const {term,pron} of entries){
  const item=saved.get(term)
  if(item?.pron===pron&&['ok','fix'].includes(item.state))reviews.set(term,item)
 }
}catch{noStorage()}

const player=new Audio()
let active=null, timer
function playButtons(){
 const sample=active?.kind==='sample', sentence=active?.kind==='sentence'
 $('sample').innerHTML=icon(sample?'pause':'play')
 $('sample').ariaLabel=sample?'Hangminta megállítása':'Hangminta lejátszása'
 $('sentence').innerHTML=icon(sentence?'pause':'play')+(sentence?'Megállítás':'Jelenlegi felolvasás')
}
function progress(fraction){
 $('seek').value=Math.round(fraction*1000)
 const bars=$('bars').children
 for(let i=0;i<bars.length;i++)bars[i].classList.toggle('past',i<bars.length*fraction)
}
function stop(reset=true){
 active=null
 clearTimeout(timer)
 player.pause()
 if(reset)progress(0)
 playButtons()
}
function tick(){
 clearTimeout(timer)
 if(!active||player.seeking||player.paused)return
 const {start,end,kind}=active
 const now=player.currentTime*1000
 if(now>=end-5)return stop()
 if(kind==='sample')progress(Math.max(0,(now-start)/(end-start)))
 timer=setTimeout(tick,Math.min(35,(end-now)/speed))
}
player.onplaying=player.onseeked=player.ontimeupdate=tick
player.onended=()=>stop()
// A background tab can throttle the timer past the end of the selected clip.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&active)stop()
})
function play(kind){
 if(active?.kind===kind)return stop(kind!=='sample')
 const fraction=kind==='sample'?Number($('seek').value)/1000:0
 stop()
 $('error').textContent=''
 const isSample=kind==='sample'
 const url=isSample?'audio/kiejtes/'+voice+'.mp3':'audio/'+voice+'/'+ref[0]+'.mp3'
 const [start,end]=isSample?tracks[voice][current]:narrationTimes[ref[0]][voice].slice(ref[2],ref[2]+2)
 const clip=active={start,end,kind}
 if(player.getAttribute('src')!==url)player.src=url
 player.currentTime=(start+(end-start)*(fraction>=1?0:fraction))/1000
 player.playbackRate=speed
 playButtons()
 player.play().catch(()=>{
  if(active!==clip)return
  stop()
  $('error').textContent='Nem sikerült lejátszani a helyi hangfájlt. Ellenőrizd, hogy elérhető-e a(z) '+url+' fájl.'
 })
}
$('sample').onclick=()=>play('sample')
$('sentence').onclick=()=>play('sentence')
$('seek').oninput=()=>{
 const f=Number($('seek').value)/1000
 if(active?.kind==='sample')player.currentTime=(active.start+(active.end-active.start)*f)/1000
 progress(f)
}
$('speed').onclick=()=>{
 speed=speed===1 ? 0.8 : 1
 player.playbackRate=speed
 $('speed').textContent=speed.toLocaleString('hu')+'×'
}
for(const button of voices)button.onclick=()=>{
 if(button.dataset.voice===voice)return
 const kind=active?.kind
 voice=button.dataset.voice
 renderSample()
 if(kind)play(kind)
}
function renderSample(){
 stop()
 for(const b of voices)b.ariaPressed=String(voice===b.dataset.voice)
 const [start,end,bars]=tracks[voice][current]
 $('duration').textContent=((end-start)/1000).toFixed(1).replace('.',',')+' mp'
 $('bars').replaceChildren(...bars.map(h=>{
  const bar=document.createElement('i')
  bar.style.height=Math.max(h,7)+'%'
  return bar
 }))
}

function context(){
 stop()
 const e=entries[current]
 ref=e.refs[$('refs').value]
 $('refs').hidden=$('open').hidden=!ref
 $('sentence').hidden=!ref||ref[2]<0
 $('contextTitle').textContent=!ref?'Szójegyzék':ref[2]<0?'Írott példa':'Mondat a leckéből'
 if(!ref){
  $('quote').textContent=e.meaning
  return
 }
 const [lesson,source,,text,start]=ref
 $('open').href='index.html#lesson/'+lesson+(source==='Jegyzet'?'/notes':'')
 const mark=document.createElement('mark')
 mark.textContent=text.slice(start,start+e.term.length)
 $('quote').replaceChildren(text.slice(0,start),mark,text.slice(start+e.term.length))
}
$('refs').onchange=context
const state=e=>reviews.get(e.term)?.state||'new'
function show(){
 stop()
 $('detail').hidden=!results.length
 $('empty').hidden=!!results.length
 if(!results.length)return
 const e=entries[current], index=results.indexOf(current)
 $('group').textContent=e.cat
 $('term').textContent=e.term
 $('pron').textContent=e.pron
 $('position').textContent=(index+1)+' / '+results.length
 $('prev').disabled=index===0
 $('next').disabled=index===results.length-1
 $('error').textContent=''
 $('badge').dataset.state=state(e)
 $('badge').textContent={new:'Ellenőrizetlen',ok:'Rendben',fix:'Javítandó'}[state(e)]
 $('saved').textContent=state(e)==='fix'?'Javasolt kiejtés · '+reviews.get(e.term).suggestion:''
 $('reset').hidden=state(e)==='new'
 form.hidden=true
 $('suggestion').value=reviews.get(e.term)?.suggestion||e.pron
 $('refs').replaceChildren(...e.refs.map(([id,label],i)=>new Option(id+'. '+titles[id-1]+' · '+label,i)))
 if($('lesson').value)$('refs').selectedIndex=e.refs.findIndex(r=>r[0]===Number($('lesson').value))
 renderSample()
 context()
 const list=$('list'),selected=$('row-'+current)
 list.querySelector('[aria-current]')?.removeAttribute('aria-current')
 selected.setAttribute('aria-current','true')
 const r=selected.getBoundingClientRect(), l=list.getBoundingClientRect()
 if(r.top<l.top||r.bottom>l.bottom)list.scrollTop+=r.top-l.top-8
}
function move(delta){
 const i=results[results.indexOf(current)+delta]
 if(i===undefined)return
 current=i
 show()
}
$('next').onclick=()=>move(1)
$('prev').onclick=()=>move(-1)
$('browse').onclick=()=>{
 $('library').scrollIntoView()
 $('query').focus({preventScroll:true})
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const search=entries.map(e=>normalize(e.term+' '+e.pron))
for(const cat of new Set(entries.map(e=>e.cat)))$('category').add(new Option(cat,cat))
titles.forEach((title,i)=>$('lesson').add(new Option((i+1)+'. '+title,i+1)))
function filter(){
 const q=normalize($('query').value.trim()),lesson=Number($('lesson').value)
 const cat=$('category').value,status=$('status').value,source=$('source').value
 const list=document.createDocumentFragment()
 results=[]
 entries.forEach((e,i)=>{
  if(!search[i].includes(q)||cat&&e.cat!==cat||status&&state(e)!==status)return
  const refs=lesson?e.refs.filter(r=>r[0]===lesson):e.refs
  const spoken=refs.some(r=>r[2]>=0)
  if(lesson&&!refs.length||source&&(source==='audio')!==spoken)return
  results.push(i)
  const b=document.createElement('button'),name=document.createElement('span'),pron=document.createElement('small')
  b.id='row-'+i
  b.dataset.state=state(e)
  name.textContent=e.term
  pron.textContent=e.pron
  name.append(pron)
  b.append(name)
  b.insertAdjacentHTML('beforeend',icon(({ok:'check',fix:'pen'})[state(e)]||(spoken?'sound':'book')))
  b.title=spoken?'Felolvasásban is szerepel':'Csak írásban szerepel'
  b.onclick=()=>{
   current=i
   show()
   $('detail').focus({preventScroll:true})
   if(matchMedia('(max-width:800px)').matches)$('detail').scrollIntoView()
  }
  list.append(b)
 })
 $('list').replaceChildren(list)
 $('total').textContent=results.length+' kifejezés'
 $('clear').disabled=!filters.some(el=>el.value)
 $('score').textContent=reviews.size+' / '+entries.length+' ellenőrizve'
 const meter=document.querySelector('progress')
 meter.max=entries.length
 meter.value=reviews.size
 $('export').disabled=!reviews.size
 if(!results.includes(current))current=results[0]
 show()
}
for(const el of filters)el.oninput=filter
$('clear').onclick=()=>{
 for(const el of filters)el.value=''
 current=0
 filter()
}
function rate(status,suggestion,advance=false){
 const {term,pron}=entries[current]
 if(status)reviews.set(term,{pron,state:status,suggestion})
 else reviews.delete(term)
 try{localStorage.setItem(storageKey,JSON.stringify([...reviews]))}catch{noStorage()}
 // Choose the next row before the status filter can remove the reviewed one.
 const index=results.indexOf(current)
 const removed=$('status').value&&$('status').value!==status
 if(advance||removed)current=results[index+1]??(removed?results[index-1]:current)
 filter()
}
$('ok').onclick=()=>rate('ok')
$('reset').onclick=()=>rate()
$('fix').onclick=()=>{
 form.hidden=!form.hidden
 if(!form.hidden)$('suggestion').select()
}
$('suggestion').oninput=()=>$('suggestion').setCustomValidity('')
form.onsubmit=event=>{
 event.preventDefault()
 const input=$('suggestion'),value=input.value.trim()
 if(!value||value===entries[current].pron){
  input.setCustomValidity('Adj meg egy eltérő kiejtést.')
  return input.reportValidity()
 }
 rate('fix',value)
}
$('export').onclick=()=>{
 const items=[...reviews].map(([term,data])=>({term,...data}))
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}))
 link.download='kiejtes-ertekelesek.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('detail').addEventListener('click',event=>{
 // Keep shortcuts available after a mouse click, but preserve native Tab navigation.
 if(event.detail&&document.activeElement.matches('#detail button:not(form button)')){
  $('detail').focus({preventScroll:true})
 }
})
document.addEventListener('keydown',event=>{
 if(!results.length||event.isComposing||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return
 if(event.target.closest('input,select,form'))return
 if(event.key==='ArrowRight')move(1)
 else if(event.key==='ArrowLeft')move(-1)
 else{
  if(event.target.closest('button,a'))return
  const space=event.code==='Space'||event.key===' '
  if(!space&&event.key!=='Enter')return
  event.preventDefault()
  if(event.repeat)return
  if(space)play('sample')
  else if(form.hidden)rate('ok',undefined,true)
  return
 }
 event.preventDefault()
})
filter()
