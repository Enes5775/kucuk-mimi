export function enterScreen(){
 if(document.fullscreenElement||!document.fullscreenEnabled)return
 document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})
}
export function pauseMenu(host,state,save,snd,leave){
 const btn=document.createElement('button'),panel=document.createElement('dialog')
 btn.id='pauseGame';btn.ariaLabel='Duraklat';btn.innerHTML='<i></i><i></i>'
 panel.id='pausePanel'
 document.body.append(btn,panel)
 const clean=new AbortController(),signal=clean.signal
 function resume(){panel.close();host.inert=false;btn.focus({preventScroll:true});btn.blur()}
 function open(){
   if(panel.open)return
   window.dispatchEvent(new Event('blur'))
   host.inert=true
   panel.innerHTML='<h2>Oyun duraklatıldı</h2><button id="carry">▶ Devam et</button><button id="listGames">Oyunlara dön</button><button id="goRoom">Ana odaya dön</button><button id="options">Ayarlar</button><div hidden></div>'
   const el=s=>panel.querySelector(s)
   const hint=host.querySelector('.playing .hint')?.textContent
   if(hint){
     const tip=document.createElement('p')
     tip.textContent=hint
     el('h2').after(tip)
   }
   el('#carry').onclick=resume
   el('#listGames').onclick=()=>leave(false)
   el('#goRoom').onclick=()=>leave(true)
   const area=el('div')
   el('#options').onclick=()=>{area.hidden=!area.hidden}
   for(const [key,label] of [['fxVol','Oyun efektleri'],['danceVol','Dans müziği'],['petVol','Mimi sesi']]){
     const row=document.createElement('label')
     row.innerHTML=label+'<input aria-label="'+label+'" type="range" min="0" max="100" value="'+state[key]+'">'
     row.lastChild.oninput=e=>save({[key]:+e.target.value})
     area.append(row)
   }
   const sound=document.createElement('button')
   const sync=()=>sound.textContent=state.sound?'Sesi kapat':'Sesi aç'
   sync();sound.onclick=()=>{save({sound:!state.sound});if(state.sound)snd.unlock();else snd.mute();sync()}
   area.append(sound)
   if(document.fullscreenEnabled){
     const full=document.createElement('button')
     const label=()=>full.textContent=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran'
     label();full.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else enterScreen()}
     document.addEventListener('fullscreenchange',label,{signal});area.append(full)
   }
   panel.showModal()
 }
 btn.onclick=open
 panel.oncancel=e=>{e.preventDefault();resume()}
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'||e.code==='KeyP'){
     e.preventDefault();e.stopImmediatePropagation()
     if(!e.repeat){if(panel.open)resume();else if(btn.offsetWidth)open();else leave(false)}
   }else if(panel.open)e.stopImmediatePropagation()
 },{capture:true,signal})
 return ()=>{clean.abort();panel.close();panel.remove();btn.remove();host.inert=false}
}
