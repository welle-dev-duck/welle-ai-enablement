const assert=require('node:assert/strict')
const test=require('node:test')
const {readFileSync,statSync}=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=name=>readFileSync(path.join(__dirname,name),'utf8')
test('Az első képes jegyzet hat címe és tartalomjegyzéke egyezik',()=>{
 const notebook=vm.runInNewContext(read('notebook.js')+';firstNotebook()', {pad:n=>String(n).padStart(2,'0')})
 const toc=Array.from(notebook.matchAll(/data-jump="([^"]+)"><span>\d+<\/span>([^<]+)/g),m=>m.slice(1))
 const headings=Array.from(notebook.matchAll(/<h2 tabindex="-1" id="([^"]+)">([^<]+)/g),m=>m.slice(1))
 assert.equal(new Set(toc.map(([id])=>id)).size,6)
 assert.deepEqual(toc,headings)
 assert.equal(notebook.match(/<figure /g).length,5)
 assert.ok(statSync(path.join(__dirname,'notebook-wallpaper.webp')).size)
})
const source=['const course=[]',...[1,2,3,4,5,6].map(i=>read('lessons/'+i+'.js')),read('narration-times.js'),read('labs.js'),read('tests.js'),read('demos.js')].join('\n')
const {course,prompts,labs,runLab,project,assessments,caseQuestions,sequences}=vm.runInNewContext(source+'\n;({course,prompts,labs,runLab,project,assessments,caseQuestions,sequences})',{structuredClone})
const guides=vm.runInNewContext(['glossary.js','notebook-lessons.js','notebook-labs.js','notebook-guide.js','notebook.js']
 .map(read).join('\n')+'\n;({notebookLessons,guideLabs,lessonNotebook,guidePicture})',{
 pad:n=>String(n).padStart(2,'0'),esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
})
test('A további 60 jegyzet címei, ugrópontjai, önellenőrzése és megoldásai',()=>{
 assert.equal(Object.keys(guides.notebookLessons).length,60)
 for(const f of course.slice(1)){
  const n=guides.notebookLessons[f.id],html=guides.lessonNotebook(f)
  const toc=Array.from(html.matchAll(/data-jump="([^"]+)"><span>\d+<\/span>([^<]+)/g),m=>m.slice(1))
  const headings=Array.from(html.matchAll(/<h2 tabindex="-1" id="([^"]+)">([^<]+)/g),m=>m.slice(1))
  assert.deepEqual(toc,headings,f.title)
  assert.equal(new Set(toc.map(([id])=>id)).size,guides.guideLabs[f.id]?6:5,f.title)
  assert.equal(html.includes('data-go="solution"'),!!f.solution.length,f.title)
  const display=html.split('<div class="nbDisplay">')[1].split('</figure>')[0]
  assert.equal(display.match(/class="nbStack"/g).length,2,f.title)
  assert.equal(display.match(/<div inert>/g).length,2*(n.states.length-1),f.title)
  assert.equal(html.match(/data-phase="/g).length,n.states.length,f.title)
  assert.equal(html.match(/data-part="/g)?.length||0,f.blocks.filter(b=>b[0]==='h').length)
  assert.doesNotMatch(html,/undefined|NaN|Képprompt/)
  assert.ok([n.intro,n.term,n.meaning,n.ask,...n.check].every(s=>s.trim()))
  assert.equal(n.check.length,4)
  assert.notEqual(n.check[1],n.check[2])
 }
})
test('Minden példa végiglapozható, a kiegészítő próba létező leckéhez tartozik',()=>{
 for(const n of Object.values(guides.notebookLessons)){
  assert.ok(n.states.length>=3,n.title)
  for(const [i,[label,screen,why,value]] of n.states.entries()){
   assert.ok(label&&screen&&why,n.title)
   if(n.type==='bars')assert.ok(+value>=0&&+value<=100)
   assert.doesNotMatch(guides.guidePicture(n,i),/undefined|NaN/,n.title)
  }
 }
 for(const [id,lab] of Object.entries(guides.guideLabs)){
  assert.ok(guides.notebookLessons[id]&&lab.title&&lab.html)
  assert.equal(typeof lab.setup,'function')
 }
})
test('61 lecke, 12 külön megoldás, 87 forráskérdés és 27 kiegészítő kérdés',()=>{
 assert.equal(course.length,61)
 assert.equal(course.filter(x=>x.solution.length).map(x=>x.id).join(','),'29,31,32,33,35,41,43,47,51,52,53,58')
 assert.equal(course.flatMap(x=>x.questions).length,87)
 assert.equal(Object.keys(prompts).length,27)
 for(const [i,f] of course.entries()){
  assert.equal(f.id,i+1)
  assert.ok(f.questions.length||prompts[f.id])
  assert.equal(f.blocks[0][0],'title')
  assert.equal(f.blocks[1][0],'goal')
  assert.equal(f.blocks.at(-1)[0],'recap')
  for(const q of f.questions)assert.ok(q.length>=3&&q.every(x=>x.trim()))
 }
 assert.doesNotMatch(source+read('app.js')+read('notebook.js')+read('notebook-lessons.js')+read('glossary.js'),/ügynök|ágens|Welle Orders|Képprompt|rendeléskezel/iu)
})
test('Hat fejezetzáró kvíz, minden régi kérdés az eredeti mentési kulcsával',()=>{
 const starts=[1,10,21,28,40,49,62]
 const make=vm.runInNewContext(read('quiz.js')+';makeQuizzes')
 const quizzes=make(course,prompts,project,starts)
 assert.equal(quizzes.map(q=>q.length).join(','),'9,29,15,21,20,23')
 const seen=new Set()
 for(const [m,list] of quizzes.entries()){
  for(const {id,key,q} of list){
   assert.ok(id>=starts[m]&&id<starts[m+1])
   assert.ok(!seen.has(key))
   seen.add(key)
   assert.ok(q.length>=4&&q.every(s=>s.trim()))
   const lesson=course[id-1]
   if(key.startsWith('p'))assert.equal(q,project[+key.slice(1)])
   else if(!lesson.questions.length)assert.equal(q,prompts[id])
   else {
    const j=lesson.questions.findIndex(question=>question[0]===q[0])
    assert.equal(key,j?'q'+id+'-'+j:String(id))
    assert.equal(q[1],lesson.questions[j][1])
   }
  }
 }
 assert.equal(seen.size,117)
 assert.equal(quizzes.at(-1).slice(-3).map(x=>x.key).join(','),'p0,p1,p2')
})
test('Cadence-példák a kurzus megfelelő pontjain',()=>{
 for(const [id,term] of [[5,'horse platform'],[6,'notes'],[18,'23 alma'],[33,'MAX_RATING'],[35,'lesson-comments'],[41,'salesCopy'],[43,'amountPaid'],[47,'typecheck'],[51,'amount_paid'],[52,'ticket'],[53,'analytics'],[58,'#9'],[61,'Könyvjelzők']])assert.ok(JSON.stringify(course[id-1]).includes(term),term)
 assert.equal(course[60].blocks.find(b=>b[0]==='table')[1].length,11)
})
test('35. lecke – a két skill magyarázata felolvasható, a dokumentumok mintái láthatók',()=>{
 const blocks=course[34].blocks
 const spoken=blocks.filter(b=>b[2]).flatMap(b=>b[1]).join(' ')
 const examples=blocks.filter(b=>b[0]==='code').map(b=>b[1]).join('\n')
 for(const name of ['/grill-me','/grill-with-docs','ADR'])assert.ok(spoken.includes(name),name)
 for(const name of ['GLOSSARY.md','docs/adr/'])assert.ok(examples.includes(name),name)
})
test('A lecke és a megoldás külön, ismétlés nélküli szójegyzéket kap',()=>{
 const {lessonTerms,glossaryMatches}=vm.runInNewContext(read('glossary.js')+';({lessonTerms,glossaryMatches})')
 const terms=blocks=>{
  const seen=new Set()
  for(const [kind,body] of blocks)if(kind!=='code'){
   for(const text of [body].flat(3))Array.from(glossaryMatches(text,seen))
  }
  return [...seen].map(t=>t[0])
 }
 for(const [name,hu,example] of lessonTerms)assert.ok(name&&hu&&example,name)
 for(const f of course){
  assert.ok(terms(f.blocks).length,f.title)
  if(f.solution.length)assert.ok(terms(f.solution).length,f.title)
 }
 assert.ok(terms(course[0].blocks).includes('agent'))
 assert.equal(terms(course[16].blocks).filter(x=>x==='Knowledge cutoff').length,1)
 assert.ok(terms(course[32].solution).includes('smoke test'))
 assert.ok(terms(course[50].solution).includes('test seam'))
 assert.ok(terms(course[34].blocks).includes('/grill-with-docs'))
 const text='ideje specifikáció https://example.com GitHub issue tracker, TDD, /tdd, worktree-kben'
 assert.deepEqual(terms([['p',text],['code','Git']]),['issue tracker','TDD','worktree'])
})
test('A felolvasósáv első két hangja Eszter és Gábor, mindegyik hang pontosan egyszer választható',()=>{
 const html=vm.runInNewContext(read('narration.js')+";speakerOptions()",{state:{voice:'m5'}})
 const ids=Array.from(html.matchAll(/<option value="([^"]+)"/g),match=>match[1])
 assert.deepEqual(ids.slice(0,2),['fb','mb'])
 assert.equal(new Set(ids).size,14)
 assert.match(html,/value="m5" selected/)
 assert.equal(html.match(/ selected/g).length,1)
})
test('Mind a 14 hang minden felolvasott mondatához tartozik időpont',()=>{
 const voices=vm.runInNewContext(read('narration.js')+';Object.keys(narrators)')
 assert.equal(voices.length,14)
 const choices=vm.runInNewContext(read('narration.js')+';narratorGroups.flatMap(g=>g.ids)')
 assert.deepEqual([...choices].sort(),[...voices].sort())
 for(const v of voices){
  assert.ok(statSync(path.join(__dirname,'audio',v,'0.mp3')).size>1000)
  let sum=0
  for(const f of course){
   const lines=f.blocks.filter(b=>b[2]).flatMap(b=>b[1])
   const times=f[v]
   assert.equal(times.length,lines.length+1)
   assert.equal(times[0],0)
   assert.ok(times.slice(1).every((n,i)=>n>times[i]))
   const bytes=statSync(path.join(__dirname,'audio',v,f.id+'.mp3')).size
   assert.ok(Math.abs(bytes/8-times.at(-1))<300,v+' '+f.id)
   sum+=times.at(-1)
  }
  console.log(v,Math.round(sum/60000),'perc')
 }
})
test('Feladatonként pontosan egy kódváltozat teljesíti az összes feltételt',()=>{
 for(const [id,[,,fns]] of Object.entries(labs)){
  assert.equal(fns.filter((_,i)=>runLab(id,i).every(r=>r[3])).length,1,id)
 }
 assert.equal(project.length,3)
 for(const [,steps] of Object.values(sequences))assert.equal(steps.length,new Set(steps).size)
})
test('Két külön mérés, összesen negyven döntés',()=>{
 const found=new Set()
 for(const v of [0,1]){
  const questions=assessments[v].concat(caseQuestions(v))
  assert.equal(questions.length,20)
  for(const q of questions){
   assert.equal(q.length,5)
   assert.equal(new Set(q.slice(1,-1)).size,3)
   found.add(q[0])
  }
 }
 assert.equal(found.size,40)
})
const demo=vm.runInNewContext(read('kiejtes-adatok.js')+';pronunciationData')
test('A kiejtéspróba lefedi a szótárat, a szójegyzéket és az összes leckét',()=>{
 const dict=JSON.parse(read('kiejtes.json'))
 assert.equal(dict.Node,'Nód')
 assert.equal(dict['Node-dal'],'Nóddal')
 assert.equal(demo.entries.length,Object.keys(dict).length)
 const terms=new Set(demo.entries.map(e=>e.term.toLowerCase()))
 assert.equal(terms.size,demo.entries.length)
 const glossary=vm.runInNewContext(read('glossary.js')+';lessonTerms')
 for(const [term] of glossary)assert.ok(terms.has(term.toLowerCase()),term)
 const lessons=new Set()
 const sentences=course.map(f=>f.blocks.filter(b=>b[2]).flatMap(b=>b[1]))
 for(const {term,pron,refs,meaning} of demo.entries){
  assert.ok(pron.trim()&&(refs.length||meaning),term)
  assert.equal(pron,dict[term],term)
  for(const [id,kind,index,text,start] of refs){
   lessons.add(id)
   assert.equal(demo.titles[id-1],course[id-1].title)
   assert.equal(text.slice(start,start+term.length).toLowerCase(),term.toLowerCase(),term)
   assert.equal(index>=0,kind==='Felolvasás')
   if(index>=0)assert.equal(text,sentences[id-1][index],term)
  }
 }
 assert.equal(lessons.size,course.length)
})
test('Minden kiejtéshez két külön, időzített hangminta tartozik',()=>{
 for(const id of ['fb','mb']){
  const spans=demo.tracks[id]
  assert.equal(spans.length,demo.entries.length)
  let last=0
  for(const [start,end,peaks] of spans){
   assert.ok(start>=last&&end>start)
   assert.ok(peaks.length&&peaks.some(v=>v>0)&&peaks.every(v=>v>=0&&v<=100))
   last=end
  }
  const bytes=statSync(path.join(__dirname,'audio/kiejtes',id+'.mp3')).size
  assert.ok(Math.abs(bytes/12-last)<600,id)
 }
})
