'use strict'

const skillExamples=[
 'Ask me one question at a time about course ratings. Start with who can rate a course.',
 'Write a spec for one rating per student and course. Include changing a rating from four to five stars.',
 'Split the spec into two testable tickets for adding a rating and updating it.',
 'Implement the first ticket. Run the tests and report the results.',
 'Check that changing a rating updates the original record. Verify the count and the average.'
]
// Az egy cellába rendezett változatok közül csak az aktuális olvasható és kijelölhető.
function notebookStack(panels){
 return '<div class="nbStack">'+panels.map((html,i)=>`<div${i?' inert':''}>${html}</div>`).join('')+'</div>'
}
function showNotebookStep(root,step){
 for(const stack of root.querySelectorAll('.nbStack')){
  for(const [i,panel] of Array.from(stack.children).entries())panel.inert=i!==step
 }
}
// The illustrations are typeset in the browser so that terminal text stays selectable.
function firstNotebook(){
 const terminal=(title,body)=>`<figure class="macScene" lang="en">
  <div class="macShell"><div class="macBar"><i aria-hidden="true"></i>${title}</div>
  <div class="macBody">${body}</div></div></figure>`
 const prompt='<span class="nbPrompt">❯</span> '
 const skills=['grill-me','to-spec','to-tickets','implement','code-review']
 const steps=[
  ['Kifaggatás','Ki értékelhet egy kurzust? Módosíthatja később a szavazatát?'],
  ['Specifikáció','Rögzíted, hogy egy diák kurzusonként egy értékelést adhat, egytől öt csillagig.'],
  ['Feladatbontás','Külön feladatot írsz az első értékelésre és a módosítására.'],
  ['Megvalósítás','Az ügynök elkészíti az első változatot, majd lefuttatja a teszteket.'],
  ['Átnézés','Négy csillagról ötre váltasz. Ellenőrzöd, hogy továbbra is egy szavazatod van.']
 ]
 const parts=[
  ['modszer','Mit tanulsz meg?',`
   <p>Egy ötletből öt lépésben jutsz el az ellenőrzött funkcióig. Nézzük meg, hogyan működik ez a Cadence csillagos értékelésénél.</p>
   <figure class="nbProcess"><ol>${steps.map(([name,detail],i)=>`<li><div><b>${name}</b><code>/${skills[i]}</code></div>${detail}</li>`).join('')}</ol></figure>`],
  ['kontextus','A munka felosztása',`
   <p>Az ügynök egyszerre csak véges mennyiségű szöveggel dolgozhat. Ebbe a <strong>kontextusablakba</strong> kerül a beszélgetés, a beolvasott kód és a tesztek kimenete is.</p>
   <p>Ha az értékelés mentése már működik, a következő lépéshez elég lehet a mentés szabályait és a teszteredményeket átadni. A kurzusban megtanulod, mikor érdemes folytatni, tömöríteni vagy új munkamenetet indítani.</p>`],
  ['cadence','A Cadence projekt',`
   <p>A Cadence egy TypeScript és Node.js alapú oktatási alkalmazás. A diákok kurzust vásárolhatnak, leckéket nézhetnek meg és kvízeket tölthetnek ki.</p>
   <p>Adj négy csillagot a TypeScript-kurzusnak, majd módosítsd ötre. Figyeld meg, hogyan változik az átlag és az értékelések száma.</p>
   <figure class="macScene nbSite" aria-label="A Cadence értékelésének kipróbálása">
    <div class="macShell"><div class="macBar"><i aria-hidden="true"></i><span>cadence.local</span></div>
     <div class="nbWeb"><div class="nbWebMenu"><b>Cadence</b>Kurzusok　 Belépés</div>
      <div class="nbWebHero"><strong>TypeScript<br>alapok</strong><span>Két korábbi értékelés · 4 és 5</span></div>
      <div class="nbVote">
       <div role="group" aria-label="A te értékelésed">${[1,2,3,4,5].map(n=>`<button data-rating="${n}" aria-pressed="false" aria-label="${n} csillag">☆</button>`).join('')}</div>
       <output aria-live="polite"></output>
       <button class="nbReset" disabled>Alaphelyzet</button>
      </div>
     </div>
    </div>
   </figure>
   <p>A böngészős gyakorlatokban mintaadatokkal próbálod ki a csillagos értékelést, a hozzászólásokat és az oktatói statisztikákat.</p>`],
  ['ugynok','Melyik ügynököt használd?',`
   <p>A bemutatókban a Claude Code-ot látod. A terminál egy ablak, ahol szöveges utasításokkal irányíthatod a számítógépet.</p>
   <p class="nbHelp">Kattints egy névre, és nézd meg, hogyan változik az indítóparancs az ablak utolsó sorában. Ez csak egy minta, semmit sem kell begépelned.</p>
   <figure class="nbAgents">
    <div class="nbChooser" role="group" aria-label="Ügynök kiválasztása a terminálpéldához">${[['Claude Code','claude'],['Codex','codex'],['OpenCode','opencode'],['GitHub Copilot','copilot'],['Gemini CLI','gemini']].map(([label,cmd],i)=>`<button data-cli="${cmd}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
    <div class="macShell" lang="en"><div class="macBar"><i aria-hidden="true"></i>cadence — zsh</div>
     <div class="macBody">${prompt}cd ~/repos/cadence<br>${prompt}<span id="nbCli" aria-live="polite">claude</span><i class="nbCursor"></i></div>
    </div>
   </figure>
   <h3>Az első kérés a Claude Code-ban</h3>
   <p>Először derítsd ki, hogyan működik a meglévő kód. Az alábbi példában azt kérjük az ügynöktől, hogy keresse meg, hol ellenőrzi a rendszer a lecke elérését.</p>
   ${terminal('cadence — Claude Code',`<div class="nbClaude"><b>✳ Claude Code</b><span>~/repos/cadence</span></div>
    <div class="nbQuery">${prompt}Where does Cadence check lesson access? Show me the relevant code without editing any files.<i class="nbCursor"></i></div>
    <div class="nbMode">plan mode on</div>`)}
   <p>Ha most ismerkedsz a Claude Code-dal, a harmadik fejezetben külön végigmegyünk a használatán.</p>`],
  ['alapok','Mit kell tudnod előre?',`
   <p><strong>Kódolvasás.</strong> Elég, ha egy rövid függvényről el tudod mondani, milyen adatot kap, és mit ad vissza.</p>
   <p><strong>Terminálhasználat.</strong> Jó, ha tudod, hogy a <code>cd</code> parancs könyvtárat vált, az <code>ls</code> pedig kilistázza a tartalmát. A helyi kurzushoz semmit sem kell telepítened.</p>`],
  ['eredmeny','Hova jutsz el?',`
   <p>A kurzus végére önállóan is fel tudsz bontani egy funkciót kisebb feladatokra. Minden lépésnél meg tudod mondani, mire van szüksége az ügynöknek, és milyen próbával ellenőrzöd az eredményt.</p>
   <p>Ha egy diák négy csillagról ötre vált, miből derül ki, hogy a régi értékelése módosult?</p>
   <details><summary>Válasz ellenőrzése</summary><p>A példában az átlag 4,33-ról 4,67-re nő, az értékelések száma három marad. A diákhoz és a kurzushoz továbbra is egyetlen értékelés tartozik, az értéke pedig öt.</p></details>`]
 ]
 const example=`
    ${terminal('cadence — zsh',`<pre>${prompt}<b>tree</b> -d skills
<span>skills</span>
${skills.map((skill,i)=>`<em>${i===skills.length-1?'└──':'├──'}</em> <button data-skill="${i}" aria-pressed="${i===0}">${skill}</button>`).join('\n')}

${skills.length} directories
${prompt}<i class="nbCursor"></i></pre>
    <div class="nbExample" aria-live="polite">${notebookStack(skills.map((name,i)=>`<b>/${name}</b> ${skillExamples[i]}`))}</div>`)}
    <div class="nbTip">Válassz egy mappát a mintakéréshez.<button class="link" data-copy>Másolás</button></div>
    <p>A <strong>skill</strong> egy újrahasználható munkamódszer. A hozzá tartozó <code>SKILL.md</code> fájl írja le az ügynöknek, hogyan végezze el a feladatot. A fenti öt mappa a fejlesztés öt lépését követi.</p>
`
 return notebookLayout('Merre tartunk?', 'Hogyan lesz egy ötletből működő funkció? A Cadence kurzusplatform példáján kipróbálod, hogyan dolgozhatsz együtt egy kódoló ügynökkel. Ez egy AI-segítő, amely kérésedre elolvassa, módosítja és ellenőrzi a program kódját.',parts,example)
}

function notebookLayout(title,intro,parts,example=''){
 return `<div id="notebook">
  <div class="nbLayout">
   <div class="nbIntro">
    <h1 tabindex="-1" id="nbStart">${title}</h1>
    <p>${intro}</p>
   </div>
   <div class="nbToc" role="navigation" aria-label="Ezen az oldalon">
    <b>Ezen az oldalon</b>
    ${parts.map(([key,name],i)=>`<button data-jump="${key}"><span>${pad(i+1)}</span>${name}</button>`).join('')}
    <button data-jump="nbStart">↑　A lap tetejére</button>
   </div>
   <div class="nbText">
    ${example}
    ${parts.map(([key,name,body])=>`<section><h2 tabindex="-1" id="${key}">${name}</h2>${body}</section>`).join('')}
    <button class="link nbTop" data-jump="nbStart">↑　Vissza a tartalomjegyzékhez</button>
   </div>
  </div>
 </div>`
}
function connectNotebook(root,f){
 function rate(value){
  const ratings=[4,5]
  if(value)ratings.push(value)
  const average=(ratings.reduce((sum,n)=>sum+n,0)/ratings.length).toLocaleString('hu-HU',{minimumFractionDigits:2,maximumFractionDigits:2})
  for(const star of root.querySelectorAll('[data-rating]')){
   star.setAttribute('aria-pressed',String(+star.dataset.rating===value))
   star.textContent=+star.dataset.rating<=value?'★':'☆'
  }
  root.querySelector('.nbVote output').textContent='Átlag '+average+' / 5 · '+ratings.length+' értékelés'
  root.querySelector('.nbReset').disabled=!value
 }
 if(f.id===1)rate(0)
 else connectGuide(root,f)
 const entries=[...root.querySelectorAll('.nbText h2')].map(heading=>({
  heading,button:root.querySelector('[data-jump="'+heading.id+'"]')
 }))
 let current
 function markSection(){
  if(!root.getClientRects().length)return
  const threshold=(document.querySelector('.lessonTools')?.offsetHeight||0)+64
  const active=entries.findLast(({heading})=>heading.getBoundingClientRect().top<=threshold)
  if(current===active)return
  current?.button.removeAttribute('aria-current')
  active?.button.setAttribute('aria-current','location')
  current=active
 }
 window.addEventListener('scroll',markSection,{passive:true})
 window.addEventListener('resize',markSection)
 window.addEventListener('hashchange',()=>{
  window.removeEventListener('scroll',markSection)
  window.removeEventListener('resize',markSection)
 },{once:true})
 markSection()
 root.onclick=async e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {jump,cli,skill,rating}=button.dataset
  if(rating)rate(+rating)
  if(button.matches('.nbReset')){
   rate(0)
   root.querySelector('[data-rating]').focus({preventScroll:true})
  }
  if(skill!==undefined){
   root.querySelectorAll('[data-skill]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
   showNotebookStep(root.querySelector('.nbExample'),+skill)
  }
  if(button.hasAttribute('data-copy')){
   const example=root.querySelector('.nbExample .nbStack > :not([inert])')||root.querySelector('.nbExample')
   try{
    await navigator.clipboard.writeText(example.textContent)
    notify('A mintakérés a vágólapra került.')
   }catch{
    window.getSelection().selectAllChildren(example)
    notify('A mintakérést kijelöltem. Másold ki a böngészőből.')
   }
  }
  if(jump){
   const heading=document.getElementById(jump)
   heading.focus({preventScroll:true})
   if(jump==='nbStart')window.scrollTo(0,0)
   else heading.scrollIntoView({block:'start'})
   markSection()
   if(jump!=='nbStart'&&current?.heading!==heading){
    current?.button.removeAttribute('aria-current')
    current=entries.find(entry=>entry.heading===heading)
    current.button.setAttribute('aria-current','location')
   }
  }
  if(cli){
   root.querySelectorAll('[data-cli]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
   root.querySelector('#nbCli').textContent=cli
  }
 }
}
