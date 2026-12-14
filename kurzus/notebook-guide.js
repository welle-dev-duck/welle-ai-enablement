'use strict'

// A példák végig helyi mintaadatokkal működnek. A tananyag pontozását nem érintik.
const guideWindows={term:'Terminal',diff:'Változások',chat:'Beszélgetés',path:'Folyamat',files:'Munkafüzet',bars:'Összehasonlítás'}
function guidePicture(note,i){
 const [,screen]=note.states[i]
 const lines=screen.split('~').map(esc)
 let picture
 switch(note.type){
  case 'term':
   picture='<pre><span class="nbPrompt">❯ </span><b>'+lines[0]+'</b>\n'+lines.slice(1).join('\n')+'\n<span class="nbPrompt">❯ </span><i class="nbCursor"></i></pre>'
   break
  case 'files':
   picture='<div class="nbPaper"><b>'+lines[0]+'</b>'+lines.slice(1).map(l=>'<div>'+l+'</div>').join('')+'</div>'
   break
  case 'diff':
   picture='<pre>'+lines.map(l=>'<span class="'+(l.startsWith('+')?'nbPlus':l.startsWith('-')?'nbMinus':'nbSame')+'">'+l+'</span>').join('')+'</pre>'
   break
  case 'path':
   picture='<div class="nbRoute">'+lines[0].split(' › ').map(s=>'<strong>'+s+'</strong>').join('<span aria-hidden="true">→</span>')+'</div>'
   break
  case 'chat':
   picture='<div class="nbBubbles">'+lines.map(l=>'<span>'+l+'</span>').join('')+'</div>'
   break
  case 'bars':
   picture='<strong>'+lines[0]+'</strong>'
   break
 }
 return picture
}
function guideFigure(note){
 const bars=note.type==='bars'
 const screens=notebookStack(note.states.map((_,i)=>guidePicture(note,i)))
 const explanations=notebookStack(note.states.map(([label,,why])=>`<b>${esc(label)}</b> ${esc(why)}`))
 const chart=bars?`<div class="nbChart">${screens}${note.states.map(([name,,,v],i)=>
  `<button data-phase="${i}" aria-pressed="${!i}">${esc(name)}<span><i style="width:${Number(v)}%"></i></span></button>`).join('')}</div>`:''
 return `<figure class="macScene nbWalk nb-${note.type}">
  <div class="macShell">
   <div class="macBar"><i aria-hidden="true"></i>${guideWindows[note.type]}</div>
   <div class="macBody">
    ${bars?'':`<div class="nbSteps" role="group" aria-label="A példa részei">${note.states.map(([label],i)=>`<button data-phase="${i}" aria-pressed="${!i}">${esc(label)}</button>`).join('')}</div>`}
    <div class="nbDisplay">
     <div class="nbScreen">${chart||screens}</div>
     <div class="nbWhy">${explanations}</div>
    </div>
   </div>
  </div>
  <figcaption class="nbPager"><button data-move="-1" disabled>Előző</button><span>1 / ${note.states.length}</span><button data-move="1">Következő</button></figcaption>
 </figure>`
}
function guideGlossary(f,note){
 const seen=new Set()
 const words=[f.title,note.intro,note.meaning,...note.states.flat(),...f.blocks.filter(x=>['h','p'].includes(x[0])).flatMap(x=>x[1])]
 for(const {term} of glossaryMatches(words.join(' '),seen)){
  if(seen.size>=10)break
 }
 const list=[...seen].filter(t=>t[0].toLowerCase()!==note.term.toLowerCase()).slice(0,8)
 return list.length?`<details class="nbWords"><summary>Szómagyarázatok a leckéhez</summary>
  <dl>${list.map(([name,hu,example])=>`<dt>${esc(name)} · ${esc(hu)}</dt><dd>${esc(example)}</dd>`).join('')}</dl></details>`:''
}
function lessonNotebook(f){
 const n=notebookLessons[f.id],lab=guideLabs[f.id]
 const [question,yes,no]=n.check
 const choices=f.id%3===0||f.id%5===0?[yes,no]:[no,yes]
 const parts=[
  ['fogalom',esc(n.term),`<p>${esc(n.meaning)}</p>${guideGlossary(f,n)}`],
  ['pelda',esc(n.title),`<p class="nbHelp">${n.type==='bars'?'Válassz egy sávot, és olvasd el alatta, mit jelent.':'Kattints a feliratokra, vagy haladj a Következő gombbal.'} A példa csak itt változik, a gépeden nem indít parancsot.</p>${guideFigure(n)}`],
  ...(lab?[['proba',lab.title,`<div class="nbLab">${lab.html}</div>`]]:[]),
  ['keres','Így kérhetsz segítséget',`<div class="nbRequest"><div class="nbExample">${esc(n.ask)}</div><button class="link" data-copy>Másolás</button></div>`],
  ['ellenorzes','Ellenőrizd magad',`<p>${esc(question)}</p><div class="nbAnswers" role="group" aria-label="Gyakorló válaszok">${choices.map((a,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(a)}</button>`).join('')}</div>
    <div class="nbFeedback" role="status"></div>`],
  ['tovabb','A lecke részletei',`<p>${esc(f.blocks.at(-1)[1].join(' '))}</p>
   <div class="nbShortcuts"><button class="link" data-go="text">Teljes lecke és felolvasás</button>
   <button class="link" data-go="practice" hidden>Gyakorlat megnyitása</button>
   ${f.solution.length?'<button class="link" data-go="solution">Megoldás lépésről lépésre</button>':''}</div>
   <details class="nbWords"><summary>Ugrás a tananyag egy részéhez</summary>
    ${f.blocks.filter(x=>x[0]==='h').map(([,h],i)=>`<button data-part="${i}">${esc(h)}</button>`).join('')}</details>`]
 ]
 return notebookLayout(esc(f.title),esc(n.intro),parts)
}
function connectGuide(root,f){
 const n=notebookLessons[f.id]
 const find=q=>root.querySelector(q)
 let phase=0
 const display=find('.nbDisplay')
 const feedback=find('.nbFeedback')
 const responses=['Ezt a kérdést újra megpróbálhatod. A fejezetzáró pontszámát nem befolyásolja.',
  'Így van. '+n.check[3],'Nézd meg újra a példát. '+n.check[3]]
 const respond=labText(feedback,responses)
 respond(responses[0])
 const status=document.createElement('span')
 status.className='nbSpeak'
 status.setAttribute('role','status')
 display.after(status)
 function show(next){
  phase=Math.max(0,Math.min(n.states.length-1,next))
  showNotebookStep(display,phase)
  for(const button of root.querySelectorAll('[data-phase]'))button.setAttribute('aria-pressed',String(+button.dataset.phase===phase))
  find('.nbPager span').textContent=(phase+1)+' / '+n.states.length
  find('[data-move="-1"]').disabled=!phase
  find('[data-move="1"]').disabled=phase===n.states.length-1
  status.textContent=n.states[phase].slice(0,3).join(' ').replaceAll('~',' ')
 }
 if(document.querySelector('#practiceStart figure,#practiceStart .branch,#demo:not(:empty),#seq,#lab,#solution'))find('[data-go="practice"]').hidden=false
 root.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {phase:step,move,go,part,pick}=button.dataset
  if(step!==undefined)show(+step)
  if(move)show(phase+Number(move))
  if(pick!==undefined){
   const correct=button.textContent===n.check[1]
   for(const option of root.querySelectorAll('[data-pick]'))option.setAttribute('aria-pressed',String(option===button))
   feedback.classList.toggle('nbRight',correct)
   feedback.classList.toggle('nbRetry',!correct)
   respond(responses[correct?1:2])
  }
  if(go==='practice')document.querySelector('#toPractice').click()
  if(go==='solution'||go==='text'||part!==undefined){
   document.querySelector('#studyView').click()
   const target=go==='solution'?document.querySelector('#solution'):go==='text'?document.querySelector('#transcript'):document.querySelectorAll('#transcript > h2')[+part]
   if(go==='solution')target.open=true
   target.tabIndex=-1
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'start'})
   const dock=document.querySelector('.dock')
   window.scrollBy(0,-dock.offsetHeight-16)
  }
 })
 if(guideLabs[f.id])guideLabs[f.id].setup(find('.nbLab'))
}

function notebookIndex(){
 const normal=s=>s.toLocaleLowerCase('hu').normalize('NFD').replace(/\p{M}/gu,'')
 const template=document.createElement('template')
 const options=course.map(f=>{
  const n=notebookLessons[f.id]
  const title=n?.title||'Az öt lépés és a Cadence'
  template.innerHTML=n?guideLabs[f.id]?.html||'':firstNotebook()
  const search=normal([f.title,title,n?.term,n?.intro,n?.meaning,n?.ask,...(n?.check||[]),
   guideLabs[f.id]?.title,template.content.textContent,...(n?.states.flat()||[]),...f.blocks.at(-1)[1]].join(' '))
  return {id:f.id,title,search}
 })
 main.innerHTML=`<section class="nbIndex">
  <h1>Képes jegyzetek</h1>
  <p>Válassz leckét, és kattints az ábrákon a kiemelt lehetőségekre. A példákat itt helyben próbálhatod ki. Nem kell hozzájuk külön program vagy előfizetés.</p>
  <div class="actions"><a class="primary" href="#lesson/1/notes">Kezdés az első leckével</a>
  ${state.last>1?`<a class="link" href="#lesson/${state.last}/notes">Folytatás · ${state.last}. lecke</a>`:''}</div>
  <label for="nbFind">Keresés a jegyzetekben</label>
  <input id="nbFind" type="search" placeholder="Például csillag, böngésző, adatbázis">
  <div role="status" id="nbCount"></div><div id="nbChapters"></div></section>`
 const field=$('#nbFind')
 field.oninput=()=>{
  const q=normal(field.value.trim())
  const hits=options.filter(o=>o.search.includes(q))
  $('#nbCount').textContent=hits.length?hits.length+' jegyzet':'Nincs találat. Próbálj rövidebb szót, vagy töröld a keresést.'
  $('#nbChapters').innerHTML=modules.map((name,i)=>{
   const list=hits.filter(o=>mod(o.id)===i)
   if(!list.length)return ''
   return `<details ${q||mod(state.last||1)===i?'open':''}><summary>${i+1}. ${name}<small>${list.length} lecke</small></summary>
    ${list.map(o=>`<a href="#lesson/${o.id}/notes"><span>${pad(o.id)}</span><div><b>${nameOf(o.id)}</b><div>${esc(o.title)}</div></div></a>`).join('')}</details>`
  }).join('')
 }
 field.oninput()
}
