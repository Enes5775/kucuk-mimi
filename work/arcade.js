import {stage} from './bricks'
import {orbit} from './orbit'
import {blocks} from './blocks'
import {recipe} from './recipe'
import {cookies} from './cookies'
import {art} from './art'
import {icon,lifeMeter} from './icons'
import {motion,help as m} from './motion'
import {logic,help as l} from './logic'
import {sports,help as s} from './sports'
import {studio,help as st} from './studio'
import {titles,category,drawCover} from './covers'
import {startGame as oldGame} from './games'
const legacy={16:'cards',33:'rhythm',37:'catch',38:'berry',39:'bubble'}
const helps={41:'Yeşil çizgiyi yakalayınca ekrana dokun veya boşluğa bas. İkinci paketten sonra dönen kırmızı disklerden kaç. Her dört teslimatta yön değişir!',40:"Parçayı sürükle veya seçip tahtaya dokun. Dolu satır ve sütunlar silinir. Boş tahta +250 puan! Sağ üstteki ok son hamleyi geri alır.",...m,...l,...s,...st}
const filters=['Tümü','Aksiyon','Bulmaca','Spor','Atölye','Bonus']
let filter=0,scroll=0,last=0
// Finishing one mini-game never gates another. Save each track separately.
const staged=id=>id>=14&&id<=27&&![19,23].includes(id)||id===31||id===39
const cap=id=>id===24||id===21?100:id===22?50:id===39?6:5
const tierKey=id=>'kucuk-mimi.tier.'+id+([21,22,24,39].includes(id)?'.v2':'')
const progress=new Map()
function tier(id){
 if(!staged(id))return 1
 if(!progress.has(id)){
  let value=1
  try{
   value=Number(localStorage.getItem(tierKey(id)))||1
   if(id===22&&value===20&&Number(localStorage.getItem('kucuk-mimi.score.22.v2.20'))>0)value=21
  }catch{}
  progress.set(id,Math.max(1,Math.min(cap(id),Math.floor(value))))
 }
 return progress.get(id)
}
function advance(id,level){
 if(!staged(id))return 1
 const value=Math.min(cap(id),id===24?level+1:Math.max(tier(id),level+1))
 progress.set(id,value)
 try{localStorage.setItem(tierKey(id),value)}catch{}
 return value
}
const home='<button class="arcbtn toHome" aria-label="Odaya dön">'+icon('home')+'</button>'
const back='<button class="arcbtn toList" aria-label="Oyunlara dön">'+icon('games')+'</button>'
export function lobby(host,api){
host.innerHTML='<section id="lobby" role="dialog" aria-label="Oyunlar"><div class="mtop"><h2>'+icon('games')+'Oyunlar <small></small></h2>'+home+'</div><div class="filters">'+filters.map((name,i)=>'<button data-filter="'+i+'">'+name+'</button>').join('')+'</div><div class="ac-grid"></div></section>'
const root=host.firstChild,grid=root.querySelector('.ac-grid'),count=root.querySelector('small')
const visible=new Set()
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}),{root:grid})
function show(){
observer.disconnect();visible.clear()
const ids=titles.map((_,i)=>i).filter(i=>i&&(!filter||category(i)===filter))
if(ids.includes(41)){ids.splice(ids.indexOf(41),1);ids.unshift(41)}
if(ids.includes(40)){ids.splice(ids.indexOf(40),1);ids.unshift(40)}
root.querySelectorAll('[data-filter]').forEach((b,i)=>b.setAttribute('aria-pressed',filter===i))
count.textContent=ids.length
grid.innerHTML=ids.map(i=>'<button class="ac-card" data-id="'+i+'" data-pick="'+(legacy[i]||i)+'"><canvas width="420" height="238"></canvas><i></i>'+(tier(i)>1?'<small>Sv. '+tier(i)+'</small>':'')+'<span>'+titles[i]+'</span></button>').join('')
grid.scrollTop=scroll
grid.querySelectorAll('canvas').forEach(el=>{el.n=+el.parentElement.dataset.id;observer.observe(el)})
}
show()
root.onclick=e=>{
const b=e.target.closest('button');if(!b)return
api.sound('tap')
if(b.classList.contains('toHome'))api.close()
else if(b.dataset.filter!=null){filter=+b.dataset.filter;scroll=0;last=0;show()}
else if(b.dataset.id){scroll=grid.scrollTop;last=b.dataset.id;api.game(b.dataset.pick)}
}
const focus=root.querySelector('[data-id="'+last+'"]')||root.querySelector('.toHome')
focus.focus({preventScroll:true})
root.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();api.close()}if(e.key==='Tab'){
 const a=root.querySelector('button'),z=grid.lastChild
 if(e.shiftKey&&e.target===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&e.target===z){e.preventDefault();a.focus()}
}}
let tick
function animate(t){
// Spread visible previews over successive frames to avoid a burst while scrolling.
if(!document.hidden){
 const start=performance.now()
 for(const el of visible){
  if(t<(el.nextPaint||0))continue
  drawCover(el,el.n,t*.001+el.n*.28)
  el.nextPaint=t+75
  visible.delete(el);visible.add(el)
  if(performance.now()-start>4)break
 }
}
tick=requestAnimationFrame(animate)
}
animate(0)
return ()=>{cancelAnimationFrame(tick);observer.disconnect();visible.clear()}
}
export function factory(id){return id===41?(_,g)=>orbit(g):id===40?(_,g)=>blocks(g):id===22?(_,g)=>cookies(g):id<=10?motion:id>=32?studio:([11,12,13,23,24,28,29,30,31].includes(id)?sports:logic)}
export function startGame(key,host,api){
if(Object.values(legacy).includes(key)){
 const id=Number(Object.keys(legacy).find(i=>legacy[i]===key))
 const stop=oldGame(key,host,{...api,level:tier(id),advance:n=>advance(id,n),onPlay:()=>reportStart(id)})
 host.insertAdjacentHTML('beforeend',home);const el=host.lastChild;el.classList.add('oldhome');el.onclick=api.home
 return stop
}
const id=Number(key),name=titles[id],creative=id>=32&&id<=36,campaign=staged(id)
let puzzle=campaign,endless=id===41||id===40||id<=13||[19,23].includes(id)
let level=tier(id),duration=0
host.innerHTML='<section id="arcade" style="--bg:'+['','#c3eaff','#e1d4ff','#b7ecd9','#ffc2db'][category(id)]+'"></section>'
const root=host.firstChild,title='<div class="mtop">'+back+'<h2>'+name+'</h2>'+home+'</div>',store='kucuk-mimi.score.'+id+([8,9,13,23,4,11,12,19,21,22,24].includes(id)?'.v2':'')
let frame,control,ended=true,best=null,instance,shot,bank
function loadBest(){
 best=null
 try{best=localStorage.getItem(store+((id===21||id===24)&&puzzle?'.map.':'.')+level);if(!puzzle&&!creative&&id!==21)for(let i=2;i<=5;i++){const old=localStorage.getItem(store+'.'+i);if(+old>+best)best=old}}catch{}
}
loadBest()
function stop(){
if(!ended&&bank)bank();bank=null;ended=true;cancelAnimationFrame(frame);control?.abort();instance?.dispose?.();instance=null
}
function controls(){
root.querySelector('.toHome').onclick=api.home
root.querySelector('.toList').onclick=api.exit
}
function screen(done=false,message='',score=0,passed=false){
stop()
let next=level
if(done&&passed&&puzzle){advance(id,level);next=Math.min(cap(id),level+1)}
const high=done&&!creative&&(best==null||score>+best)
if(high){best=score;try{localStorage.setItem(store+((id===21||id===24)&&puzzle?'.map.':'.')+level,score)}catch{}}
root.className=''
root.innerHTML=title+'<div class="arcbox">'+(shot?'<img alt="Eserin">':'<canvas width="600" height="340"></canvas>')+'<strong class="lv">'+(puzzle?'Seviye '+level+' / '+cap(id):creative?'Serbest atölye':endless?'Sonsuz • Rekor denemesi':'45 saniye')+'</strong>'+
(done?'<h3></h3>':'')+'<p></p>'+(best!=null&&!creative?'<small>Rekorun • '+best+'</small>':'')+
(shot?'<button class="arcsecondary export">Resmi indir</button>':'')+
'<div class="mgroup"><button class="arcprimary">'+(id===9?done?'Garaja dön':'Garaja gir':next>level?'Seviye '+next+' →':done?'Tekrar oyna':'Başla')+'</button>'+(done?'<button class="arcsecondary return">Oyunlara dön</button>':'')+'</div></div>'
controls()
if(done){
 root.querySelector('h3').textContent=message||(high&&score?'Yeni rekor!':'Tur bitti!')
 root.querySelector('.return').onclick=api.exit
 api.sound(passed?'win':'miss')
}
root.querySelector('p').textContent=done?(creative?(shot?'Hatıranı saklayabilirsin.':'Çaldığın nota sayısı • '+score):score+' puan'+(passed&&puzzle&&id!==24&&level===cap(id)?' • Tüm seviyeler tamamlandı!':'')):helps[id]
if(shot){
root.querySelector('img').src=shot
root.querySelector('.export').onclick=()=>{const a=document.createElement('a');a.href=shot;a.download='Mimi-'+id+'.png';a.click()}
}else{
const cv=root.querySelector('canvas')
let prev=-100
function preview(t){if(t-prev>=65){drawCover(cv,id,t*.001,level);prev=t}frame=requestAnimationFrame(preview)}
preview(0)
}
const start=root.querySelector('.arcprimary')
if(id===24){
 const key=store+'.cleared.'
 if(done&&passed&&puzzle)try{localStorage.setItem(key+level,'1')}catch{}
 const box=root.querySelector('.arcbox')
 box.classList.add('sweetbox')
 const row=document.createElement('div')
 row.className='mgroup'
 box.append(row)
 function button(parent,label,action){
  const el=document.createElement('button')
  el.className='arcsecondary';el.textContent=label;el.onclick=action;parent.append(el);return el
 }
 function choose(i){
  puzzle=!!i;endless=!puzzle;level=i||1;loadBest();screen()
 }
 function map(page){
  cancelAnimationFrame(frame)
  box.innerHTML='<div class="mgroup"></div><div class="sugarMap"></div>'
  const nav=box.firstChild,grid=box.lastChild
  button(nav,'←',()=>map(page-1)).disabled=!page
  const title=document.createElement('strong')
  title.textContent=(page*10+1)+' – '+(page*10+10)
  nav.append(title)
  button(nav,'→',()=>map(page+1)).disabled=page===9
  for(let i=page*10+1;i<=page*10+10;i++){
   const b=button(grid,i,()=>choose(i))
   b.ariaLabel='Bölüm '+i+' • '+stage(i).name
   if(i===level&&puzzle)b.classList.add('current')
   try{if(localStorage.getItem(key+i))b.classList.add('cleared')}catch{}
  }
  button(box,'Geri dön',()=>screen(done,message,score,passed))
 }
 if(puzzle)box.querySelector('.lv').textContent=level+' / 100 • '+stage(level).name
 button(row,'Bölüm seç',()=>map(Math.floor(((puzzle?level:tier(id))-1)/10)))
 button(row,puzzle?'Sonsuz':'Bölümlere dön',()=>choose(puzzle?0:tier(id)))
}
if(id===21){
 const mode=document.createElement('button');mode.className='arcsecondary';mode.textContent=puzzle?'Sonsuz':'Bölümler'
 mode.onclick=()=>{puzzle=!puzzle;endless=!puzzle;level=puzzle?tier(id):1;loadBest();screen()}
 start.after(mode)
 if(!done){
   const m=recipe(level)
   root.querySelector('p').textContent=puzzle?m.name+' • '+m.moves+' hamlede '+m.quota+' tatlı ve '+m.total+' kat temizle. '+m.tip+'.':'Seri yaparak çubuğu doldur ve rekorunu geliştir.'
 }
}
if((id===22||id===21&&puzzle)&&!done&&tier(id)>1){const pick=document.createElement('select');pick.className='arcsecondary';pick.ariaLabel='Bölüm seç';for(let i=1;i<=tier(id);i++)pick.add(new Option('Bölüm '+i,i));pick.value=level;pick.onchange=()=>{level=+pick.value;loadBest();screen()};start.before(pick)}
start.onclick=()=>{level=next;loadBest();play()};start.focus({preventScroll:true})
}
function play(){
reportStart(id)
stop();ended=false;shot=null;control=new AbortController()
duration=creative||endless||id===21||id===22||id===24?0:id===31?90+10*(level-1):puzzle?60+5*(level-1):45
let failed=false,done='',particles=[],hold=null
api.sound('tap')
root.className='playing';root.innerHTML=title+'<div class="arcbar"><div class="points">'+icon(creative?'heart':'star')+'<b>0</b></div>'+(creative?'<button class="finish">Bitir ✓</button>':'<span></span>')+'</div><div class="arena"><canvas width="720" height="960"></canvas></div><div class="hint"></div>'
controls()
if(creative||id===9)root.querySelector('.points').hidden=true
if(puzzle)root.querySelector('.arcbar').firstElementChild.insertAdjacentHTML('afterend','<strong class="lv">Sv. '+level+' / '+cap(id)+'</strong>')
const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),label=root.querySelector('b'),clock=root.querySelector('.arcbar span'),hint=root.querySelector('.hint')
let showLives
const g={...art(c),c,above:0,below:0,side:0,campaign:puzzle,level,t:0,score:0,best:Number(best)||0,tone:api.tone,pose:api.act,photo:api.photo,name:api.name,
 restoreScore(n){g.score=n;label.textContent=n;particles.length=0},
 add(n,x=180,y=180){
 g.score=Math.max(0,g.score+n);label.textContent=g.score
 if(n)particles.push({x,y,age:0,vx:0,vy:-52,n})
 },end(msg,won=true){failed=!won;done=msg||'Tur bitti!'},hint(str){hint.textContent=str},
 burst(x,y,color='#ffa833'){for(let j=0;j<9;j++)particles.push({x,y,age:0,vx:Math.sin(7*j)*75,vy:Math.cos(7*j)*75-45,color})}
}
if(endless)bank=()=>{if(!done&&g.score>+best)try{localStorage.setItem(store+((id===21||id===24)&&puzzle?'.map.':'.')+level,g.score)}catch{}}
if(creative)root.querySelector('.finish').onclick=()=>{if(instance.finish)instance.finish();else g.end('Harika oldu!')}
const signal=control.signal
// A single pixel scale preserves circles. The extra height is world space.
function fitView(){
 const box=canvas.getBoundingClientRect()
 if(!box.width||!box.height)return
 const padding=getComputedStyle(root)
 const top=parseFloat(padding.paddingTop),bottom=parseFloat(padding.paddingBottom)
 const wide=box.width/box.height>=1.25
 // World units stay square in both orientations. Allow a clear path for the HUD.
 const scale=Math.min((box.width-parseFloat(padding.paddingLeft)-parseFloat(padding.paddingRight))/360,
   (box.height-top-bottom-(wide?0:58))/480)
 if(scale<=0)return
 g.scale=scale
 const w=Math.max(720,Math.round(box.width*2/scale)),h=Math.max(960,Math.round(box.height*2/scale))
 const shift=Math.round(Math.min(h-960,Math.max(0,(h-960)/2+(top-bottom+(wide?0:54))/scale)))
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 g.above=shift/2;g.below=(h-960-shift)/2;g.side=(w-720)/4
 g.hudY=Math.min(0,(top+(wide?0:54))/scale-g.above)
 g.extraY=Math.max(0,g.below-(bottom+16)/scale)
 c.setTransform(2,0,0,2,2*g.side,shift);c.lineJoin=c.lineCap='round'
}
const active=new Set(),pressed=new Set()
const fullField=[1,2,3,4,5,6,7,8,9,10,11,12,13,23,24,28,29,30,31,40,41].includes(id)
const trace=[8,11,20,21,22,32,34].includes(id)
function cancelContact(pointer){
 if(instance?.cancel)instance.cancel(pointer)
 else if([5,7,9,32].includes(id))instance?.up?.(180,240,pointer)
}
function resetInput(){
 const held=hold
 hold=null
 for(const id of active)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 active.clear()
 for(const k of pressed)instance?.key?.(k,false)
 pressed.clear()
 if(instance?.blur)instance.blur()
 else if(held!=null)cancelContact(held)
}
let portrait=innerHeight>=innerWidth
function syncView(){
 const next=innerHeight>=innerWidth
 if(next!==portrait){resetInput();portrait=next}
 fitView()
}
window.addEventListener('blur',resetInput,{signal})
window.addEventListener('orientationchange',resetInput,{signal})
window.addEventListener('pageshow',syncView,{signal})
document.addEventListener('fullscreenchange',syncView,{signal})
document.addEventListener('visibilitychange',()=>document.hidden?resetInput():syncView(),{signal})
window.visualViewport?.addEventListener('resize',syncView,{signal})
const observer=new ResizeObserver(syncView)
observer.observe(canvas);signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
fitView()
instance=factory(id)(id,g)
function handle(e){
 if(ended||done||!instance||host.inert)return
 const type=e.type.slice(7),pid=e.pointerId
 if(type==='cancel'){
  if(active.delete(pid))cancelContact(pid)
  if(hold===pid)hold=null
  return
 }
 if(type!=='down'&&!active.has(pid)&&!(type==='move'&&e.pointerType==='mouse'&&hold==null&&!instance.multi))return
 const box=canvas.getBoundingClientRect()
 if(!box.width||!box.height)return
 const sx=canvas.width/(2*box.width),sy=canvas.height/(2*box.height)
 const raw=(e.clientX-box.left)*sx-g.side,y=(e.clientY-box.top)*sy-g.above
 const touch=e.pointerType==='touch'
 if(type==='down'){
  if(!fullField&&(raw<0||raw>=360||y<0||y>=480))return
  if(hold!=null&&!instance.multi){
   if(e.isPrimary===false&&canvas.hasPointerCapture(hold))return
   resetInput()
  }
  hold=pid;active.add(pid)
  try{canvas.setPointerCapture(pid)}catch{}
 }
 if(type==='up'){active.delete(pid);if(hold===pid)hold=null}
 // Keep the shape of quick curves between frames (notably fruit and star trails).
 if(trace&&type==='move'&&touch&&e.getCoalescedEvents){
  const samples=e.getCoalescedEvents()
  for(let i=0;i<samples.length-1;i++){
   const p=samples[i]
   instance.move?.(Math.max(0,Math.min(360,(p.clientX-box.left)*sx-g.side)),(p.clientY-box.top)*sy-g.above,pid,e.pointerType)
  }
 }
 instance[type]?.(Math.max(0,Math.min(360,raw)),y,pid,e.pointerType)
 if(e.cancelable)e.preventDefault()
}
canvas.addEventListener('lostpointercapture',e=>{
 if(!active.delete(e.pointerId))return
 if(hold===e.pointerId)hold=null
 cancelContact(e.pointerId)
},{signal})
for(let k of ['down','move','up','cancel'])canvas.addEventListener('pointer'+k,handle,{signal})
for(let k of ['keydown','keyup'])window.addEventListener(k,e=>{if(!e.repeat)instance?.key?.(e.code,k==='keydown');if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()},{signal})
window.addEventListener('keydown',e=>pressed.add(e.code),{signal})
window.addEventListener('keyup',e=>pressed.delete(e.code),{signal})
let prev=performance.now()
function loop(now){
if(ended)return
if(host.inert){prev=now;frame=requestAnimationFrame(loop);return}
let dt=document.hidden?0:Math.max(0,Math.min((now-prev)/1000,.18));prev=now
for(let left=dt;left>0&&!done;left-=.02){const step=Math.min(.02,left);g.t+=step;instance.update?.(step)}
c.save();c.clearRect(-g.side,-g.above,canvas.width/2,canvas.height/2);instance.draw();c.restore()
if(clock){
 const value=duration?Math.max(0,Math.ceil(duration-g.t))+' sn':g.counter??instance.status?.()??''
 if(clock.textContent!==value)clock.textContent=value
 if(duration&&g.t>=duration)done=done||'Süre doldu!'
}
if(g.lives!=null){showLives??=lifeMeter(clock);showLives(g.lives)}

for(let p of particles){
 p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt
 c.save();c.globalAlpha=Math.min(1,Math.max(0,1.5-p.age*2.5))
 if(p.n){g.round(p.x-17,p.y-13,34,26,12,'#fffcf5');g.text((p.n>0?'+':'')+p.n,p.x,p.y,16,p.n>0?'#318263':'#d04171')}
 else{p.vy+=180*dt;g.circle(p.x,p.y,3.2,p.color)}
 c.restore()
}
let expired=0;while(expired<particles.length&&particles[expired].age>=.6)expired++
if(expired)particles.splice(0,expired)
if(done){shot=instance.image?.();screen(true,done,g.score,puzzle?!failed&&done!=='Süre doldu!':creative||g.score>0);return}
frame=requestAnimationFrame(loop)
}
loop(prev)
}
screen()
return stop
}
function reportStart(id){
 window.dispatchEvent(new CustomEvent('mimi:start',{detail:id}))
}
