import tracks from './music.json'
import samples from './samples.json'
const tunes={miss:[415,370]}
export function audio(state,act,toast,button){
let ctx,stream,rec,timeout,voice,token=0,lastGroup;
function level(which){return Math.min(1,Math.max(0,state[which]/100))}
let pending,players,mode='theme',started=false,quiet=false
function music(){
 if(!ctx||!started||!state.sound||document.hidden)return
 if(!players){
  players={}
  for(const id of ['theme','dance']){
   const player=new Audio('data:audio/mpeg;base64,'+tracks[id])
   player.loop=true
   const volume=ctx.createGain()
   volume.gain.value=0
   ctx.createMediaElementSource(player).connect(volume).connect(ctx.destination)
   players[id]={player,volume}
  }
 }
 for(const [id,{player,volume}] of Object.entries(players)){
  const on=id===mode
  volume.gain.setTargetAtTime(on&&!quiet?(id==='theme'?.077:.14*level('danceVol')):0,ctx.currentTime,.075)
  if(on&&player.paused)player.play().catch(()=>{})
  if(!on&&!player.paused)player.pause()
 }
}
function pauseMusic(){if(players)for(const {player} of Object.values(players))player.pause()}
function dance(on){
 if(on===(mode==='dance'))return
 mode=on?'dance':'theme'
 if(on&&players)players.dance.player.currentTime=33.28
 music()
 if(on&&players&&players.dance.player.currentTime<1)players.dance.player.currentTime=33.28
}
function unlock(){
 if(!state.sound)return
 started=true;ready();music()
}
document.addEventListener('pointerdown',unlock,{capture:true})
document.addEventListener('keydown',unlock,{capture:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseMusic();else music()})
window.addEventListener('pagehide',pauseMusic)
function duck(on){if(on!==quiet){quiet=on;music()}}
const cache={}
const clips={
 tap:['pop',.16,.91],pop:['pop',.22,1.08],tail:['pop',.19,.83,.55],heart:['bell',.17,.69,1.5],flower:['bell',.18,.76,2.12],toy:['pop',.24,.96,.34],win:['bell',.22,.85],
 pet:['pet0',.175,1],tickle:['tickle0',.183,1],nose:['coo',.165,1.08],funny:['coo',.17,.89],sleep:['pop',.09,.59],kiss:['pop',.25,1.18,1.18],
 bite1:['nom',.255,.97],bite2:['nom',.25,1.06],bite3:['nom',.27,.92]
}
const character=new Set(['pet','tickle','nose','funny','sleep','kiss','bite1','bite2','bite3'])
function ready(){
if(!ctx&&window.AudioContext)ctx=new AudioContext()
if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
return ctx
}
function sound(k,variation=0){
if(!state.sound||!ready())return;
if(k==='dance')return
if(k==='eat'){lastGroup?.gain.setTargetAtTime(0,ctx.currentTime,.025);return}
if(clips[k]){
 const [base,volume,rate,delay=0]=clips[k],at=ctx.currentTime
 const reaction=k==='tickle'||k==='pet',file=reaction?k+variation:base
 const layer=ctx.createGain();layer.gain.value=volume*level(character.has(k)?'petVol':'fxVol')
 if(k==='tickle'){
  const mellow=ctx.createBiquadFilter();mellow.frequency.value=3250;mellow.Q.value=.34
  layer.gain.value*=.85;layer.connect(mellow).connect(ctx.destination)
 }else layer.connect(ctx.destination)
 if(!['tap','pop','win'].includes(k)){lastGroup?.gain.setTargetAtTime(0,at,.04);lastGroup=layer}
 cache[file]??=ctx.decodeAudioData(Uint8Array.from(atob(samples[file].data),s=>s.charCodeAt(0)).buffer)
 cache[file].then(buffer=>{
 if(!state.sound)return
 if(reaction){
   const src=ctx.createBufferSource(),v=ctx.createGain()
   src.buffer=buffer;src.playbackRate.value=.982+Math.random()*.036
   const t=ctx.currentTime+.04,offset=[0,.08,0][variation]
   const len=(buffer.duration-offset-(file==='tickle1'?.12:0))/src.playbackRate.value
   v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(1,t+.057)
   v.gain.setValueAtTime(1,t+len-.14);v.gain.linearRampToValueAtTime(0,t+len)
   src.connect(v).connect(layer);src.start(t,offset);src.stop(t+len)
   return
 }
 for(const seconds of k==='toy'?[.35,1.47,2.59,3.71]:[delay]){
 const source=ctx.createBufferSource();source.buffer=buffer;source.playbackRate.value=rate*(.97+Math.random()*.06)
 source.connect(layer);source.start(Math.max(ctx.currentTime,at+seconds))
 }
 }).catch(()=>tone(450,.09))
 return
}
const melody=tunes[k];if(!melody)return;
const short=['tap','pop','miss','win'].includes(k),rate=({tap:.058,win:.12,dance:.225,flower:.237,toy:.37,eat:.26,heart:.256,tickle:.122,funny:.18,tail:.11,sleep:.38,kiss:.32})[k]||.131;
const layer=ctx.createGain();layer.connect(ctx.destination);
if(!short){lastGroup?.gain.setTargetAtTime(0,ctx.currentTime,.035);lastGroup=layer}
let pitch=.965+Math.random()*.07;
melody.forEach((freq,i)=>{
if(!freq)return;
const t=ctx.currentTime+i*rate+(k==='eat'?.92:k==='toy'?.35:0),len=short?.245:rate*2.2;
const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=['tickle','funny','eat','nose'].includes(k)?'triangle':'sine';
osc.frequency.setValueAtTime(freq*pitch,t);osc.frequency.exponentialRampToValueAtTime(freq*({tickle:.64,pop:1.62,nose:1.4,tail:1.19,eat:.39,funny:.45,pet:1.13}[k]||1),t+len*.5);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.048*level('fxVol'),t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+len);
osc.connect(g).connect(layer);osc.start(t);osc.stop(t+len+.02)
})
}
function release(){
clearTimeout(timeout);stream?.getTracks().forEach(t=>t.enabled=false);
button.classList.remove('record');button.lastElementChild.textContent='Konuş'
}
function cancel(){
token++;if(rec?.state==='recording')rec.stop();rec=null;
if(voice){voice.onended=null;voice.stop();voice=null}
release()
}
function shutdown(){cancel();stream?.getTracks().forEach(t=>t.stop());stream=null}
async function mic(){
if(rec?.state==='recording'){rec.stop();return}
cancel();const id=token;
try{
if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!ready())throw Error();
if(!stream?.getAudioTracks().some(t=>t.readyState==='live')){
button.lastElementChild.textContent='…'
pending??=navigator.mediaDevices.getUserMedia({audio:true}).finally(()=>pending=null)
const request=pending,s=await request
if(token!==id){queueMicrotask(()=>{if(stream!==s)s.getTracks().forEach(t=>t.stop())});return}
stream=s
}
stream.getTracks().forEach(t=>t.enabled=true)
let parts=[];rec=new MediaRecorder(stream);
rec.ondataavailable=e=>parts.push(e.data);
rec.onstop=async()=>{
if(id!==token)return;release();
try{
const buffer=await ctx.decodeAudioData(await new Blob(parts).arrayBuffer());if(token!==id)return;
voice=ctx.createBufferSource();voice.buffer=buffer;voice.playbackRate.value=1.48;
const echo=ctx.createGain();echo.gain.value=level('petVol');voice.connect(echo).connect(ctx.destination);act('talk');voice.onended=()=>{voice=null;act('idle')};voice.start();toast('Şimdi sıra bende!',1050)
}catch{if(token===id){act('idle');toast('Seni duyamadım. Bir daha deneyelim.')}}};
rec.start();button.classList.add('record');button.lastElementChild.textContent='Durdur';
act('listen');toast('Dinliyorum…',3500);timeout=setTimeout(()=>{if(rec?.state==='recording')rec.stop()},3500)
}catch(e){if(token!==id)return;cancel();act('idle');toast(e.name==='NotAllowedError'?'Mikrofon izni kapalı.':'Mikrofon kullanılamıyor. HTTPS veya localhost üzerinden dene.',3500)}
}
function tone(f,d=.12,type='sine',end=f){
 if(!state.sound||!ready())return
 const osc=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
 osc.type=type==='square'||type==='sawtooth'?'triangle':type;osc.frequency.setValueAtTime(Math.max(25,f),t)
 osc.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+d)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime((type==='square'?.023:.056)*level('fxVol'),t+.009)
 v.gain.exponentialRampToValueAtTime(.0001,t+d+.015)
 osc.connect(v).connect(ctx.destination);osc.start();osc.stop(t+d+.02)
}
return {ready,unlock,dance,duck,sound,tone,mic,cancel,shutdown,mute(){pauseMusic();lastGroup?.gain.setTargetAtTime(0,ctx.currentTime,.02);shutdown()}}
}
