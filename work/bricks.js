const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const names=['Çilekli kalp','Kelebek','Elmas','Kedi patiği','Yel değirmeni','Şeker krallığı','Gökkuşağı','Minik uzaylı','Kurdele','Pasta kalesi']
const designs=[
 '18c3de7ff7ff3fe1fc0f8070020',
 '2017037877cf7ff3fe7cf787703201',
 '0700f81dc38e70738e1dc0f8070020',
 '0881dc1dc0886237777772fa0f8',
 '03843973b3bf0fe3f87ee6e761c01c',
 '0202717777ff3fe3fe2aa3fe',
 '0f81fc3fe7076736fb5fd58d401',
 '1040881fc3fe7777ff55510418c',
 '20160370778f7ff78f707603201',
 '0200a81fc1543fe2aa7ff5557ff7ff'
]
const powers={
 triple:['×3','#18aec7','Üçlü top'],fire:['✦','#f35340','Delici top'],
 blast:['✹','#e83c88','Patlama'],stripe:['↔','#8653d8','Satır sil'],
 wide:['+','#29997b','Geniş yastık'],guard:['◆','#4476de','Koruma']
}
const hues=['#ff7797','#ffaf51','#49cec0','#829bff','#c18afa','#f086c8']
export function stage(level){
 const n=(level-1)%100,k=n%10,d=Math.floor(n/10),tiles=[]
 const rows=designs[k].match(/.../g).map(x=>parseInt(x,16))
 if(d)rows.unshift([0,0x401,0x222,0x505,0x603,0x707,0x555,0x777,0x6db,0x7ff][d])
 // Different frames, openings and icing for each visit to a motif.
 for(let r=0;r<rows.length;r++){
  const frame=[0,0x401,0x202,0x505,0x603,0x707,0x555,0x777,0x6db,0x7ff][d]
  const bits=rows[r]|(r%3===d%3?frame:0)
  for(let i=0;i<11;i++)if(bits&(1<<i)){
   const h=(i*31+r*47+n*13+i*r*7)%101
   const hp=h<d*3+2&&n>=4?3:h<12+d*5+k*2?2:1
   tiles.push({i,r,x:15+i*30,y:42+r*21,hp,color:hues[(d+r+Math.abs(i-5)%2)%6]})
  }
 }
 const front=tiles.filter(b=>!tiles.some(t=>t.i===b.i&&t.r>b.r))
 function power(key,i,r,pool=tiles){
  const cost=b=>Math.abs(i-b.i)+Math.abs(r-b.r)
  const b=pool.filter(b=>!b.key).sort((a,b)=>cost(a)-cost(b))[0]
  if(b){b.key=key;b.hp=1}
 }
 power('triple',3,rows.length,front)
 power('fire',7,rows.length,front)
 power('blast',2+n%7,2)
 power('stripe',5,Math.floor(rows.length/2))
 power(n%2?'wide':'guard',n%4<2?1:9,4)
 if(k===9||d>=4)power('blast',8-n%7,1)
 if(d>=2)power('triple',5,0)
 return {tiles,name:names[k]}
}
export function paintBrick(g,b){
 const {x,y,key,hp}=b,color=key?powers[key][1]:b.color
 g.round(x,y+2,28,17,5,'#56325377')
 g.round(x,y,28,17,5,color,'#ffffffcc',1)
 g.round(x+2,y+1,24,6,4,'#ffffff52')
 g.round(x+4,y+2,6,2,1,'#ffffffbb')
 if(key||hp>1){
  g.round(x+4,y+1,20,15,6,'#46215168')
  g.text(key?powers[key][0]:hp,x+14,y+9,13,'white')
 }
}
export function bricks(g){
 const c=g.c,keys={},R=5.6,L=9+R,H=351-R
 let top=24+R,lift=0,count=0,name
 let level=g.level,tiles,balls=[],p=180,target=p,angle=.16,held=false,over=false
 let fire=0,wide=0,shield=false,chain=0,notice='',until=0,turns=0,flash=0
 let floor=440,half=43,ripples=[]
 g.lives=3
 g.hint('Nişan alıp bırak. Yastığın kenarı topa açı verir. ×3 topu çoğaltır, ✦ şekerleri deler.')
 function build(){
  const board=stage(level)
  tiles=board.tiles;name=board.name;count=tiles.length
  for(const b of tiles)b.y-=lift
  if(!g.campaign)g.counter='Dalga '+level
  fire=wide=turns=chain=until=0;shield=false;balls=[];ripples=[];angle=.16;p=target=180
 }
 build()
 function ball(x,y,a){return {x,y,vx:Math.sin(a),vy:-Math.cos(a),hits:0,trail:[]}}
 function launch(){
  if(!balls.length){balls.push(ball(p,floor-R-1,angle));g.tone(420,.12,'sine',730)}
 }
 function aim(x,y){angle=clamp(Math.atan2(x-p,Math.max(66,floor-R-1-y)),-1.13,1.13)}
 function shatter(b,o){
  if(!b.hp)return
  b.hp=0
  chain++
  const x=b.x+14,y=b.y+9
  g.burst(x,y,b.key?powers[b.key][1]:b.color)
  if(b.key){
   ripples.push({x,y,time:g.t,key:b.key})
   notice=powers[b.key][2];until=g.t+1.35
   if(b.key==='triple'){
    for(const a of [-.48,.48]){
     if(balls.length>=12)break
     const extra=ball(o.x,o.y,clamp(Math.asin(clamp(o.vx,-1,1))+a,-1.13,1.13))
     extra.vy=Math.sign(o.vy)*Math.abs(extra.vy)
     balls.push(extra)
    }
   }
   if(b.key==='fire')fire=g.t+6
   if(b.key==='guard')shield=true
   if(b.key==='wide')wide=g.t+13
   if(b.key==='stripe'||b.key==='blast'){
    for(const t of tiles)if(b.key==='stripe'?t.r===b.r:Math.abs(t.r-b.r)<=1&&Math.abs(t.i-b.i)<=1)shatter(t,o)
   }
  }
 }
 // Preview and live motion sample the same rounded contact surface.
 function contact(x,y){
  for(const b of tiles){
   if(!b.hp||x<b.x-R||x>b.x+28+R||y<b.y-R||y>b.y+18+R)continue
   const dx=x-clamp(x,b.x,b.x+28),dy=y-clamp(y,b.y,b.y+18)
   if(dx*dx+dy*dy<R*R)return b
  }
 }
 function moveBall(o,s){
  const ox=o.x,oy=o.y
  o.x+=s*o.vx;o.y+=s*o.vy
  if(o.x<L||o.x>H){o.vx*=-1;o.x=clamp(o.x,L,H);o.hits++}
  if(o.y<top){o.vy=Math.abs(o.vy);o.y=top;o.hits++}
  if(o.vy>0&&oy<=floor-R&&o.y>=floor-R&&Math.abs(o.x-p)<half+R){
   let a=clamp((o.x-p)/half,-1,1)*1.12
   // A centred return helps finish the last isolated candies.
   if(tiles.length<=5&&tiles.length&&Math.abs(a)<.46){
    const t=tiles.reduce((a,b)=>b.y>a.y?b:a)
    a=Math.atan2(t.x+14-o.x,o.y-t.y-9)
   }else if(Math.abs(a)<.05)a=turns%2?.105:-.135
   o.vx=Math.sin(a);o.vy=-Math.cos(a);o.y=floor-R
   flash=g.t+.12;chain=0;turns++;o.hits=0
   g.tone(310,.08,'sine',470)
  }
  if(o.y>=floor+22&&shield&&o.vy>0){shield=false;o.vy*=-1;g.burst(o.x,o.y,'#62baff');g.tone(680,.16,'sine',990)}
  if(o.hits>10){o.vy=.8;o.vx=o.vx<0?-.6:.6;o.hits=0}
  const b=contact(o.x,o.y)
  if(!b)return
  o.hits=0
  if(g.t>=fire){
   if(oy<=b.y-R||oy>=b.y+18+R||ox>=b.x&&ox<=b.x+28)o.vy*=-1
   else o.vx*=-1
   o.x=ox;o.y=oy
   if(b.hp>1){b.hp--;g.tone(240,.06,'triangle',180);return}
  }
  const prev=chain
  shatter(b,o)
  g.add((chain-prev)*10+Math.min(20,prev*2),b.x+14,b.y)
  g.tone(510+Math.min(8,chain)*54,.1,'sine',b.key?1300:760)
 }
 function update(dt){
  if(over)return
  const offset=Math.max(0,-g.hudY-10)
  if(lift!==offset){
   for(const b of tiles)b.y+=lift-offset
   const next=24+R-offset
   for(const o of balls)o.y=next+(o.y-top)*(floor-next)/(floor-top)
   lift=offset;top=next
  }
  const nextFloor=440+Math.min(95,g.extraY*.78)
  if(floor!==nextFloor){for(const o of balls)o.y=top+(o.y-top)*(nextFloor-top)/(floor-top);floor=nextFloor}
  half=g.t<wide?61:Math.max(32,44-Math.floor(level/8))
  const dir=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
  if(!balls.length)angle=clamp(angle+dir*dt*1.65,-1.13,1.13)
  else target+=dir*dt*420
  target=clamp(target,9+half,351-half)
  p=clamp(p+clamp(target-p,-dt*950,dt*950),9+half,351-half)
  const travel=(260+Math.min(95,level*1.15)+Math.min(52,turns*2))*dt
  const steps=Math.ceil(travel/2.5)
  for(const o of balls.slice()){
   o.trail.unshift([o.x,o.y]);o.trail.length=Math.min(o.trail.length,7)
   for(let j=0;j<steps;j++)moveBall(o,travel/steps)
  }
  tiles=tiles.filter(b=>b.hp)
  balls=balls.filter(o=>o.y<floor+38)
  if(!tiles.length){
   g.add(50*g.lives,p,floor-25)
   if(g.campaign){over=true;g.end(name+' tamamlandı!')}
   else{level++;build();g.lives=Math.min(3,g.lives+1)}
  }
 }
 function draw(){
  g.sky('candy')
  g.round(6,20-lift,348,floor+18+lift,16,'#613f8444','#fffaf3',3)
  g.round(10,24-lift,340,floor+10+lift,13,'#fff2fc77')
  for(const b of tiles)paintBrick(g,b)
  ripples=ripples.filter(a=>g.t-a.time<.38)
  for(const a of ripples){
   const t=(g.t-a.time)/.38
   c.save();c.globalAlpha=(1-t)*.85
   if(a.key==='stripe')g.round(10,a.y-6,340,12,6,'#fffaff')
   else g.circle(a.x,a.y,9+45*t,null,powers[a.key][1],5-4*t)
   for(let i=0;i<5;i++){
    const angle=i*Math.PI*.4+t,r=14+42*t
    g.item('star',a.x+r*Math.cos(angle),a.y+r*Math.sin(angle),13,t)
   }
   c.restore()
  }
  const hot=fire>g.t
  const msg=g.t<until?notice:hot?'✦ '+Math.ceil(fire-g.t):wide>g.t?'Geniş • '+Math.ceil(wide-g.t):chain>=3?chain+' seri!':''
  g.text(msg||name,18,10-lift,14,'#793561','left')
  g.round(164,6-lift,112,8,4,'#aa548238')
  const progress=112*(1-tiles.length/count)
  if(progress>0)g.round(164,6-lift,progress,8,4,'#df4583')
  g.text((count-tiles.length)+' / '+count,341,10-lift,13,'#793561','right')
  if(shield)g.round(10,floor+22,340,6,3,'#64bafe','white',2)
  function marble(x,y){
   g.circle(x,y,R,hot?'#ff932b':'#fffcff',hot?'#cb4430':'#80449e',1.6)
   g.circle(x-1.5,y-1.6,2,hot?'#fff6b2':'#cfedff')
  }
  if(!balls.length){
   let x=p,y=floor-R-1,vx=Math.sin(angle),vy=-Math.cos(angle)
   marble(x,y)
   for(let i=1;i<480;i++){
    x+=vx*2;y+=vy*2
    if(x<L||x>H){vx*=-1;x=clamp(x,L,H)}
    if(y<top)vy=Math.abs(vy)
    const hit=contact(x,y)
    if(hit){g.round(hit.x-1,hit.y-1,30,20,6,null,'#703985',2);break}
    if(y>=floor)break
    if(i%6===0)g.circle(x,y,2.1+Math.sin(g.t*8-i*.15)*.7,'#834f9e','white',.9)
   }
   g.text('Nişan al ve bırak',180,floor+28,14)
  }
  for(const o of balls){
   if(hot)g.circle(o.x,o.y,11+Math.sin(17*g.t),'#ffab4066')
   o.trail.forEach(([x,y],i)=>g.circle(x,y,5-i*.57,hot?'#ff913788':'#ffffff85'))
   marble(o.x,o.y)
  }
  const h=g.t<flash?12:16
  g.round(p-half,floor,half*2,h,8,'#b94477','#863d74',1.4)
  g.round(p-half+1,floor+1,half*2-2,h-5,6,'#ff85ae')
  for(let j of [-1,1])g.round(p+j*(half-13)-7,floor+3,14,4,2,'#ffd6db')
  g.pet(p,floor+9,25,'happy')
 }
 function move(x,y){if(balls.length)target=x;else aim(x,y)}
 return {draw,update(dt){
  const live=balls.length,previous=level
  update(dt)
  if(live&&!balls.length&&!over&&tiles.length){
   if(level!==previous)return
   fire=wide=chain=0;held=false;p=target=180;angle=.16
   if(--g.lives===0){over=true;g.end('Şekerler kaldı!',false)}
   else g.tone(350,.2,'sine',155)
  }
 },down(x,y){held=!balls.length;move(x,y)},move,
 up(x,y){if(held){aim(x,y);launch()}held=false},
 cancel(){held=false},blur(){held=false;keys.ArrowLeft=keys.ArrowRight=false},
 key(code,on){keys[code]=on;if(on&&(code==='Space'||code==='Enter'))launch()}}
}
