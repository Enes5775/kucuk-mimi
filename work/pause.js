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
 // A cancelled drag or rotation can suppress the next synthesized touch click.
 // Let normal clicks win. Only recover a short tap on the same visible button.
 let tap=null
 const control=e=>e.target.closest?.('#pauseGame,#pausePanel button,#game .arcprimary,#game .arcsecondary,#game .mp-start,#game .finish,#game .mp-grid button,#game .mp-pool button')
 window.addEventListener('pointerdown',e=>{
   const button=control(e)
   tap=button&&e.isPrimary&&e.pointerType==='touch'?{button,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}:null
 },{signal,capture:true})
 const clear=()=>{tap=null}
 for(const type of ['pointercancel','orientationchange','blur','click'])window.addEventListener(type,clear,{signal,capture:true})
 window.addEventListener('pointerup',e=>{
   const pending=tap
   if(!pending||pending.id!==e.pointerId)return
   const {button,x,y,time}=pending
   if(control(e)!==button||Math.hypot(x-e.clientX,y-e.clientY)>12||e.timeStamp-time>650){clear();return}
   setTimeout(()=>{
     if(signal.aborted||tap!==pending)return
     clear()
     if(button.isConnected&&button.contains(document.elementFromPoint(x,y)))button.click()
   },160)
 },{signal,capture:true})
 function resume(){panel.close();host.inert=false;btn.focus({preventScroll:true});btn.blur()}
 function open(){
   if(panel.open)return
   window.dispatchEvent(new Event('blur'))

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
   host.inert=true
 }
 panel.addEventListener('close',()=>{if(!panel.open)host.inert=false},{signal})
 window.addEventListener('pageshow',()=>{host.inert=panel.open},{signal})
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
