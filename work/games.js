import { icon, lifeMeter } from './icons.js';
import { art } from './art.js';
import { drawCover } from './covers.js';

const games = {
  catch: ['Kalp Yakalama','heart','Sepeti parmağınla veya fareyle kaydır. Altın kalpler iki puan. Bombalardan kaç, üç canın var!',24],
  berry: ['Çilek Toplama','eat','Kırmızı çileklere dokun. Yeşillerin olgunlaşmasını bekle. Bombalara dokunma, üç canın var!',22],
  cards: ['Rakun Hafızası','games','Aynı rozeti taşıyan rakunları en az hamleyle eşleştir.',0],
  rhythm: ['Rakun Dansı','dance','Halka küçülüp oka değdiğinde dokun. Yön tuşlarını da kullanabilirsin.',0],
  bubble: ['Balon Zinciri','toy','Sıra soldan sağa kaybolacak. Balonları aklında tuttuğun sırayla patlat. İki diziyi tamamla, sonraki seviyede bir balon daha gelsin!',0]
};
const faces = ['heart','eat','dance','toy','star','gifts'];
function shuffle(items){
  for(let n=items.length;n>1;n--){
    const i=Math.floor(Math.random()*n);
    [items[i],items[n-1]]=[items[n-1],items[i]];
  }
  return items;
}
const css=`
.miniPet{
  position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;
  padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  user-select:none;touch-action:none;pointer-events:auto;font-weight:900;line-height:1.2;
  color:#683c62;text-align:center;
  background:radial-gradient(circle,#fff8 2px,transparent 2.5px) 0 0 / 34px 34px,linear-gradient(#e4d3fa,#ffd8e7 60%,#ffeacd);
}
.miniPet[data-game="berry"]{background:linear-gradient(#bfeafa,#fff5d7 48%,#dbf3ab 48%,#9ad9a2)}
.miniPet[data-game="catch"],.miniPet[data-game="bubble"]{background:radial-gradient(circle,#fff8 2px,transparent 3px) 0 0 / 42px 42px,linear-gradient(#b7dcff,#f2d6fd 67%,#ffdbd7)}
.miniPet[data-game="rhythm"]{background:linear-gradient(#61237e44,transparent 40%,transparent 60%,#61237e66)}
.miniPet button{color:inherit;font:inherit;border:0;background:transparent;padding:0;touch-action:none;display:grid;place-items:center;position:relative;cursor:pointer;transition:transform .14s}
.miniPet button:active{transform:scale(.93)}
.miniPet button:focus-visible{outline:4px solid #7542b5;outline-offset:4px}
.miniPet svg{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 3px 1px #72356921)}
.miniPet .mp-close,.miniPet .mp-pill,.miniPet .mp-box{background:#fffbf6;border:3px solid #fff;box-shadow:0 4px 0 #edc4d5,0 8px 18px #76367825}
.miniPet .mp-box{width:min(100%,355px);max-height:100%;border-radius:36px;display:grid;justify-items:center;padding:clamp(12px,4vh,32px) 25px;gap:clamp(7px,2.5vh,20px);animation:mp-in .27s ease-out;overflow-y:auto;touch-action:pan-y}
.miniPet .mp-close{width:44px;height:44px;padding:8px;border-radius:50%}
.miniPet>.mp-close{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));z-index:3}
.miniPet .mp-box h2{font:inherit;font-size:clamp(22px,4.3vh,29px);margin:0}
.miniPet .mp-box p{font:inherit;font-weight:800;font-size:17px;line-height:1.45;margin:0}
.miniPet .mp-box b{color:#a33b72;font-size:15px;background:#ffebf1;border-radius:16px;padding:6px 15px}
.miniPet .mp-box .mp-start{font-size:19px;background:linear-gradient(#ff94ac,#ea4976);color:white;border-radius:22px;box-shadow:0 4px 0 #c83969,0 8px 14px #e697ab70,inset 0 2px 1px #fff7;padding:11px 28px;width:100%;text-shadow:0 1px 2px #ac365e}
.miniPet .mp-main{width:min(100%,600px);height:100%;min-height:0;display:flex;flex-direction:column;gap:clamp(8px,2vh,18px)}
.miniPet .mp-row{display:flex;gap:10px;justify-content:space-between;align-items:center;font-size:clamp(16px,3.3vh,22px)}
.miniPet .mp-pill{border-radius:24px;padding:6px 14px;display:flex;align-items:center;gap:7px;min-height:44px;font-variant-numeric:tabular-nums}
.miniPet .mp-pill svg{width:28px;height:28px}
.miniPet .mp-area{position:relative;flex:1;min-height:0;display:grid;place-items:center;container-type:size}
.miniPet .mp-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:clamp(7px,2cqmin,14px);width:min(96cqw,96cqh,460px);aspect-ratio:1}
.miniPet .mp-grid>button{border-radius:22%;min-height:0;min-width:0}
.miniPet .mp-grid svg{position:absolute;width:75%;height:75%}
.miniPet .mp-deck{width:min(96cqw,71cqh,385px);aspect-ratio:3/4}
.miniPet .mp-deck button{font-size:clamp(19px,8cqmin,40px);color:white;background:linear-gradient(140deg,#c895ff,#a274e5);border:3px solid white;box-shadow:0 5px #8656b655;text-shadow:0 3px #8556bc}
.miniPet .mp-deck button:after{content:"";position:absolute;inset:6%;border:2px dashed #fff6;border-radius:20%}
.miniPet .mp-deck .flip{background:#fffaf7;animation:mp-flip .22s}
.miniPet .mp-deck .paired{background:#d6fff0;border-color:#78caad;box-shadow:0 4px #7fd3bd}
.miniPet .mp-deck canvas{position:absolute;width:97%;height:97%;object-fit:contain}
.miniPet .mp-deck .paired canvas{animation:mp-float 1s ease-in-out infinite alternate}
.mp-intro{width:100%;height:auto;aspect-ratio:300/170;border-radius:18px}
@media(max-height:570px){.mp-intro{display:none}}
.miniPet .mp-deck .flip:after,.miniPet .mp-deck .paired:after{display:none}
.miniPet[data-game="berry"]{background:
radial-gradient(ellipse 6vw 2.5vh at 24% 12%,white 94%,transparent 100%),
radial-gradient(ellipse 4vw 4vh at 23% 10%,white 94%,transparent 100%),
radial-gradient(ellipse 5vh 5vh at 78% 11%,#fff9bc 90%,#fff9bc55 100%,transparent 124%),
radial-gradient(ellipse 95% 30% at 26% 51%,#a0dc8d 86%,transparent 87%),
radial-gradient(ellipse 88% 27% at 77% 43%,#85cfac 88%,transparent 89%),
linear-gradient(#9edffa,#fff7d6 37%,#a1dc8d 37%,#6cc79a)}
.miniPet .mp-garden{position:relative;padding:3%;border-radius:12%;background:radial-gradient(ellipse at 50% 24%,#dcf39c,#b1e17e 76%);box-shadow:inset 0 6px 0 #eeffbd,0 6px 0 #79b967,0 11px 0 #5ba564,0 18px 22px #37774b60}
.miniPet .mp-garden button{background:radial-gradient(ellipse 65% 29% at 50% 74%,#693c3e 18%,#9b5b44 46%,#bd7753 48%,#e9a06e 57%,#f9c583 59%,#97c964 62%,#80b955 68%,transparent 70%)}
.miniPet .mp-garden button:before,.miniPet .mp-garden button:after{content:"";position:absolute;bottom:26%;left:8%;width:24%;height:14%;border-radius:12% 85% 20% 86%;transform:rotate(19deg);background:linear-gradient(white -80%,#77c851 45%,#469648);box-shadow:0 2px #439054}
.miniPet .mp-garden button:after{left:auto;right:8%;transform:scaleX(-1) rotate(23deg)}
.miniPet .mp-garden svg{bottom:21%;height:68%;width:68%;animation:mp-in .22s ease-out;transform-origin:50% 90%}
.miniPet .mp-garden .bud svg{filter:hue-rotate(100deg) saturate(.65);transform:scale(.7)}
.miniPet .mp-sky{overflow:hidden;border-radius:30px;border:3px solid #fffb;background:radial-gradient(ellipse 23% 12% at 30% 100%,#fff9 70%,transparent 72%),radial-gradient(ellipse 40% 18% at 5% 102%,#fff9 70%,transparent 72%),radial-gradient(ellipse 35% 20% at 88% 106%,#fff9 70%,transparent 72%),#fff2;cursor:ew-resize}
.miniPet .mp-fall,.miniPet .mp-basket{position:absolute;width:clamp(35px,11cqw,62px);aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none}
.miniPet .mp-basket{width:24%;aspect-ratio:1.5;bottom:0;transform:translateX(-50%)}
.miniPet .mp-gold svg{filter:hue-rotate(65deg) saturate(1.6) brightness(1.27) drop-shadow(0 0 6px white)}
.miniPet .mp-pattern{display:flex;align-self:center;align-items:center;gap:4px;background:#fff9;padding:7px 9px;border-radius:50px}
.miniPet .mp-pattern span{width:min(8.6vw,7vh,48px);aspect-ratio:1;border-radius:50%;background:#ffffff73;display:grid;place-items:center;transition:opacity .2s}
.miniPet .mp-pattern span.past{background:#bbffe8}.miniPet .mp-pattern span svg{width:90%;height:90%}.miniPet .mp-pool button:disabled{opacity:.64}.miniPet .mp-lifes{font-size:16px;color:#dd396e;font-weight:900;white-space:nowrap}
.miniPet .mp-pattern span.next{background:white;box-shadow:0 0 0 3px #ec588a}
.miniPet .mp-pool button{border-radius:50%;background:radial-gradient(ellipse 14% 8% at 32% 16%,white 50%,transparent 74%),radial-gradient(circle at 50% 42%,#fff9 30%,#9ad7ff77 51%,#9ee7fb 64%,#f8ddff 70%);border:2px solid #fffd;box-shadow:0 6px 12px #7064a92a,inset 0 -5px 10px #fff9;animation:mp-float 2s ease-in-out infinite alternate}
.miniPet .mp-pool button:nth-child(2n){animation-delay:-1.1s}
.miniPet .mp-pool svg{width:60%;height:60%;animation:mp-in .26s}
.miniPet .mp-pads{display:flex;width:min(100%,470px);gap:5%;justify-content:center;align-self:end;padding-bottom:1vh}
.miniPet .mp-pads button{width:19%;aspect-ratio:1;border-radius:50%;background:#fff7fc;border:3px solid white;box-shadow:0 4px 0 #8b558c77,0 6px 14px #73347b30;color:#896597}
.miniPet .mp-pads svg{position:absolute;width:76%;height:76%}
.miniPet .mp-pads .cue{background:#fc5c8a;color:white;box-shadow:0 0 15px 8px #ffc3d7}
.miniPet .mp-pads .cue:before{content:"";pointer-events:none;position:absolute;inset:-7px;border-radius:50%;border:4px solid #fff;transform:scale(var(--ring));box-shadow:0 0 6px #f12886}
.miniPet .mp-pads .go{background:#258f85;box-shadow:0 0 0 7px #88ffcc}
.miniPet .mp-pop{position:absolute;z-index:4;pointer-events:none;color:#903964;font-size:clamp(18px,3.5vh,26px);background:#fff;padding:4px 10px;border-radius:24px;box-shadow:0 4px 8px #823b8122;animation:mp-pop .74s forwards}
@keyframes mp-pop{from{transform:translate(-50%,-40%) scale(.75)}30%{transform:translate(-50%,-80%) scale(1.07)}to{opacity:0;transform:translate(-50%,-150%)}}
@keyframes mp-in{from{opacity:.3;transform:translateY(9px) scale(.83)}70%{transform:scale(1.04)}}
@keyframes mp-float{from{transform:translateY(-3%)}to{transform:translateY(3%)}}
@keyframes mp-flip{from{transform:rotateY(85deg)}}
@container (aspect-ratio > 1.3){
  .miniPet .mp-deck{grid-template-columns:repeat(4,1fr);width:min(96cqw,125cqh,520px);aspect-ratio:4/3}
}
@media (max-height:480px){
  .miniPet .mp-box{padding:10px 19px;gap:9px}
  .miniPet .mp-box p{font-size:14px}
  .miniPet .mp-box .mp-start{font-size:16px;padding:6px 12px}
  .miniPet .mp-pads{width:min(85%,290px)}
}
`;
const basket='<svg viewBox="0 0 120 80"><path d="M20 42Q60 -34 100 42" stroke="#ae6549" fill="none" stroke-width="9"/><path d="M8 32H112L104 65Q102 74 93 74H27Q18 74 16 65Z" fill="#ffc57e" stroke="#b86b4c" stroke-width="4"/><path d="M30 42l5 25m13-25v25m24-25v25m18-25-5 25M17 55h86" stroke="#e49959" stroke-width="6"/><rect x="5" y="28" width="110" height="13" rx="6" fill="#ffe8a8" stroke="#b86b4c" stroke-width="4"/><path d="M60 63C29 45 49 33 60 45C71 33 91 45 60 63Z" fill="#ff7497" stroke="#fff" stroke-width="3"/></svg>';
export function startGame(key,host,api){
  const [name,logo,help,limit]=games[key];
  const previous=host.style.background;
  let lives=3
  const sequence=key==='bubble',risk=key==='berry'||key==='catch'
  const bomb='<svg viewBox="0 0 60 60"><path d="M32 22Q29 4 47 10" fill="none" stroke="#502f45" stroke-width="5"/><circle cx="48" cy="10" r="8" fill="#ffb134" stroke="#ff545b" stroke-width="4"/><circle cx="28" cy="35" r="21" fill="#382b4f" stroke="#ff5679" stroke-width="4"/><path d="M28 23V36M28 44V45" stroke="white" stroke-width="6" stroke-linecap="round"/></svg>'
  let level=api.level,store,best,pairs
  function refresh(){
    store='kucuk-mimi.score.'+(sequence||risk?'new.':'')+key+'.'+level
    pairs=[3,5,6,8,10][level-1]
    best=null
    try{const val=localStorage.getItem(store);if(val!==null)best=Number(val);if(key!=='cards'&&!sequence)for(let i=2;i<=5;i++){const v=localStorage.getItem(store.slice(0,-1)+i);if(+v>+best)best=+v}}catch{}
  }
  refresh()
  host.innerHTML='<style>'+css+'</style><div class="miniPet"></div>';
  const root=host.lastElementChild;
  root.dataset.game=key;
  if(key==='rhythm')host.style.background='transparent';
  const close='<button type="button" aria-label="Oyunlara dön" class="mp-close">'+icon('close')+'</button>';
  const get=sel=>root.querySelector(sel);
  const memory=key==='cards';
  const format=x=>x+(memory?' hamle':' puan');
  let showLives,points,clock,field,hud,frame,control,time,update;
  function stop(){cancelAnimationFrame(frame);control?.abort()}
  function box(done){
    stop();
    const next=done&&(memory||sequence&&lives>0)?api.advance(level):level
    const record=done && (best===null || (memory? points<best:points>best));
    if(record){
      best=points;
      try{localStorage.setItem(store, String(best))}catch{}
    }
    if(key==='rhythm')api.act('idle');if(done)api.sound(lives?'win':'miss');
    const headline=done?(!lives?'Canların bitti':sequence?'Zincir tamamlandı!':memory?'Hepsini buldun!':points===0?'Bir tur daha?':record?'Yeni rekor!':'Harika!'):name;
    root.innerHTML=close+'<div class="mp-box"><div style="width:min(12vh,98px);aspect-ratio:1">'+icon(done?'star':logo)+'</div><h2>'+headline+'</h2><p>'+(done?name+' · '+format(points):help)+'</p>'+(best===null?'':'<b>En iyi skor · '+format(best)+'</b>')+'<button class="mp-start">'+(done?'Tekrar oyna':'Başla')+'</button>'+(done?'<button class="mp-back">Oyunlara dön</button>':'')+'</div>';
    const preview=document.createElement('canvas');
    preview.width=540;preview.height=306;preview.className='mp-intro';
    get('.mp-box').firstElementChild.replaceWith(preview);
    if(sequence)preview.insertAdjacentHTML("afterend",'<strong class="lv">Seviye '+level+' / 6 · '+(level+2)+' balon</strong>')
    if(memory)preview.insertAdjacentHTML('afterend','<strong class="lv">Seviye '+level+' / 5'+(memory?' · '+pairs*2+' kart':'')+'</strong>')
    if(done&&next>level)get('.mp-start').textContent='Seviye '+next+' →'+(memory?'  ·  '+[6,10,12,16,20][next-1]+' kart':'')
    let before=0
    const draw=t=>{
      if(t-before>=75||!before){drawCover(preview,({cards:16,rhythm:33,catch:37,berry:38,bubble:39})[key],t*.001);before=t}
      frame=requestAnimationFrame(draw)
    }
    draw(0)
    get('.mp-close').onclick=api.exit;
    if(done)get('.mp-back').onclick=api.exit;
    get('.mp-start').onclick=()=>{level=next;refresh();play()};
    get('.mp-start').focus({preventScroll:true});
  }
  function pop(value,x,y){
    const label=document.createElement('div');
    label.className='mp-pop'; label.textContent=value;
    label.style.left=Math.max(10, Math.min(90,x))+'%';
    label.style.top=Math.max(12,y)+'%';
    field.append(label);
    label.onanimationend=()=>label.remove();
  }
  function add(n,x,y,label){
    api.sound(n>0?'pop':'miss');
    points=Math.max(0,points+n);
    hud.textContent=points;
    pop(label||(n>0?'+'+n:n),x,y);
  }
  function buttons(className,count){
    field.innerHTML='<div class="'+className+'">'+'<button></button>'.repeat(count)+'</div>';
    return [...field.querySelectorAll('button')];
  }
  function coords(el){
    const a=el.getBoundingClientRect(), b=field.getBoundingClientRect();
    return [(a.x+a.width*.5-b.x)*100/b.width,(a.y+a.height*.5-b.y)*100/b.height];
  }
  function play(){
    api.onPlay?.()
    stop();
    api.sound('tap');
    lives=3;points=time=0;control=new AbortController();
    root.innerHTML='<div class="mp-main"><div class="mp-row"><div class="mp-pill">'+icon(logo)+'<span>0</span></div><div class="mp-pill mp-clock"></div>'+close+'</div><div class="mp-area"></div></div>';
    hud=get('.mp-pill span');clock=get('.mp-clock');field=get('.mp-area');
    if(risk||sequence){showLives=lifeMeter(clock);showLives(lives)}
    if(memory||sequence)clock.insertAdjacentHTML('beforebegin','<strong class="lv">Sv. '+level+'</strong>')
    get('.mp-close').onclick=api.exit;
    update={berry,cards,catch:catchHearts,rhythm,bubble}[key]();
    let then=performance.now();
    function tick(now){
      if(host.inert){then=now;frame=requestAnimationFrame(tick);return}
      const dt=document.hidden?0:Math.max(0,Math.min((now-then)/1000,.18));
      time+=dt;then=now;
      if(limit)clock.textContent=Math.max(0,Math.ceil(limit-time))+' sn';
      if((limit && time>=limit)||update(dt)||risk&&!lives){box(true);return}
      frame=requestAnimationFrame(tick);
    }
    tick(then);
  }
  function catchHearts(){
    field.classList.add('mp-sky');
    field.innerHTML='<div class="mp-basket">'+basket+'</div>';
    const bin=get('.mp-basket');
    let x=50,next=.2,hearts=[],count=0,dir=0;
    const move=e=>{
      const box=field.getBoundingClientRect();
      x=(e.clientX-box.left)/box.width*100;
    };
    field.onpointermove=move;
    field.onpointerdown=e=>{try{field.setPointerCapture(e.pointerId)}catch{}move(e)}
    window.addEventListener('blur',()=>{dir=0},{signal:control.signal})
    window.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft')dir=-1;
      if(e.key==='ArrowRight')dir=1;
    },{signal:control.signal});
    window.addEventListener('keyup',()=>dir=0,{signal:control.signal});
    return dt=>{
      x=Math.max(12,Math.min(88,x+dir*dt*98));
      bin.style.left=x+'%';
      if(time>=next && time<limit-2){
        const left=8+Math.random()*84,danger=++count%5===4,gold=count%5===0;
        const node=document.createElement('div');
        node.className='mp-fall'+(gold?' mp-gold':'');
        node.innerHTML=danger?bomb:icon('heart');node.style.left=left+'%';
        field.append(node);
        hearts.push({node,left,gold,danger,y:-7,speed:32+time*1.13+5*(level-1)});
        next=time+Math.max(.34,.85-time*.015-(level-1)*.068);
      }
      const line=100-58*bin.offsetHeight/field.clientHeight;
      hearts=hearts.filter(h=>{
        h.y+=h.speed*dt;
        h.node.style.top=h.y+'%';
        if(h.y<line-3)return true;
        if(h.y<line+8 && Math.abs(x-h.left)<14){
          if(h.danger){showLives(--lives);add(-1,h.left,line,'−1 ♥')}else add(h.gold?2:1,h.left,line);
        }else if(h.y<115)return true;
        h.node.remove();return false;
      });
    };
  }
  function berry(){
    const plants=buttons('mp-grid mp-garden',9);
    let next=0,spawn=0;
    function clear(el){el.className='';el.innerHTML='';el.ariaLabel='Boş yuva'}
    plants.forEach(el=>{
      clear(el);
      el.onclick=()=>{
        if(!el.className)return;
        if(el.className==='bomb'){showLives(--lives);add(-1,...coords(el),'−1 ♥')}
        else add(el.className==='ripe'?1:-1,...coords(el));
        clear(el);
      };
    });
    return ()=>{
      if(time>=next){
        const el=shuffle(plants.filter(b=>!b.className))[0];
        if(el&&++spawn%6===4){el.className='bomb';el.born=time;el.innerHTML=bomb;el.ariaLabel='Bomba'}else if(el){
          el.ariaLabel='Yeşil çilek';
          el.innerHTML=icon('eat');el.className='bud';el.born=time;
        }
        next=time+Math.max(.31,.76-time*.014-.045*(level-1));
      }
      plants.forEach(el=>{
        if(!el.className)return;
        const age=time-el.born;
        if(el.className==='bomb'){if(age>1.5)clear(el);return}
        if(age>2.5-time*.033-.136*(level-1))clear(el);
        else if(age>.57 && el.className!=='ripe'){el.className='ripe';el.ariaLabel='Olgun çilek'}
      });
    };
  }
  function cards(){
    let first=null,second=null,matched=0,unlock=0;
    clock.textContent='0 / '+pairs;
    const badges=['heart','berry','leaf','ball','star','flower','fish','cookie','gem','carrot']
    const deck=badges.slice(0,pairs)
    const order=shuffle([...deck,...deck]);
    buttons('mp-grid mp-deck pack'+level,pairs*2).forEach((el,i)=>{
      el.dataset.face=order[i];el.textContent='?';el.ariaLabel='Kart '+(i+1);
      el.onclick=()=>{
        if(second||el.className)return;
        const index=badges.indexOf(order[i]),cv=document.createElement('canvas')
        cv.width=cv.height=208;el.replaceChildren(cv)
        const ink=art(cv.getContext('2d'))
        ink.round(0,0,208,208,38,['#ffd0de','#d1f2c6','#f0d7ff','#ffd6af','#fff5c3','#c6efff','#c2f1e2','#ecd2bb','#d4dfff','#ffe4b2'][index])
        ink.pet(89,95,160,['happy','wink','wow','happy','sleep','wink'][index%6])
        ink.circle(146,147,56,'white')
        ink.item(order[i],146,147,100)
        el.className='flip';api.tone(330*Math.pow(2,index/6),.19,'triangle')
        if(!first){first=el;return}
        second=el;hud.textContent=++points;
        unlock=time+(first.dataset.face===second.dataset.face ? .32 : .77);
      };
    });
    return ()=>{
      if(second && time>=unlock){
        if(first.dataset.face===second.dataset.face){
          api.sound('pop');first.className=second.className='paired';
          clock.textContent=(++matched)+' / '+pairs;
        }else{
          api.sound('miss');first.className=second.className='';
          first.textContent=second.textContent='?';
        }
        first=second=null;
      }
      return matched===pairs && time>unlock+.58;
    };
  }
function bubble(){
    const pattern=document.createElement('div'),status=document.createElement('div')
    pattern.className='mp-pattern';status.style.cssText='text-align:center;font-weight:900;font-size:16px'
    field.before(status,pattern)
    const pool=buttons('mp-grid mp-pool',9),symbols=faces.slice(0,level>=3?6:5)
    const labels=['Kalp','Çilek','Nota','Top','Yıldız','Hediye']
    let chain,index,start,mode,round=1,until,hidden
    function roll(retry=false){
      mode='watch';index=hidden=0;start=time
      if(!retry){
        chain=[]
        while(chain.length<level+2)chain.push(shuffle(symbols.filter(s=>s!==chain.at(-1)))[0])
        const layout=shuffle([...symbols,...symbols.slice(0,9-symbols.length)])
        pool.forEach((el,i)=>{el.dataset.face=layout[i];el.ariaLabel=labels[faces.indexOf(layout[i])];el.innerHTML=icon(layout[i])})
      }
      pattern.innerHTML=chain.map(s=>'<span>'+icon(s)+'</span>').join('')
      status.textContent=round+'/2  •  İzle'
      showLives(lives)
      pool.forEach(el=>el.disabled=true)
    }
    roll()
    pool.forEach(el=>el.onclick=()=>{
      if(mode!=='play')return
      if(el.dataset.face!==chain[index]){
        lives--;showLives(lives);mode='retry';until=time+.86
        status.textContent=lives?'Bir daha izle':'Canın kalmadı'
        api.sound('miss');pattern.children[index].textContent='×';return
      }
      const node=pattern.children[index]
      node.innerHTML=icon(chain[index++]);node.style.opacity=1;node.className='past'
      api.tone(380+index*64,.12,'sine',610+index*64)
      if(index===chain.length){
        add(chain.length+lives,...coords(el));mode='won';until=time+.75;status.textContent='Tam isabet!'
      }else pattern.children[index].className='next'
    })
    return ()=>{
      if(mode==='watch'){
        const n=Math.min(chain.length,Math.max(0,1+Math.floor((time-start-1.8)/.36)))
        while(hidden<n){const node=pattern.children[hidden++];node.innerHTML='';node.style.opacity=.65}
        if(hidden===chain.length){
          status.textContent=round+'/2  •  Sıra sende'
          mode='play';pattern.children[0].className='next';pool.forEach(el=>el.disabled=false)
          api.tone(672,.15)
        }
      }else if(time>=until&&mode==='retry'){if(!lives)return true;roll(true)}
      else if(time>=until&&mode==='won'){if(round===2)return true;round++;roll()}
    }
  }

  function rhythm(){
    const pads=buttons('mp-pads',4);
    const names=['Sol','Yukarı','Aşağı','Sağ'];
    let index=-1,beat=-1,used=false,phase=0;
    const beats=18+(level-1)*2
    function tap(i){
      if(used||index<0)return;
      used=true;
      const offset=Math.abs(phase-beat-.69);
      const score=i!==index||offset>.31-(level-1)*.025-beat*.002?0:offset<.125?2:1;
      add(score,50,13,score===2?'Süper! +2':score?'+1':i!==index?'Diğer yön!':phase-beat>.69?'Biraz geç!':'Biraz erken!');
      pads[index].className='';
    }
    pads.forEach((el,i)=>{
      el.ariaLabel=names[i];el.innerHTML='<svg viewBox="0 0 64 64"><path transform="rotate('+[270,0,180,90][i]+' 32 32)" d="M32 53V11M13 30L32 11L51 30" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      el.onpointerdown=e=>{e.preventDefault();tap(i)};
      el.onclick=e=>{if(!e.detail)tap(i)};
    });
    window.addEventListener('keydown',e=>{
      const k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);
      if(k!==-1&&!e.repeat){e.preventDefault();tap(k)}
    },{signal:control.signal});
    return dt=>{
      phase+=dt*1.25
      if(phase>=beats)return true;
      if(Math.floor(phase)!==beat){
        if(index!==-1)pads[index].className='';
        beat=Math.floor(phase);
        if(beat===0||beat===16)api.act('dance')
        used=false;index=shuffle([0,1,2,3].filter(i=>i!==index))[0];
        clock.textContent=(beat+1)+' / '+beats;
      }
      if(!used){
        const elapsed=phase-beat;
        pads[index].className=Math.abs(elapsed-.69)<=.31-(level-1)*.025-beat*.002?'cue go':'cue';
        pads[index].style.setProperty('--ring',Math.max(1,1.65-elapsed*.94));
      }
    };
  }
  box(false);
  return ()=>{stop();host.style.background=previous;host.replaceChildren()};
}
