'use strict'
// The names and short listening notes are local labels for the recorded voices.
const narrators = {
 fb:   {name:'Eszter', style:'Barátságos, élénk', custom:true},
 mb:   {name:'Gábor', style:'Nyugodt, közvetlen', custom:true},
 f1:   {name:'Nóra',   style:'Tiszta, tagolt'},
 f2:   {name:'Mira',   style:'Élénk, lendületes'},
 f3:   {name:'Lili',   style:'Lágy, nyugodt'},
 f4:   {name:'Léna',   style:'Közvetlen, élénk'},
 f5:   {name:'Dóra',   style:'Meleg, kimért'},
 anna: {name:'Anna',   style:'Egyenletes, világos'},
 m1:   {name:'Áron',   style:'Nyugodt, tagolt'},
 m2:   {name:'Bálint', style:'Határozott, közvetlen'},
 m3:   {name:'Márk',   style:'Élénk, magabiztos'},
 m4:   {name:'Dávid',  style:'Lágy, egyenletes'},
 m5:   {name:'Péter',  style:'Mély, kimért'},
 imre: {name:'Imre',   style:'Tárgyilagos, tagolt'}
}
const narratorGroups = [
 {title:'Oktatáshoz ajánlott', ids:['fb','mb']},
 {title:'Női hangok', ids:['f1','f2','f3','f4','f5','anna']},
 {title:'Férfihangok', ids:['m1','m2','m3','m4','m5','imre']}
]
const voiceCode = v=>narrators[v].custom?'Új':v.length===2?v.toUpperCase():'Piper'
const voiceTitle = v=>narrators[v].name+(v.length===2?' · '+voiceCode(v):'')
function speakerOptions(){
 return narratorGroups.map(group=>`<optgroup label="${group.title}">${group.ids.map(v=>
  `<option value="${v}" ${v===state.voice?'selected':''}>${voiceTitle(v)}</option>`).join('')}</optgroup>`).join('')
}
function voiceRows(row){
 return narratorGroups.map(group=>`<div class="voiceGroup"><h3>${group.title}</h3>${group.ids.map(v=>row(v,narrators[v])).join('')}</div>`).join('')
}
function voiceLabel(v){
 return `<span>${narrators[v].name} <span class="voiceCode">${voiceCode(v)}</span><small>${narrators[v].style}</small></span>`
}
function stampIndex(times,ms){
 let lo=0,hi=times.length-1
 while(hi-lo>1){let mid=(lo+hi)>>1;if(times[mid]<=ms)lo=mid;else hi=mid}
 return lo
}
const speeds = [0.8,0.9,1,1.05,1.15,1.3,1.5,1.75,2]
const speedOptions = () => speeds.map(x=>`<option value="${x}" ${x===state.rate?'selected':''}>${String(x).replace('.',',')}×</option>`).join('')
const playerIcons = {
 play:'<path fill="currentColor" stroke="none" d="M6 4.9a1.4 1.4 0 0 1 2.1-1.2l12 7.1a1.4 1.4 0 0 1 0 2.4l-12 7.1A1.4 1.4 0 0 1 6 19z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 voice:'<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 prev:'<path d="m16 5-7 7 7 7M5 5v14"/>',
 next:'<path d="m8 5 7 7-7 7m11-14v14"/>'
}
const playerIcon = name=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${playerIcons[name]}</svg>`
function soundButton(button,icon,label){
 if(button.title===label)return
 button.title=label
 button.setAttribute('aria-label',label)
 button.innerHTML=playerIcon(icon)
}
function narrationDock(){
 return `<div class="dock">${playbackBar()}
 <div class="controls"><button id="prevLine" aria-label="Előző mondat" title="Előző mondat">${playerIcon("prev")}</button><span id="position" title="Aktuális mondat">1 / ${getNarration(state.voice).times.length-1}</span><button id="nextLine" aria-label="Következő mondat" title="Következő mondat">${playerIcon("next")}</button>
 <div class="fontTools" role="group" aria-label="Prezentáció betűmérete">
 <button id="fontDown" title="Kisebb betűméret" aria-label="Kisebb betűméret">A−</button>
 <button id="fontSize" title="Alapméret visszaállítása" aria-live="polite"></button>
 <button id="fontUp" title="Nagyobb betűméret" aria-label="Nagyobb betűméret">A+</button>
 </div>
 <label><input id="follow" type="checkbox" aria-label="Szöveg követése"><span><span class="followPrefix">Szöveg </span>követése</span></label>
 <button id="expandReader" aria-label="Nagyított olvasónézet" title="Olvasó nagyítása" aria-pressed="false" aria-controls="transcript"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/><path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/></svg></button></div></div>`
}
function playbackBar(){
 return `<div class="transport" role="group" aria-label="Felolvasás">
  <audio hidden id="listen" preload="metadata" data-voice="${state.voice}" src="${getNarration(state.voice).src}"></audio>
  <button id="playToggle" aria-label="Lejátszás">${playerIcon('play')}</button>
  <span id="elapsed">0:00</span>
  <input id="scrub" type="range" min="0" step="0.1" value="0" aria-label="Lejátszási hely">
  <span id="duration"></span>
  <div class="volumeBox"><button id="mute" aria-label="Némítás"></button>
   <div><input type="range" id="volume" aria-label="Hangerő" min="0" max="1" step="0.05" value="1"></div>
  </div>
 </div>
 <div class="soundChoices">
  <label class="picker">${playerIcon('voice')}<select id="speaker" aria-label="Felolvasó hang" title="Felolvasó hang">${speakerOptions()}</select>${playerIcon('down')}</label>
  <label class="picker"><select id="rate" aria-label="Lejátszási sebesség" title="Lejátszási sebesség">${speedOptions()}</select>${playerIcon('down')}</label>
 </div>`
}
function changeRate(value){
 state.rate=Number(value)
 const a=$('#listen')
 if(a){
  a.defaultPlaybackRate=a.playbackRate=state.rate
  $('#rate').value=value
 }
 save()
}
function chooseSpeaker(voice){
 if(state.voice===voice)return
 state.voice=voice
 save()
 const a=$('#listen')
 if(!a)return
 const i=stampIndex(getNarration(a.dataset.voice).times,Math.round(a.currentTime*1000))
 const next=getNarration(voice)
 const playing=!a.paused
 $('#speaker').value=voice
 a.dataset.voice=voice
 a.src=next.src
 // Before metadata arrives, currentTime sets the pending start position.
 a.currentTime=next.times[i]/1000
 a.playbackRate=state.rate
 if(playing)playNarration(a)
}
function playNarration(a){
 a.play().catch(err=>{
  if(a.isConnected&&err.name!=='AbortError')notify('A felolvasást nem sikerült elindítani.')
 })
}
function bindPlaybackBar(a,times,continuous){
 const play=$('#playToggle'),scrub=$('#scrub'),mute=$('#mute'),volume=$('#volume')
 const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60))
 function update(){
  const total=times().at(-1)/1000
  const current=Math.min(total,a.currentTime)
  $('#elapsed').textContent=clock(current)
  $('#duration').textContent=clock(total)
  scrub.max=total
  scrub.value=current
  scrub.style.setProperty('--played',(current/total*100)+'%')
  scrub.setAttribute('aria-valuetext',clock(current)+' / '+clock(total))
  if(a.paused)soundButton(play,'play',a.ended?'Újra lejátszás':'Lejátszás')
  else soundButton(play,'pause','Szünet')
 }
 function updateVolume(){
  const silent=a.muted||a.volume===0
  volume.value=silent?0:a.volume
  soundButton(mute,silent?'mute':'volume',silent?'Hang bekapcsolása':'Némítás')
 }
 play.onclick=()=>{
  if(a.paused){continuous();playNarration(a)}
  else a.pause()
 }
 scrub.oninput=()=>{continuous();a.currentTime=Number(scrub.value);update()}
 mute.onclick=()=>{
  a.muted=!(a.muted||a.volume===0)
  if(!a.volume)a.volume=1
 }
 volume.oninput=()=>{a.muted=false;a.volume=Number(volume.value)}
 a.onvolumechange=updateVolume
 $('#speaker').onchange=e=>chooseSpeaker(e.target.value)
 $('#rate').onchange=e=>changeRate(e.target.value)
 for(const event of ['timeupdate','play','pause','seeking','loadedmetadata','ended','loadstart']){
  a.addEventListener(event,()=>{if(a.isConnected)update()})
 }
 a.addEventListener('error',()=>{if(a.isConnected)notify('A hangfájl nem érhető el. Válassz másik hangot.')})
 update()
 updateVolume()
}
function settings(){
 openDialog(`<div class="voicePanel"><h2>Felolvasás</h2>
 <p>Hallgasd meg ugyanazt a két mondatot több hangon. A névre kattintva választhatsz felolvasót.</p>
 <div class="voiceList" role="radiogroup" aria-label="Magyar hang">
 ${voiceRows(v=>`<div class="voiceRow">
  <label><input type="radio" name="narrator" value="${v}" ${v===state.voice?'checked':''}>
   ${voiceLabel(v)}</label>
  <button class="hearVoice" data-voice="${v}"></button>
 </div>`)}
 </div>
 <audio id="sample" hidden></audio>
 <label class="sampleSpeed">Lejátszási sebesség<select id="sampleRate">${speedOptions()}</select></label>
 <p>Eszter és Gábor hangját a Supertonic 3 hangjaiból kevertük. Mind a 14 felolvasó internet nélkül is használható.</p>
 ${btn('close','Kész','primary')}</div>`)
 const sample=$('#sample')
 function refresh(){
  for(const button of $$('.hearVoice')){
   const v=button.dataset.voice
   const playing=!sample.paused&&v===sample.dataset.voice
   soundButton(button,playing?'pause':'play',narrators[v].name+(playing?' leállítása':' meghallgatása'))
  }
 }
 for(const radio of $$('.voiceRow input'))radio.onchange=()=>chooseSpeaker(radio.value)
 for(const button of $$('.hearVoice'))button.onclick=()=>{
  const v=button.dataset.voice
  const stop=sample.dataset.voice===v&&!sample.paused
  sample.pause()
  if(stop)return
  sample.dataset.voice=v
  sample.src=`audio/${v}/0.mp3`
  sample.defaultPlaybackRate=sample.playbackRate=state.rate
  playNarration(sample)
 }
 sample.onplay=sample.onpause=sample.onended=refresh
 $('#sampleRate').onchange=e=>{
  changeRate(e.target.value)
  sample.defaultPlaybackRate=sample.playbackRate=state.rate
 }
 refresh()
}
