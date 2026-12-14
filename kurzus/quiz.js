'use strict'

// A kulcs a régi leckekvíz azonosítója marad, így a korábbi válaszok is érvényesek.
const qkey=(id,j)=>j?'q'+id+'-'+j:String(id)
function makeQuizzes(lessons,prompts,project,starts){
 const lists=starts.slice(1).map((end,m)=>lessons.slice(starts[m]-1,end-1).flatMap(f=>{
  const checks=f.questions.length?f.questions.map(q=>[...q,f.blocks.at(-1)[1].join(' ')]):[prompts[f.id]]
  return checks.map((q,j)=>({id:f.id,key:qkey(f.id,j),q}))
 }))
 lists.at(-1).push(...project.map((q,j)=>({id:lessons.length,key:'p'+j,q})))
 return lists
}
function quizProgress(m){
 const list=quizzes[m]
 const answered=list.filter(x=>state.tried[x.key]!==undefined).length
 const correct=list.filter(x=>state.tried[x.key]===0).length
 return {answered,correct,size:list.length}
}
function quizLink(m,label='Fejezetzáró kvíz'){
 const {answered,correct,size}=quizProgress(m)
 const status=answered===size?correct+' / '+size+' helyes':answered?answered+' / '+size:size+' kérdés'
 return `<a class="quizLink" href="#quiz/${m+1}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/></svg><strong>${label}</strong><small>${status}</small></a>`
}
function chapterQuiz(m){
 const list=quizzes[m],last=begin[m+1]-1
 const forward=m===modules.length-1?anchor('results','Eredményeim'):anchor('lesson/'+(last+1),'Következő fejezet')
 state.lastQuiz=m+1
 state.quizAt??={}
 main.innerHTML=`<section class="sheet chapterQuiz">
 <a href="#chapters" class="link">← Összes fejezet</a>
 <div class="eyebrow">${pad(m+1)}. fejezet · ${modules[m]}</div>
 <h1>Fejezetzáró kvíz</h1>
 <div id="quizBody"></div>
 <div class="quizExit row">${anchor('lesson/'+last,'Vissza a fejezethez','link')}${forward}</div></section>`
 const body=$('#quizBody')
 let current
 const unanswered=()=>list.findIndex(x=>state.tried[x.key]===undefined)
 const nextWrong=after=>list.findIndex((x,i)=>i>after&&state.tried[x.key]!==0)
 function render(index,focus=true){
  const {answered,correct,size}=quizProgress(m)
  current=index
  state.quizAt[m]=index
  save()
  if(index===size){
   const errors=list.filter(x=>state.tried[x.key]!==0)
   body.innerHTML=`<div class="paper quizScore">
   <div class="eyebrow">Eredmény</div><h3 tabindex="-1">${correct} / ${size} helyes válasz</h3>
   ${meter(correct,size)}
   ${errors.length?'<p>A hibás válaszokat újra megpróbálhatod.</p>'+btn('retry','Javítás · '+errors.length+' kérdés','primary'):'<p>Mindegyik kérdésre helyesen válaszoltál.</p>'}
   </div><details><summary><b>Válaszok áttekintése</b></summary>
   ${list.map(({key,id,q},i)=>`<div class="review">
    <b>${i+1}. ${esc(q[0])}</b>
    <p>${state.tried[key]===0?'✓ Helyes':'Válaszod'} · ${esc(q[state.tried[key]+1])}</p>
    ${state.tried[key]===0?'':btn('jump:'+i,'Újrapróbálom','link')}
    ${anchor('lesson/'+id,id+'. lecke','link')}</div>`).join('')}</details>`
  }else{
   const {key,id,q}=list[index]
   const review=answered===size
   const nextLabel=review?(nextWrong(index)<0?'Eredmény':'Következő javítandó →'):'Következő kérdés →'
   body.innerHTML=`<div class="row"><strong>${index+1}. kérdés / ${size}</strong><span class="muted">${answered} megválaszolva</span></div>
   ${meter(answered,size)}
   <div class="eyebrow">${id}. lecke · ${key.startsWith('p')?'Záróprojekt · Privát könyvjelzők':nameOf(id)}${required.includes(id)?' · Kijelölt feladat':''}</div>
   <div id="question-${key}">${question(key,q)}</div>
   <div class="row quizActions">${review?btn('summary','Összesítés','link'):'<button class="link" data-action="prev" '+(index?'':'disabled')+'>← Előző kérdés</button>'}
   <button class="primary" data-action="next" ${state.tried[key]===undefined?'disabled':''}>${nextLabel}</button></div>`
   const heading=body.querySelector('h3')
   heading.tabIndex=-1
   if(state.tried[key]===0)body.querySelectorAll('.answer').forEach(button=>button.disabled=true)
   if(state.tried[key]!==undefined)body.querySelector('.feedback').insertAdjacentHTML('beforeend',' '+anchor('lesson/'+id,'Lecke megnyitása','link'))
  }
  if(focus){
   body.querySelector('h3').focus({preventScroll:true})
   window.scrollTo(0,0)
  }
 }
 body.onclick=e=>{
  const button=e.target.closest('button[data-action]')
  if(!button)return
  const [action,k,x]=button.dataset.action.split(':')
  if(action==='choose'){
   if(list[current].key!==k)return
   state.tried[k]=+x
   if(+x===0)state.correct[k]=true
   render(current,false)
   const dest=+x===0?'[data-action="next"]':'.answer.wrong'
   body.querySelector(dest).focus({preventScroll:true})
  }else if(action==='prev')render(current-1)
  else if(action==='jump')render(+k)
  else if(action==='summary')render(list.length)
  else if(action==='retry')render(nextWrong(-1))
  else if(action==='next'){
   const first=unanswered()
   if(first<0){
    const retry=nextWrong(current)
    render(retry<0?list.length:retry)
   }else render(current+1<list.length?current+1:first)
  }
 }
 const first=unanswered(),saved=state.quizAt[m]
 render(Number.isInteger(saved)&&saved>=0&&saved<list.length?saved:first<0?list.length:first,false)
}
