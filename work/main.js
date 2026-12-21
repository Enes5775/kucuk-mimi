import {pauseMenu,enterScreen} from './pause'
import {prepareOffline} from './offline'
import * as T from 'three'
import {createPet} from './character'
import {createRoom} from './room'
import {animator} from './animation'
import {menus} from './menus'
import {startGame,lobby} from './arcade'
import {icon} from './icons'
import {audio} from './audio'
import candy from './heart.json'
const $=id=>document.getElementById(id)
// Suppress long-press selection without cancelling normal taps, swipes or menu scrolling.
function guardGameSurface(e){
 if(e.target.closest?.('input,textarea,select,[contenteditable=true]'))return
 if(e.type==='contextmenu'&&e.pointerType!=='touch'&&!navigator.maxTouchPoints)return
 e.preventDefault()
}
for(const type of ['selectstart','contextmenu','dragstart'])document.addEventListener(type,guardGameSurface,true)
const state={name:'Mimi',bow:'pink',hat:'none',outfit:'none',accessory:'none',shoes:'none',frames:'none',sound:true,love:0,danceVol:30,petVol:32,fxVol:38}
const template=document.documentElement.cloneNode(true)
const gift=JSON.parse(decodeURIComponent(template.dataset.gift||'%7B%7D'))
const storeKey='kucuk-mimi.v1'+(gift.id||'')
Object.assign(state,gift)
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
if(state.accessory==='glasses'){state.frames='glasses';state.accessory='none'}
delete state.recipient;delete state.note;delete state.id
function download(){
 const {name,bow,hat,outfit,accessory,shoes,frames,danceVol,petVol,fxVol}=state
 template.dataset.gift=encodeURIComponent(JSON.stringify({name,bow,hat,outfit,accessory,shoes,frames,danceVol,petVol,fxVol,id:Date.now()}))
 const url=URL.createObjectURL(new Blob(['<!doctype html>',template.outerHTML],{type:'text/html;charset=utf-8'}))
 const link=document.createElement('a')
 link.download='Sana-Ozel-Mimi.html';link.href=url;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const button=(key,label,action='menu')=>'<button type="button" aria-label="'+label+'" data-'+action+'="'+key+'" '+(action==='action'?'class="pill"':'')+'>'+icon(key)+'<span>'+label+'</span></button>'
$('hud').innerHTML='<button class="pill" id="profile" aria-label="Mimi ve sevgi seviyesi">'+icon('heart')+'<span id="info"><span id="topline"><b id="name"></b><b id="level"></b></span><span id="bar"><i id="love"></i></span></span></button><div class="tools"><button id="sound" class="pill"></button><button class="pill" data-menu="settings" aria-label="Ayarlar">'+icon('settings')+'</button></div><div id="actions">'+[['eat','Besle'],['toy','Oyna'],['dance','Dans'],['mic','Konuş']].map(([k,l])=>button(k,l,'action')).join('')+'</div><nav>'+[['home','Ev'],['games','Oyunlar'],['wardrobe','Gardırop']].map(([k,l])=>button(k,l)).join('')+'</nav><div role="status" id="toast" class="pill" hidden></div>'
prepareOffline()
function save(patch){
Object.assign(state,patch)
try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}
$('name').textContent=state.name;$('level').textContent='Sv. '+(1+Math.floor(state.love/100))
$('love').style.width=state.love%100+'%';$('profile').setAttribute('aria-label',state.name+' • Sevgi '+state.love%100+'/100')
$('sound').innerHTML=icon(state.sound?'sound':'mute');$('sound').setAttribute('aria-label',state.sound?'Sesi kapat':'Sesi aç')
}
save({})
let toastId
function toast(msg,d=1900){clearTimeout(toastId);$('toast').textContent=msg;$('toast').hidden=false;toastId=setTimeout(()=>$('toast').hidden=true,d)}
const canvas=$('stage'),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,55)
let render
try{render=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})}catch(e){$('loading').textContent='3D oda için WebGL 2 gerekiyor. Güncel bir tarayıcıda grafik hızlandırmayı etkinleştirip tekrar dene.';throw e}
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
const room=createRoom(scene),pet=createPet(),anim=animator(pet,fx)
scene.add(pet.root);pet.dress(state)
const gaze={x:0,y:0},cast=new T.Raycaster(),pointer=new T.Vector2(),timer=new T.Timer();timer.connect(document)
let w,h,zoom=1,cx=0,cy=0,scale=1,top=0,left=0,time=0,last=0,funAt=17,menu=null,game='',cleanup,prevPose='',blocked=false,slow=0
cam.position.set(0,9.67,30);cam.lookAt(0,1.54,0)
function layout(snap=false){
w=innerWidth;h=innerHeight
const rack=menu==='wardrobe',tall=w/h<=.87,portrait=w<=h
let width=w,height=h,x=w/2,y=h*.485
if(tall&&!game){height=h-(h<=570?136:172);y=height*.56}
if(rack&&portrait){height=h-Math.min(h*.43,322)-12;y=height*.49}
if(rack&&!portrait){width=w-Math.min(364,Math.max(260,w*.38))-22;x=width/2}
if(game){height=h*.85;y=h*.46}
scale=Math.min(height/(rack?4.4:5.1),width/3.68)
if(width/scale<4.1)x-=scale*.155
left=(w*.5-x)/scale;top=(y-h*.5)/scale
if(snap){zoom=scale;cx=left;cy=top}
}
function resolution(){render.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(2300000/(w*h)))*(slow>70?.78:1));render.setSize(w,h,false)}
function resize(){if(innerWidth<1||innerHeight<1)return;layout(true);resolution()}
resize()
let pendingResize
function queueResize(){cancelAnimationFrame(pendingResize);pendingResize=requestAnimationFrame(resize)}
window.addEventListener('resize',queueResize)
window.addEventListener('pageshow',queueResize)
window.addEventListener('orientationchange',()=>{drag=false;queueResize()})
const hearts=[],geom=new T.BufferGeometry()
geom.setAttribute('position',new T.Float32BufferAttribute(candy.p,3));geom.setIndex(candy.i);geom.computeVertexNormals()
const paints=['#ff4380','#ffa1bb','#ff6678'].map(color=>new T.MeshStandardMaterial({color,roughness:.23,emissive:'#6a0519',emissiveIntensity:.42}))
function fx(kind,count){
if(kind.startsWith('bite')){snd.sound(kind);return}
if(game&&game!=='rhythm')return
for(let i=0;i<count;i++){
const side=i%2?1:-1,r=Math.random(),offset=(.62+.93*r)*side
if(kind==='heart'){
const obj=new T.Mesh(geom,paints[i%3]);scene.add(obj)
hearts.push({obj,x:offset,dx:Math.random()*4,t:-Math.random()*.55,size:.066+.082*Math.random()})
}else{
const el=document.createElement('b');el.className='float';el.innerHTML=kind==='zzz'?'Z':kind==='music'?'♫':icon('star')
el.style.cssText='left:'+(w/2+(offset-cx)*zoom)+'px;top:'+(h/2+(.32-Math.random()-cy)*zoom)+'px;--dx:'+side*34+'px;animation-delay:'+Math.random()*.4+'s;opacity:0'
$('fx').append(el);el.onanimationend=()=>el.remove()
}
}}
function particles(dt){
for(let i=hearts.length-1;i>=0;i--){
const f=hearts[i],o=f.obj,u=(f.t+=dt)/2.32
if(u>=1){scene.remove(o);hearts.splice(i,1);continue}
o.visible=u>0;if(!o.visible)continue
o.position.set(f.x*(1+.36*Math.sin(u*3))+.114*Math.sin(10*u+f.dx),1.42+u*2.97,1.4)
o.scale.setScalar(f.size*Math.pow(Math.sin(Math.PI*u),.48));o.rotation.set(-.18,Math.sin(f.dx+u*6)*.63,.27*Math.cos(9*u+f.dx))
}}
let offer=0,strokes=0,threshold=2+Math.floor(Math.random()*2),previousGift=''
function caress(){
 if(offer||['flower','heart','kiss'].includes(anim.active()))return
 perform('pet')
 if(++strokes>=threshold)offer=time+1.9
}
function act(k){offer=0;snd.dance(k==='dance');snd.duck(k==='listen'||k==='talk'||game==='34'||game==='17');anim.play(k);canvas.dataset.pose=k;last=time;funAt=15+Math.random()*9}
const snd=audio(state,act,toast,document.querySelector('[data-action=mic]'))
function reward(n){
let total=state.love+n;save({love:total})
if(total%100<n){toast('Seviye '+(1+Math.floor(total/100))+'  •  '+state.name+' çok mutlu!');fx('heart',11);snd.sound('win')}
}
function perform(key){
snd.cancel();$('toast').hidden=true
if(key==='stars'){fx('sparkle',12);key='kiss'}
act(key);snd.sound(key,anim.variant())
if(!['idle','sleep'].includes(key))reward(['heart','flower'].includes(key)?8:3)
}
let stopLobby,photoFrame,stopPause,autoFull=false
function close(){stopLobby?.();stopLobby=null;menu=null;open(null);document.body.classList.remove('overlay');layout()}
function show(key){
snd.cancel();act('idle');$('toast').hidden=true
if(key==='home'){close();perform('pet');return}
menu=key;document.body.classList.add('overlay')
if(key==='games')stopLobby=lobby($('menus'),{close,game:launch,sound:snd.sound})
else open(key)
layout()
}
function leaveGame(home=false){stopPause?.();if(autoFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});autoFull=false;snd.cancel();cleanup?.();cleanup=null;game='';$('game').hidden=true;act('idle');if(home)close();else show('games')}
function launch(key){
autoFull=!document.fullscreenElement;enterScreen();stopPause=pauseMenu($('game'),state,save,snd,leaveGame)
close();game=key;snd.duck(key==='34'||key==='17');document.body.classList.add('overlay');$('game').hidden=false;layout()
cleanup=startGame(key,$('game'),{name:state.name,sound:snd.sound,tone:snd.tone,act,exit:()=>leaveGame(),home:()=>leaveGame(true),photo:()=>photoFrame})
}
const open=menus($('menus'),{state,save,download,close,sound:snd.sound,
dress(part,value){save({[part]:value});pet.dress(state);fx('sparkle',4)},game:launch})
$('hud').onclick=e=>{
const b=e.target.closest('button');if(!b)return
snd.ready()
if(b.id==='sound'){save({sound:!state.sound});if(state.sound){snd.unlock();snd.sound('tap')}else{snd.mute();act('idle')}return}
if(b.id==='profile'){toast(state.name+'  ♥  '+state.love%100+' / 100');snd.sound('pet');fx('heart',3);return}
const {menu:m,action:a}=b.dataset
if(m){snd.sound('tap');show(m)}
else if(a==='mic'){if(!state.sound)save({sound:true});snd.unlock();snd.mic()}
else perform(a)
}
window.addEventListener('pagehide',snd.shutdown)
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(game)leaveGame();else{close();perform('idle')}}})
function hit(e){
pointer.set(e.clientX/w*2-1,1-e.clientY/h*2);cast.setFromCamera(pointer,cam)
let list=[];scene.traverseVisible(o=>{if(o.isMesh){let a=o;while(a&&!a.userData.part)a=a.parent;if(a)list.push(o)}})
const hits=cast.intersectObjects(list,false)
for(let {object:o} of hits){
while(o&&!o.userData.part)o=o.parent
if(o)return o.userData.part
}}
let drag=false,stroke=0
canvas.onpointerdown=e=>{
if(menu||game)return
snd.ready()
const part=hit(e);drag=part==='head';stroke=time
if(part==='head'&&['flower','heart','kiss'].includes(anim.active())){drag=false;return}
if(part==='head')caress()
else if(part)perform(({belly:'tickle'})[part]||part)
else if(anim.active()==='sleep')perform('pet')
}
window.addEventListener('pointermove',e=>{
gaze.x=T.MathUtils.clamp((e.clientX-w/2)/(zoom*1.4),-1,1);gaze.y=T.MathUtils.clamp((h*.43-e.clientY)/(zoom*1.45),-1,1)
if(drag&&e.buttons&&time-stroke>1.35&&hit(e)==='head'){stroke=time;caress()}
})
window.addEventListener('pointerup',e=>{drag=false;if(e.pointerType==='touch')gaze.x=gaze.y=0})
window.addEventListener('pointercancel',()=>drag=false)
document.addEventListener('visibilitychange',()=>{if(document.hidden){snd.shutdown();if(['listen','talk'].includes(anim.active()))act('idle')}})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();blocked=true;toast('Görüntü yenileniyor…')})
canvas.addEventListener('webglcontextrestored',()=>{blocked=false;resize()})
let first=true
render.setAnimationLoop(()=>{
timer.update();if($('game').inert)return;const dt=Math.min(.115,timer.getDelta());time+=dt
if(document.hidden||blocked||menu==='games'||game&&game!=='rhythm'&&game!=='36')return
if(!menu&&!game&&anim.active()==='idle'){
if(time-last>47){anim.play('sleep');snd.sound('sleep')}
else if(time-last>funAt){funAt+=85;const k=['funny','nose','tail'][Math.floor(Math.random()*3)];anim.play(k);snd.sound(k)}
}
if(offer&&time>=offer&&!menu&&!game){
 const pool=['heart','flower','kiss'].filter(k=>k!==previousGift)
 previousGift=pool[Math.floor(Math.random()*pool.length)]
 strokes=0;threshold=2+Math.floor(Math.random()*2)
 act(previousGift);snd.sound(previousGift)
}
const alpha=1-Math.exp(-14*dt)
zoom+=(scale-zoom)*alpha;cx+=(left-cx)*alpha;cy+=(top-cy)*alpha
cam.left=cx-w*.5/zoom;cam.right=cx+w*.5/zoom;cam.top=cy+h*.5/zoom;cam.bottom=cy-h*.5/zoom;cam.updateProjectionMatrix()
anim.update(time,dt,gaze);if(anim.active()!=='dance')snd.dance(false);room(time);particles(dt)
if(prevPose!==anim.active()||canvas.dataset.pose!==anim.active())canvas.dataset.pose=prevPose=anim.active()
render.render(scene,cam)
if(game==='36'){
 if(!photoFrame){photoFrame=document.createElement('canvas');photoFrame.width=photoFrame.height=720}
 const side=Math.min(canvas.width,canvas.height*.85)
 photoFrame.getContext('2d').drawImage(canvas,(canvas.width-side)/2,canvas.height*.46-side/2,side,side,0,0,720,720)
}
if(first){
 first=false
 const cover=$('loading')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)cover.hidden=true
 else{
  cover.classList.add('ready')
  setTimeout(()=>{cover.hidden=true},240)
 }
}
if(dt>.047&&++slow===71)resolution()
})
