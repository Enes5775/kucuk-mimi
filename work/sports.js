import {fish} from './fish'
// All physics use game-space units, independent of CSS size or device scale.
export const help={
  11:'Süre sınırı yok. Meyveleri kaydırarak kes, siyah bombalardan kaç. Meyve kaçırmak veya bomba kesmek can götürür. Üç canın bitene kadar devam et!',
  12:'Balonları kaçmadan patlat, siyah bombalara dokunma! Üç canın var. Yıldızlı balonlar üç puan!',
  13:'Mimi’yi sürükle veya oklarla yüzdür. Küçükleri ye, ünlemlilerden kaç. İnci beş saniye korur ve küçük balıkları çeker. Büyüyerek yedi denizi keşfet!',
  23:'Dokun ve hediyeyi bırak. Taşan her parça kesilir. Kulenin yanına üç kez düşürmeden ne kadar yükselebilirsin?',
  24:'Dokunarak başlat, yastığı kaydırarak topu sektir. Yıldızlar komşu şekerleri de kırar. Her dalgada top biraz daha hızlanır!',
  28:'Sahaya basılı tut ve noktalı çizgiyle nişan al. Hareketli çemberi hedefle, atış için bırak.',
  29:'Kalede boş bir köşeye basılı tut. Rakip kaleci uzaklaştığında bırakarak şut çek.',
  30:'Mimi’yi kendi sahanda sağa sola sürükle. Topun altına girince Mimi sıçrar. Topu rakibin sahasına düşür!',
  31:'Beyaz toptan geriye doğru çekip bırak. Çizgi nişan yönünü, çekiş mesafesi gücü gösterir. Tüm renkli topları ceplere gönder.'
}
const tau=Math.PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs,
  clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rand=(a,b)=>a+Math.random()*(b-a),
  dist=(x,y)=>Math.hypot(x,y),pick=a=>a[Math.floor(rand(0,a.length))],
  colors=['#ff6587','#a386ef','#4ec7c2','#ffa54d','#609ded','#ec73b6']
// Replay level changes the starting challenge. Tempo ramps smoothly within a round.
const tier=g=>clamp((g.level||1)-1,0,4)
const pace=g=>clamp(g.t/43,0,1)
function path(c,pts,col,w=2,fill=false){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(fill){c.fillStyle=col;c.fill()}
  else{c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.lineWidth=w;c.stroke()}
}
function oval(c,x,y,w,h,col,rot=0){
  c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fillStyle=col;c.fill()
}
function cap(g,x,y,txt,w=120){
  g.round(x-w/2,y-14,w,28,14,'#ffffffdb','#fff',1.8)
  g.text(txt,x,y,14)
}
function orb(g,x,y,r,col){
  const c=g.c, grad=c.createRadialGradient(x-r*.26,y-r*.35,r*.1,x,y,r)
  grad.addColorStop(0,'#fff9');grad.addColorStop(.55,'#fff0');grad.addColorStop(1,'#54114242')
  g.circle(x,y,r,col);g.circle(x,y,r,grad)
  oval(c,x-r*.36,y-r*.53,r*.22,r*.11,'#ffffffce',-.58)
}
function tapKey(down){return (k,b)=>{if(b&&(k==='Space'||k==='Enter'))down()}}
function slideKey(key,pressed,controls){
  if(key==='ArrowLeft')controls.l=pressed
  if(key==='ArrowRight')controls.r=pressed
}
export function sports(id,g){
  return ({11:slice,12:party,13:fish,23:tower,24:bricks,28:hoops,29:penalty,30:volley,31:pool})[id](g)
}

function hazard(g,x,y,r,balloon=false){
  const c=g.c
  c.save();c.translate(x,y);c.scale(r/30,r/30)
  g.path('M0 -27Q-4 -48 12 -39',null,'#593554',4)
  g.item('star',13,-40,12+4*sin(g.t*21),g.t*8)
  g.round(-8,-34,16,9,3,'#dd4555')
  if(balloon)c.scale(1,1.18)
  g.circle(0,0,31,'#ff5b51','#fff1b5',2)
  orb(g,0,0,28,'#302137')
  for(const d of [-1,1])path(c,[-10,10*d,10,-10*d],'#ffcf7a',6)
  c.restore()
}
function chances(g){
  let lives=3,flash=0
  return {
    miss(x,y,bomb=false){
      if(!lives||(!bomb&&flash>g.t))return
      flash=g.t+.54
      g.tone(bomb?140:310,.27,'triangle',62)
      g.burst(x,clamp(y,23,452),bomb?'#ff9f24':'#fd4269')
      if(!--lives)g.end('Mimi ile bir tur daha?')
    },
    draw(){
      if(flash>g.t){
        g.c.fillStyle='rgba(255,69,85,'+(flash-g.t)*.45+')'
        g.c.fillRect(0,0,360,480)
      }
      g.round(124,8,112,33,17,'#ffffffbb')
      for(let i=0;i<3;i++){
        g.c.globalAlpha=i<lives?1:.22
        g.item('heart',147+33*i,24,25)
      }
      g.c.globalAlpha=1
    },
    get hurt(){return flash>g.t}
  }
}

function slice(g){
  const c=g.c,trail=[],fruit=[],halves=[],juice=[],life=chances(g)
  let finger=null,n=0,next=0,combo=0,last=-1,sliced=0,bombAt=2+Math.floor(rand(0,3))
  const taste={berry:'#ed4075',melon:'#ff617c',apple:'#ff5349',orange:'#ffb13a',kiwi:'#abe455',plum:'#ba75ee',lemon:'#ffe673'}
  let double=0,frost=0,serial=0
  g.hint('Tek çizgiyle birkaç meyveyi birden kes!')
  function swipe(x,y){
    if(!finger)return
    const prev=finger,dx=x-prev.x,dy=y-prev.y,len=dist(dx,dy)
    if(len<2)return
    finger={x,y,t:g.t}
    if(!trail.length)trail.push({...prev,t:g.t})
    trail.push(finger)
    // Resolve collisions in gesture order even on sparse touch events.
    const hit=[]
    for(const f of fruit){
      if(f.cut||f.y>496)continue
      const u=clamp(((f.x-prev.x)*dx+(f.y-prev.y)*dy)/(len*len),0,1)
      if(dist(f.x-prev.x-u*dx,f.y-prev.y-u*dy)<=f.r*(f.bomb?.92:1.04))hit.push({u,f})
    }
    for(const {f} of hit.sort((a,b)=>a.u-b.u)){
      f.cut=true
      if(f.bomb){combo=0;life.miss(f.x,f.y,true);g.burst(f.x,f.y,'#403349');continue}
      sliced++
      const a=Math.atan2(dy,dx)
      combo=g.t-last<.46?combo+1:1;last=g.t
      if(f.special==='gold'){double=6;g.burst(f.x,f.y,'#ffdf39')}
      if(f.special==='ice'){frost=4;g.burst(f.x,f.y,'#8affff')}
      g.add(Math.min(6,combo)*(double?2:1),f.x,f.y)
      g.tone(245+Math.min(6,combo)*72,.14,'triangle',875+combo*90)
      g.tone(465,.065,'sine',150)
      if(combo>=2)g.hint('Tek hamlede '+combo+' meyve!')
      for(let i=0;i<17;i++){
        const d=a+rand(-1,1)+(i%2?Math.PI:0),v=rand(75,360)
        juice.push({x:f.x,y:f.y,vx:v*cos(d),vy:v*sin(d)-85,col:i%4?f.col:'#fff8a6',r:rand(1.7,5.2),life:rand(.27,.72)})
      }
      for(const sign of [-1,1])halves.push({...f,a,sign,vx:f.vx-145*sign*sin(a),vy:f.vy*.32-105+sign*145*cos(a),life:.86})
    }
  }
  function whole(f){
    if(f.special){
      const col=f.special==='gold'?'#ffce34':'#56e5ff'
      g.circle(0,0,f.r+6,col+'55',col,3)
      orb(g,0,0,f.r,col)
      if(f.special==='gold')g.text('×2',0,0,20,'#874023')
      else for(let i=0;i<6;i++){c.rotate(Math.PI/3);g.path('M0 0V-18M-5 -14L0 -9L5 -14',null,'white',3)}
      return
    }
    if(['kiwi','plum','lemon'].includes(f.kind)){
      c.save();c.rotate(f.ang)
      const r=f.r
      if(f.kind==='lemon')c.scale(1.09,.86)
      orb(g,0,0,r,f.col)
      if(f.kind==='kiwi'){
        g.circle(0,0,r*.89,'#ace755','#997546',4);g.circle(0,0,8,'#fffed0')
        for(let i=0;i<12;i++){c.rotate(Math.PI/6);oval(c,0,-13,1.4,2.5,'#473146')}
      }else{
        g.item('leaf',6,-r+1,23)
        oval(c,-r*.46,-r*.4,6,3,'#ffffffac',-.6)
      }
      c.restore();return
    }
    if(f.kind!=='melon'){g.item(f.kind,0,0,2.28*f.r,f.ang);return}
    c.save();c.rotate(f.ang);c.scale(f.r/30,f.r/30)
    orb(g,0,0,30,'#69d676')
    g.path('M-4 -27Q-29 0 -4 27 M4 -27Q29 0 4 27 M0 -28V28',null,'#248e67',4)
    oval(c,-15,-17,7,3,'#ffffffaa',-.68);c.restore()
  }
  return {
    status:()=>frost?'Buz • Yavaş çekim':double?'Altın • ×2':sliced+' meyve',
    down(x,y){finger={x,y,t:g.t};trail.length=combo=0},move:swipe,up(x,y){swipe(x,y);finger=null},
    update(dt){
      double=Math.max(0,double-dt);frost=Math.max(0,frost-dt)
      if(frost){next+=dt*.45;dt*=.55}
      if(g.t>=next){
        const tempo=1-Math.exp(-sliced/65),speed=1+.37*tempo
        const count=2+(++n%(tempo>.46?2:3)===0?1:0)
        const bomb=n===bombAt?Math.floor(rand(0,count+1)):-1
        if(bomb>=0)bombAt+=tempo<.45?2+Math.floor(rand(0,3)):1+Math.floor(rand(0,3))
        const total=count+(bomb>=0?1:0)
        for(let i=0;i<total;i++){
          const x=(i+.5)*360/total+rand(-7,7)
          const kind=pick(Object.keys(taste))
          const special=i!==bomb&&++serial%9===0?(serial%18?'gold':'ice'):null
          const gravity=840*speed*speed,y=525+rand(0,50)
          fruit.push({kind,special,bomb:i===bomb,col:taste[kind],x,y,vx:((180-x)*.1+rand(-16,16))*speed,vy:-Math.sqrt(2*gravity*(y-rand(88,240))),gravity,r:kind==='melon'?32:rand(25,30),spin:rand(-2,2),ang:0})
        }
        next=g.t+1.9-.84*tempo
        g.tone(181,.13,'sine',398)
      }
      for(const arr of [fruit,halves,juice])for(let i=arr.length-1;i>=0;i--){
        const f=arr[i]
        f.x+=f.vx*dt;f.vy+=(f.gravity||580)*dt;f.y+=f.vy*dt
        if(arr===fruit)f.ang+=f.spin*dt
        else f.life-=dt
        if(arr===fruit&&!f.cut&&!f.bomb&&f.y>512&&f.vy>0)life.miss(f.x,450)
        if(arr===fruit&&f.cut||f.life<=0||f.y>512&&f.vy>0)arr.splice(i,1)
      }
      while(trail.length&&trail[0].t<g.t-.15)trail.shift()
      if(combo>1&&g.t-last>.94){g.hint('Meyveleri kes, bombalara dokunma!');combo=0}
    },
    draw(){
      g.sky('garden')
      g.pet(45,431+sin(g.t*2)*4,70,life.hurt?'sad':g.t-last<.5?'wow':'happy')
      g.round(-10,451,380,50,10,'#d98666');g.round(-10,451,380,10,6,'#ffca8b')
      for(const p of juice)oval(c,p.x,p.y,p.r*Math.min(1,p.life*5),p.r*.58,p.col,Math.atan2(p.vy,p.vx))
      for(const f of halves){
        const r=f.r
        c.save();c.globalAlpha=Math.min(1,f.life*3);c.translate(f.x,f.y);c.rotate(f.a+f.sign*(.86-f.life)*2)
        c.save();c.beginPath();c.rect(-45,0,90,45*f.sign);c.clip()
        whole({...f,ang:f.ang-f.a});c.restore()
        oval(c,0,0,r*.91,6,'#fff2bd')
        oval(c,0,0,r*.79,4.5,f.kind==='apple'?'#ffd886':f.col)
        for(let i=-1;i<=1;i++)oval(c,i*r*.42,0,2,1.25,f.kind==='melon'||f.kind==='apple'?'#673140':'#fff9d3')
        c.restore()
      }
      for(const f of fruit)if(!f.cut){
        if(f.bomb)hazard(g,f.x,f.y,f.r)
        else{c.save();c.translate(f.x,f.y);whole(f);c.restore()}
      }
      for(let i=1;i<trail.length;i++){
        const a=trail[i-1],b=trail[i],pts=[a.x,a.y,b.x,b.y],w=9*i/trail.length*clamp(1-(g.t-b.t)/.16,0,1)
        path(c,pts,'#ff6cac9c',w+5);path(c,pts,'#fffbe8',w)
      }
      life.draw()
    }
  }
}
function party(g){
  const c=g.c,balls=[],confetti=[],life=chances(g)
  let next=0,count=0
  g.hint('Yıldızlar 3 puan   •   Siyah bombalara dikkat!')
  return{
    down(x,y){
      for(let i=balls.length-1;i>=0;i--){
        const b=balls[i]
        if(dist(x-b.x,(y-b.y)*.85)>b.r+6)continue
        if(b.bomb){life.miss(b.x,b.y,true);balls.splice(i,1);return}
        g.add(b.star?3:1,b.x,b.y);g.tone(490+b.r*8,.11,'sine',135)
        if(b.star)g.tone(1000,.26,'triangle',1510)
        for(let j=0;j<17;j++)confetti.push({x:b.x,y:b.y,vx:rand(-175,175),vy:rand(-236,70),a:rand(0,tau),col:j%2?b.col:pick(colors),life:.83})
        balls.splice(i,1);return
      }
    },
    update(dt){
      if(g.t>=next){
        const star=++count%5===0,tempo=1-Math.exp(-g.t/43)
        const bomb=count>4&&!star&&!balls.at(-1)?.bomb&&Math.random()<.19+.1*tempo
        const lanes=[51,137,223,309].filter(x=>balls.every(b=>b.start!==x||b.y<335))
        const x=pick(lanes.length?lanes:[51,137,223,309])
        balls.push({x,start:x,y:532,v:rand(108,125)+tempo*128,r:star?23:rand(24,30),a:rand(0,tau),drift:9,col:star?'#ffd75b':pick(colors),star,bomb})
        next=g.t+.65-tempo*.34
      }
      for(const b of balls){b.y-=dt*b.v;b.x=b.start+sin(g.t*2+b.a)*b.drift}
      for(const p of confetti){p.vy+=516*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
      while(confetti.length&&confetti[0].life<=0)confetti.shift()
      for(let i=balls.length-1;i>=0;i--)if(balls[i].y<-40){
        const b=balls.splice(i,1)[0]
        if(!b.bomb)life.miss(b.x,20)
      }
    },
    draw(){
      g.sky('sky');g.pet(179,449+sin(g.t*3)*5,86,life.hurt?'sad':'wow')
      for(let i=0;i<10;i++){
        const x=i*36,y=10+20*sin(x*Math.PI/360)
        path(c,[x,y,x+18+sin(i+g.t*3)*5,y+27,x+36,y+6*cos(x/114)],colors[i%6],1,true)
      }
      life.draw()
      for(const b of balls){
        if(b.bomb){hazard(g,b.x,b.y,b.r,true);continue}
        c.save();c.translate(b.x,b.y);c.rotate(.13*cos(g.t*2+b.a))
        const r=b.r,h=r*1.18
        c.strokeStyle='#a881a6';c.lineWidth=1.6;c.beginPath();c.moveTo(0,h)
        c.bezierCurveTo(20,h+15,-15,h+25,sin(g.t*4+b.a)*11,h+46);c.stroke()
        path(c,[0,h-3,-5,h+7,5,h+7],b.col,1,true)
        c.scale(1,1.18);orb(g,0,0,r,b.col);c.scale(1,1/1.18)
        if(b.star)g.item('star',0,2,r*1.4)
        else{g.circle(-6,2,2.2,'#622f51');g.circle(6,2,2.2,'#622f51');path(c,[-3,7,0,9,3,7],'#622f51',1.6)}
        c.restore()
      }
      for(const p of confetti)oval(c,p.x,p.y,4,2,p.col,p.a+g.t*8)
    }
  }
}
function tower(g){
  let floors=0,chain=0
  const c=g.c,stack=[{x:180,y:406,w:180,col:'#996aad'}],offcuts=[]
  let cam=0,box,dir=1,lives=3,shake=0
  function spawn(){
    const top=stack.at(-1),w=top.w
    box={x:dir===1?w/2:360-w/2,y:top.y-155,w,vy:0,col:colors[floors%6]}
    g.hint(floors+' kat'+(chain?'   •   Hassas vuruş ×'+chain:''))
  }
  spawn()
  function drop(){
    if(box.vy)return
    box.vy=305;g.tone(521,.23,'sine',248)
  }
  function parcel(b){
    const {x,y,w,col}=b,l=x-w/2,ribbon=Math.min(12,w*.23)
    g.round(l,y,w,29,4,col)
    g.round(l,y+5,w,5,2,'#76275029')
    g.round(l,y,w,7,3,col)
    if(w>2)g.round(l+1,y,w-2,4,2,'#fff5')
    g.round(x-ribbon/2,y,ribbon,29,1,'#fff1ad')
    if(w>42)g.item('heart',x+w*.29,y+16,13)
  }
  return {
    down:drop,key:tapKey(drop),
    update(dt){
      const top=stack.at(-1)
      cam+=(Math.max(0,318-top.y)-cam)*dt*9
      shake=Math.max(0,shake-dt)
      while(offcuts.length&&offcuts[0].y+cam>520)offcuts.shift()
      for(const p of offcuts){p.y+=p.v*dt;p.v+=1230*dt;p.x+=p.dx*dt}
      if(!box.vy){
        const speed=Math.min(255,119+floors*6)
        box.x+=dir*speed*clamp(box.w/78,.22,1)*dt
        if(box.x<box.w/2||box.x>360-box.w/2){box.x=clamp(box.x,box.w/2,360-box.w/2);dir*=-1}
      }else{
        box.vy+=1580*dt;box.y+=box.vy*dt
        if(box.y<top.y-29)return
        let dx=box.x-top.x,span=box.w-abs(dx)
        dir=box.x>180?1:-1
        shake=.2
        if(span<=0){
          chain=0
          offcuts.push({...box,v:30,dx:Math.sign(dx)*74})
          g.tone(190,.33,'triangle',86)
          if(!--lives){g.end('Kulen '+floors+' katlı oldu!');return}
        }else{
          const perfect=abs(dx)<=box.w*.035
          chain=perfect?chain+1:0;floors++
          if(dx!==0)offcuts.push({...box,w:abs(dx),x:box.x+Math.sign(dx)*span*.5,dx:Math.sign(dx)*96,v:-55})
          box.y=top.y-29;box.x=top.x+dx*.5;box.w=span
          g.add(perfect?3:1,box.x,box.y+cam);g.tone(247*2**((floors%12)/11),.2,'triangle',perfect?980:649)
          if(perfect)g.burst(box.x,box.y+cam,'#ffe795')
          stack.push(box)
          if(stack.length>18)stack.shift()
        }
        spawn()
      }
    },
    draw(){
      g.sky('night')
      c.save();c.translate(0,cam+sin(shake*49)*shake*18)
      g.round(-5,428,370,78,14,'#b7a5ef')
      g.pet(42,391,70,'happy')
      for(const b of [...stack,...offcuts])parcel(b)
      if(!box.vy){
        path(c,[box.x,box.y,box.x,box.y-240],'#ffecab',3)
        g.item('star',box.x,box.y-8,25)
      }
      parcel(box);c.restore()
      for(let i=0;i<lives;i++)g.item('heart',22+i*25,21,23)
    }
  }
}
function bricks(g){
  const c=g.c,tiles=[],keys={}
  const patterns=[
    ['.x..x.','xxxxxx','.xxxx.','..xx..'],
    ['..xx..','.xxxx.','xxxxxx','.xxxx.','..xx..'],
    ['xx..xx','xxxxxx','..xx..','xxxxxx','xx..xx'],
    ['.xxxx.','xxxxxx','xx..xx','xxxxxx','.xxxx.','..xx..'],
    ['xxxxxx','x.xx.x','xxxxxx','.xxxx.','xxxxxx','x.xx.x']
  ]
  let x=180,y=400,vx=0,vy=0,p=180,target=180,lives=3,bounces=0
  let wave=0,total=0,half=46,ready=0,base=0
  function build(){
    wave++
    const pattern=patterns[(wave-1)%patterns.length].slice()
    if(wave>5){
      while(pattern.length<7)pattern.push(pick(['.xxxx.','xx..xx','xxxxxx','x.xx.x']))
      if(wave%2===0)pattern.reverse()
    }
    pattern.forEach((row,j)=>[...row].forEach((cell,i)=>{
      if(cell==='x')tiles.push({x:14+56*i,y:54+31*j,col:colors[(j+wave-1)%6],bonus:(i+j+wave)%6===2})
    }))
    total=tiles.length
    base=265+185*(1-Math.exp((1-wave)/8))
    half=Math.max(31,46-(wave-1)*1.8)
    vy=vx=bounces=0;x=p;y=400
    if(wave>1){
      ready=g.t+1.4
      g.hint('Dalga '+wave+'   •   Top yeniden geliyor!')
    }
  }
  build()
  const move=u=>target=clamp(u,half+1,359-half)
  function launch(u){
    if(u!==undefined)move(u)
    if(!vy&&g.t>=ready){
      ready=0
      const multiplier=(base+Math.min(72,(total-tiles.length)*3))/266
      vx=(x>180?-115:115)*multiplier;vy=-240*multiplier
      g.tone(311,.11,'sine',623);g.hint('Şekerleri kır, topu düşürme')
    }
  }
  g.hint('Başlamak için dokun')
  function tick(dt){
    if(!vy){x=p;y=400;return}
    x+=vx*dt;y+=vy*dt
    if(x<10||x>350){x=clamp(x,10,350);vx*=-1;g.tone(460,.08)}
    if(y<11){vy=abs(vy);y=11;g.tone(390,.08)}
    if(y>=400&&y<422&&vy>0&&abs(x-p)<half+9){
      let angle=clamp((x-p)/(half+5),-1,1)*1.04
      // A centred return steers at a remaining sweet, avoiding endless vertical rallies.
      if(abs(angle)<.13||++bounces>=2){
        const aim=tiles.at(-1)
        angle=Math.atan2(aim.x+25.5-x,y-aim.y-12)
      }
      const s=Math.max(265,dist(vx,vy))
      vx=s*sin(angle);vy=-s*cos(angle);y=400
      g.tone(260,.11,'sine',435)
    }
    if(y>492){
      g.tone(281,.3,'triangle',104)
      if(!--lives){g.end(wave+'. dalgaya ulaştın!');return true}
      vy=vx=0;x=p;y=400;g.hint('Yeni top için dokun')
    }
    for(let i=tiles.length-1;i>=0;i--){
      const b=tiles[i],dx=x-clamp(x,b.x,b.x+51),dy=y-clamp(y,b.y,b.y+24)
      if(dx*dx+dy*dy>81)continue
      if(abs(dx)>abs(dy)){vx=abs(vx)*Math.sign(dx);x+=Math.sign(dx)*(9-abs(dx))}
      else{vy=abs(vy)*(dy>0?1:-1);y+=(dy>0?1:-1)*(9-abs(dy))}
      const speed=dist(vx,vy)
      if(speed<base+72){vx*=1.015;vy*=1.015}
      tiles.splice(i,1);g.add(b.bonus?3:1,b.x+26,b.y+10);g.burst(x,y,b.col)
      bounces=0
      if(b.bonus)for(let j=tiles.length-1;j>=0;j--){
        const near=tiles[j]
        if(abs(near.x-b.x)<=56&&abs(near.y-b.y)<=31){
          tiles.splice(j,1);g.add(1,near.x+25,near.y+12);g.burst(near.x+25,near.y+12,near.col)
        }
      }
      g.tone(490+2*b.y,.13,'triangle',b.bonus?1330:740)
      if(!tiles.length){
        g.add(5*wave,180,280);g.burst(180,305,'#ffcb38')
        g.tone(738,.42,'sine',1476)
        build();return true
      }
      break
    }
  }
  return {
    down:launch,move,key(k,b){slideKey(k,b,keys);tapKey(launch)(k,b)},
    update(dt){
      if(ready&&g.t>=ready)launch()
      const dir=(keys.r?1:0)-(keys.l?1:0)
      if(dir)move(p+dir*410*dt)
      p+=clamp(target-p,-810*dt,810*dt)
      for(let i=0;i<3;i++)if(tick(dt/3))break
    },
    draw(){
      g.sky('candy')
      cap(g,291,24,'Dalga '+wave,108)
      if(ready)cap(g,180,331,'Hazır mısın?',133)
      for(let i=0;i<lives;i++)g.item('heart',22+i*25,23,22)
      for(const b of tiles){
        g.round(b.x,b.y+3,51,24,8,'#994a793d')
        g.round(b.x,b.y,51,24,8,b.col,'#fff',1.4)
        g.round(b.x+5,b.y+4,33,4,2,'#ffffff70')
        if(b.bonus)g.item('star',b.x+25,b.y+12,20,.23*sin(g.t*4))
        else for(let i=0;i<3;i++)path(c,[b.x+10+i*13,b.y+19,b.x+16+i*13,b.y+8],'#ffffff5c',4)
      }
      g.pet(p,442,47,vy>0?'wow':'happy')
      g.round(p-half,409,half*2,16,8,'#b96cd0','#fff',2);g.round(p-half+4,412,half*2-10,5,3,'#f1a3f3')
      orb(g,x,y,9,'#ff708f')
      if(!vy)for(let i=1;i<=5;i++)g.circle(x+i*(x>180?-9:9),y-i*19,2.7,'#fff')
    }
  }
}

function hoops(g){
  const c=g.c,H=186,X=180,Y=399
  let aim=null,x=X,y=Y,t=0,hoop=180,previous=180,flight=false,flash=0,tries=0,phase=0
  g.hint('Çemberin gideceği yere nişan al')
  const move=u=>{if(aim!==null&&!flight)aim=clamp(u,23,337)}
  function shoot(){
    if(aim===null||flight)return
    flight=true;t=0;tries++;g.tone(175,.2,'sine',480)
  }
  const Xat=u=>X+(aim-X)*u,Yat=u=>Y+(H-Y)*u-732*u*(1-u)
  function basketball(x,y,r){
    c.save();c.translate(x,y);c.rotate(t*7)
    orb(g,0,0,r,'#ff9541')
    path(c,[-r,0,r,0],'#823d3a',1.6);path(c,[0,-r,0,r],'#823d3a',1.6)
    for(let s of [-1,1]){
      c.beginPath();c.moveTo(s*r*.7,-r*.71);c.quadraticCurveTo(s*r*.12,0,s*r*.7,r*.71);c.stroke()
    }
    c.restore()
  }
  return {
    down(u){if(!flight){aim=X;move(u)}},move,up(u){move(u);shoot()},
    update(dt){
      phase+=dt*(1.01+tier(g)*.11+Math.min(tries,13)*.032+pace(g)*.28)
      previous=hoop;hoop=180+103*sin(phase)
      flash=Math.max(0,flash-dt)
      if(!flight)return
      const old=t;t+=dt/.88;x=Xat(t);y=Yat(t)
      if(old<1&&t>=1){
        const center=previous+(hoop-previous)*(1-old)/(t-old)
        if(abs(aim-center)<29){
          flash=.55;g.add(2,hoop,H);g.burst(hoop,H,'#ffde75')
          g.tone(580,.19,'triangle',940);g.tone(700,.27,'sine',1190)
        }else g.tone(213,.21,'triangle',112)
      }
      if(t>1.41){flight=false;aim=null;t=0;x=X;y=Y}
    },
    draw(){
      g.sky('sunset')
      g.round(-5,326,370,165,8,'#e5a175')
      for(let i=0;i<10;i++)path(c,[i*44-18,480,80+i*22,326],'#cb815f',1.3)
      oval(c,180,396,157,45,'#ffd6a9')
      g.round(hoop-6,H-100,12,229,4,'#956a9c')
      g.round(hoop-62,H-90,124,89,10,'#fff5ed','#ec7494',5)
      g.round(hoop-29,H-51,58,42,3,'#ffdcdb','#f0648e',3)
      g.item('star',hoop,H-31,25)
      oval(c,hoop,H,39,7,flash?'#ffe38c':'#874163')
      if(!flight&&aim!==null){
        for(let i=1;i<=17;i++)g.circle(Xat(i/17),Yat(i/17),3.5,'#fff','#b9788a',1)
        g.circle(aim,H,12,'#ffe88a85','#fff',2)
      }
      g.pet(76,387+sin(g.t*3)*3,89,flash?'happy':'wow',-.09)
      basketball(x,y,flight?Math.max(13,24-11*t):24)
      const sag=flash?11*sin(flash*19):0
      for(let i=-3;i<=3;i++)path(c,[hoop+i*12,H,hoop+i*7+sag,H+42],'#fff',2.5)
      for(let i=1;i<4;i++)path(c,[hoop-36+5*i+sag*i/3,H+i*14,hoop+36-5*i+sag*i/3,H+i*14],'#fff',2)
      g.round(hoop-42,H-3,84,8,4,flash?'#ffdc5f':'#ff6848')
      if(!flight&&aim===null)cap(g,180,453,'Basılı tut ve bırak',158)
    }
  }
}

function penalty(g){
  const c=g.c,level=tier(g)
  let step=0,reach=47
  let ball=null,target=null,x=180,y=401,keeper=180,phase=0,shots=0,feedback='',win=false
  g.hint('Kalecinin uzanamadığı köşeyi seç')
  const move=(u,v)=>{if(target&&!ball)target={x:clamp(u,47,313),y:clamp(v,103,222)}}
  return{
    down(u,v){if(!ball){target={};move(u,v)}},move,
    up(u,v){if(target&&!ball){move(u,v);ball=target;target=null;phase=0;shots++;g.tone(177,.14,'triangle',59)}},
    update(dt){
      step+=dt*(1.52+.13*level+.72*pace(g))
      keeper=180+114*sin(step+.32*sin(g.t*1.5))
      reach=47+level*2+Math.min(13,shots*.88)
      if(!ball)return
      const old=phase;phase+=dt/.51
      const progress=Math.min(phase,1)
      x=180+(ball.x-180)*progress;y=401+(ball.y-401)*progress-145*progress*(1-progress)
      if(old<1&&phase>=1){
        win=abs(ball.x-keeper)>reach+14
        if(win){g.add(1,x,y);g.burst(x,y,'#ffe675');g.tone(750,.33,'triangle',1200)}
        else g.tone(350,.29,'triangle',165)
        feedback=win?'Gol!':'Kaleci kurtardı!'
      }
      if(phase>=1&&!win)y+=(phase-1)*105
      if(phase>2.25){ball=null;feedback='';x=180;y=401}
    },
    draw(){
      g.sky('garden')
      for(let i=0;i<9;i++)g.round(-2,211+30*i,364,31,0,i%2?'#81ce8a':'#76c784')
      path(c,[32,220,-18,349,378,349,328,220],'#fff9',3)
      g.round(29,86,302,155,4,'#439687','#fff',9)
      for(let i=1;i<15;i++)path(c,[30+i*20,90,30+i*20,236],'#fff7',1.4)
      for(let i=1;i<8;i++)path(c,[33,86+i*20,327,86+i*20],'#fff7',1.4)
      oval(c,keeper,233,55,8,'#1e73596c')
      g.pet(keeper,180-abs(cos(g.t*4))*10,103,feedback&&win?'sad':'happy',sin(g.t*3)*.16)
      for(const s of [-1,1])orb(g,keeper+s*reach,166+sin(g.t*5+s)*14,12,'#ffb637')
      if(target){
        for(let i=1;i<12;i++)g.circle(180+(target.x-180)*i/12,401+(target.y-401)*i/12,3,'white')
        g.circle(target.x,target.y,16,'#ffee6077','#ffe465',3);g.circle(target.x,target.y,4,'#fff')
      }
      const r=ball?24-12*Math.min(phase,1):24
      c.save();c.translate(x,y);c.rotate(ball?phase*7:0)
      g.circle(0,0,r,'#fff','#735372',1.7)
      for(let j=0;j<6;j++){
        const a=tau*j/6
        g.circle(.84*r*cos(a),.84*r*sin(a),r*.15,'#493c57');path(c,[0,0,.84*r*cos(a),.84*r*sin(a)],'#c7c5d5',1)
      }
      g.circle(0,0,r*.39,'#493c57');c.restore()
      if(feedback)cap(g,180,311,feedback,165)
    }
  }
}

function volley(g){
  const c=g.c,keys={},level=tier(g)
  const r=14,G=870
  let px=82,bot=268,tx=82,x,y,vx,vy,delay,pc=0,ai=0,hits=0,msg='',spin=0
  const move=u=>tx=clamp(u,28,149)
  function serve(){
    const duration=1.24-level*.023-.105*pace(g)
    x=270;y=330;vx=(rand(44,136)-270)/duration;vy=-G*duration/2
    delay=1;hits=0
  }
  serve()
  g.hint('Soldaki Mimi’yi topun altına taşı')
  return {
    down:move,move,key(k,b){slideKey(k,b,keys)},
    update(dt){
      const dir=(keys.r?1:0)-(keys.l?1:0)
      if(dir)move(px+dir*325*dt)
      px+=clamp(tx-px,-550*dt,550*dt)
      const speed=(hits>=5?35:90)+level*5+pace(g)*14
      bot+=clamp((x>180&&vx>0?clamp(x,212,332):270)-bot,-dt*speed,dt*speed)
      pc=Math.max(0,pc-dt);ai=Math.max(0,ai-dt)
      if(delay>0){delay-=dt;return}
      msg='';spin+=vx*dt*.025
      const prevY=y
      x+=vx*dt;y+=vy*dt+G*dt*dt*.5;vy+=G*dt
      if(x<r||x>360-r){x=clamp(x,r,360-r);vx*=-1}
      if(abs(x-180)<r+3&&y>277){x=vx>0?162:198;vx*=-.7}
      if(vy>0&&y>=330&&prevY<330){
        const left=x<180,offset=x-(left?px:bot)
        if(abs(offset)<(left?46-level:Math.max(18,39+level-hits*3))){
          hits++
          const duration=left?1.12:1.23-.012*Math.min(hits,10)-.019*level-.08*pace(g)
          const dest=left?clamp(270+offset*1.34,205,335):rand(34,143)
          vy=-G*duration*.5;vx=(dest-x)/duration;y=330
          if(left){pc=.35;g.add(1,x,y)}else ai=.35
          g.tone(left?346:261,.14,'sine',left?602:420)
        }
      }
      if(y>411){
        if(x>180){
          g.add(3,x,405);g.burst(x,401,'#ff9296');msg='Sayı!  +3';g.tone(592,.27,'triangle',990)
        }else{msg='Yeni servis';g.tone(237,.27,'sine',116)}
        serve()
      }
    },
    draw(){
      g.sky('sea')
      g.round(-10,329,380,164,16,'#ffdfa0')
      for(let i=0;i<27;i++)oval(c,12+i*83%344,352+i*41%120,3,1.8,'#eeb675')
      path(c,[13,346,346,346,346,432,13,432,13,346],'#fffffd',3)
      g.round(175,286,10,143,5,'#824d92');g.round(169,283,22,9,4,'#fff')
      g.round(175,291,10,21,3,'#f67e8e')
      oval(c,px,415,33,7,'#e9b479');oval(c,bot,415,33,7,'#e9b479')
      g.pet(px,383-25*sin(pc/.35*Math.PI),69,pc?'wow':'happy',pc?-.23:0)
      g.pet(bot,383-25*sin(ai/.35*Math.PI),69,'happy',ai?.26:0)
      g.round(bot-25,358-25*sin(ai/.35*Math.PI),50,7,4,'#71d0f1')
      if(delay<=0)oval(c,x,421,10+y*.018,4,'#b6756977')
      g.item('ball',x,y,37,spin)
      if(msg)cap(g,180,227,msg)
      if(g.t<4)cap(g,86,455,'Sen',75)
    }
  }
}
function pool(g){
  const c=g.c,balls=[],R=10.5,level=tier(g),radius=25-level*1.25
  const pockets=[[29,35],[331,35],[29,240],[331,240],[29,445],[331,445]]
  function add(x,y,col){balls.push({x,y,col,vx:0,vy:0})}
  add(180,354,'#fffdfa')
  const cue=balls[0]
  const setup=[
    [[180,153],[116,155],[244,155]],
    [[180,153],[169,134],[191,134],[180,115]],
    [[180,153],[169,134],[191,134],[104,220],[256,220]],
    [[180,153],[169,134],[191,134],[158,115],[180,115],[202,115]],
    [[180,153],[169,134],[191,134],[158,115],[180,115],[202,115],[180,94]]
  ][level]
  setup.forEach(([x,y],i)=>add(x,y,colors[i]||'#f5de69'))
  let ready=true,pull=null,flash=0
  g.hint('Beyaz toptan geriye çek ve bırak')
  function move(x,y){
    if(!pull)return
    const d=dist(pull.x-x,pull.y-y)||1
    pull.dx=(pull.x-x)/d;pull.dy=(pull.y-y)/d;pull.power=Math.min(1,d/84)
  }
  function tick(dt){
    for(let i=balls.length-1;i>=0;i--){
      const b=balls[i]
      if(b.out)continue
      b.x+=b.vx*dt;b.y+=b.vy*dt
      if(pockets.some(([x,y])=>dist(b.x-x,b.y-y)<radius)){
        if(i===0){b.vx=b.vy=0;b.out=true;g.tone(192,.23,'triangle',87)}
        else{
          g.add(1,b.x,b.y);g.burst(b.x,b.y,b.col);g.tone(474,.24,'sine',1110)
          balls.splice(i,1)
          if(balls.length===1){g.end('Masa tertemiz!');return true}
        }
        continue
      }
      if(b.x<39||b.x>321){b.x=clamp(b.x,39,321);b.vx*=-.83}
      if(b.y<45||b.y>435){b.y=clamp(b.y,45,435);b.vy*=-.83}
      const speed=dist(b.vx,b.vy),drag=Math.max(0,1-164*dt/(speed||1))
      b.vx*=drag;b.vy*=drag
    }
    for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j];if(a.out||b.out)continue
      const dx=b.x-a.x,dy=b.y-a.y,d=dist(dx,dy)
      if(d>=2*R||!d)continue
      const nx=dx/d,ny=dy/d,adjust=(2*R-d)*.5
      a.x-=adjust*nx;a.y-=adjust*ny;b.x+=adjust*nx;b.y+=adjust*ny
      const approach=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
      if(approach>0){
        const impulse=.96*approach
        a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny
        if(approach>54&&flash<=0){g.tone(960,.055,'triangle',465);flash=.07}
      }
    }
  }
  return {
    down(x,y){if(ready)pull={x,y,dx:0,dy:-1,power:0}},move,
    up(x,y){
      if(!pull)return
      move(x,y)
      if(pull.power>.05){
        cue.vx=pull.dx*pull.power*703;cue.vy=pull.dy*pull.power*703
        g.tone(637,.07,'triangle',131);ready=false;g.hint('Masada '+(balls.length-1)+' renkli top var')
      }
      pull=null
    },
    update(dt){
      if(ready)return
      flash-=dt
      for(let i=0;i<4;i++)if(tick(dt/4))return
      if(balls.every(b=>dist(b.vx,b.vy)<.1)){
        if(cue.out){
          cue.out=false
          for(let j=0;j<12;j++){
            cue.x=180+((j%3)-1)*34;cue.y=354-Math.floor(j/3)*34
            if(!balls.slice(1).some(b=>dist(cue.x-b.x,cue.y-b.y)<24))break
          }
        }
        ready=true;g.hint('Geriye çekip nişan al')
      }
    },
    draw(){
      g.sky('night')
      g.round(7,10,346,460,26,'#804058','#ffc49b',5)
      g.round(21,26,318,428,13,'#26796e','#6a314e',4)
      g.round(29,35,302,410,7,'#319b86')
      c.save();c.globalAlpha=.18;g.pet(180,239,85);c.restore()
      path(c,[43,326,317,326],'#ffffff39',1)
      for(const [x,y] of pockets)g.circle(x,y,radius-3,'#321f40','#ffc98a',3)
      for(let i=1;i<8;i++)if(i!==4)for(let x of [14,346])g.circle(x,35+i*51.25,2.2,'#ffe2bb')
      if(ready&&pull&&pull.power){
        const {dx,dy,power}=pull
        const guide=410-level*36-(setup.length-balls.length+1)*19
        for(let i=17;i<guide;i+=9){
          const x=cue.x+dx*i,y=cue.y+dy*i
          if(x<34||x>326||y<39||y>441)break
          if(balls.slice(1).some(b=>dist(x-b.x,y-b.y)<21)){g.circle(x,y,R,'#fff3','#fff',1.5);break}
          g.circle(x,y,2.2,'#fff')
        }
        const d=18+25*power
        path(c,[cue.x-dx*d,cue.y-dy*d,cue.x-dx*(d+101),cue.y-dy*(d+101)],'#ffdc91',7)
        path(c,[cue.x-dx*d,cue.y-dy*d,cue.x-dx*(d+7),cue.y-dy*(d+7)],'#fff',5)
        g.round(78,456,204,8,4,'#5b314b')
        g.round(78,456,204*power,8,4,'#ffde74')
      }
      if(ready&&!pull)g.circle(cue.x,cue.y,16+sin(g.t*5)*2,'#fff2','#fff9',1.6)
      for(const b of balls)if(!b.out)orb(g,b.x,b.y,R,b.col)
    }
  }
}

