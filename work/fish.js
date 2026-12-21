// The camera pulls back at each new reef. Sizes are measured in the same
// units throughout a run, so even an old predator can become a snack.
const reefs=[
  ['İnci Koyu','#8cf6dd','#37bad7','#23649e','#1968a2','#ff8277','#ffe1a3'],
  ['Mercan Bahçesi','#ffdaac','#e187ac','#6950a0','#603a87','#ff7666','#ffe499'],
  ['Yosun Ormanı','#ceef93','#44c5a4','#155575','#145768','#47d37e','#c4fc80'],
  ['Ay Işığı','#96b8ff','#6266c7','#252056','#34256e','#db87fe','#ffc5e2'],
  ['Kristal Çukuru','#437caa','#254476','#101939','#202a55','#48dadf','#92feff'],
  ['Lav Bacaları','#fea17a','#ab335d','#381342','#66264d','#ff8152','#ffcd78'],
  ['Kutup Denizi','#c0f8ff','#79b5ec','#263c85','#4369ae','#a5f4ff','#efffff']
]
const {sin,cos,hypot,min,max,PI}=Math
const limit=(x,a,b)=>min(b,max(a,x)),rand=(a,b)=>a+Math.random()*(b-a)
export function fish(g){
  const {c,circle,ellipse,round,path,grad,text}=g
  const keys=new Set(),swimmers=[]
  let x=180,y=233,tx=x,ty=y,face=1,health=3,shield=0,chew=0
  let region=0,size=3,scale=19/3,spawn=0,serial=0,arrival=0
  let pearl=null,nextPearl=6,combo=0,streak=0,boost=0,meal=0
  const base=()=>3*2**region
// Lengths in cm. Mature creatures keep their size when Mimi grows.
  const species=[
    ['Karides',1,3.5],['Hamsi',1.6,5],['Yengeç',3.3,13],['Palyaço balığı',4,12],
    ['Balon balığı',6,19],['Melek balığı',8,25],['Denizanası',10,36],
    ['Resif köpek balığı',14,90],['Vatoz',19,140],['Kılıç balığı',35,240],
    ['Kaplan köpek balığı',62,520],['Mavi orkinos',50,290],['Balina köpek balığı',140,1800]
  ]
  const reef=()=>reefs[region%reefs.length]
  const radius=()=>size*scale
  const move=(u,v)=>{tx=u;ty=v}
  let previous=-1,lastMeal='',labelTime=0
  function populate(initial=false){
    const side=Math.random()<.5?1:-1
    const danger=initial?serial===3:serial%(region>=3?3:4)===2
    const amount=initial?[1.5,2.1,1.8,4,2.4][serial]:size*(danger?rand(1.1,1.54):rand(.44,.92))
    // In subsequent laps the same seven habitats contain giant variants.
    const localLength=amount/2**(7*Math.floor(region/7))
    const candidates=[]
    species.forEach((s,k)=>{if(localLength>=s[1]&&localLength<=s[2]&&k!==previous)candidates.push(k)})
    let kind=initial?[0,1,0,2,1][serial]:candidates.length?candidates[Math.floor(rand(0,candidates.length))]:previous
    if(danger&&localLength>=14&&serial%5!==1)kind=localLength<62?7:localLength<270?10:12
    const hunter=[7,10,12].includes(kind)
    const speed=(rand(42,72)+min(42,region*6+g.t*.12))*(kind===2?.55:kind===6?.61:kind===9?1.28:hunter?1.07:1)
    const px=initial?[60,271,51,294,140][serial]:side>0?-65:425
    let py=initial?[110,164,294,409,350][serial]:rand(111+g.hudY,388+g.extraY)
    for(let i=0;i<6&&swimmers.some(f=>Math.abs(f.x-px)<80&&Math.abs(f.y-py)<58);i++)py=rand(110+g.hudY,388+g.extraY)
    if(kind===2)py=411+g.extraY
    swimmers.push({hunter,x:px,y:py,mid:py,v:side*speed,amount,phase:rand(0,PI*2),kind})
    previous=kind;serial++
  }

  for(let i=0;i<5;i++)populate(true)
  g.hint('Önce karides ve hamsi ye • Ünlemlilerden kaç')
  function update(dt){
    labelTime=max(0,labelTime-dt);boost=max(0,boost-dt);streak=max(0,streak-dt);if(!streak)combo=0
    if(!pearl&&g.t>=nextPearl)pearl={x:rand(45,315),y:455+g.extraY}
    if(pearl){
      pearl.y-=46*dt
      if(hypot(x-pearl.x,y-pearl.y)<radius()+14){
        if(health<3)health++;boost=5;shield=5;g.tone(573,.42,'sine',1370);g.burst(x,y,'#bdfaff');pearl=null;nextPearl=g.t+16
      }else if(pearl.y<63+g.hudY){pearl=null;nextPearl=g.t+9}
    }
    shield=max(0,shield-dt);chew=max(0,chew-dt);arrival=max(0,arrival-dt)
    scale+=(19/base()-scale)*(1-Math.exp(-4*dt))
    const r=radius()
    const dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-keys.has('ArrowUp')
    let vx=dx||dy?dx*70:tx-x,vy=dx||dy?dy*70:ty-y
    const damp=min(10,247/max(1,hypot(vx,vy)))
    x=limit(x+vx*damp*dt,r,360-r);y=limit(y+vy*damp*dt,57+g.hudY+r,480+g.extraY-r)
    if(dx||dy)move(x,y)
    if(Math.abs(vx)>5)face=vx>0?1:-1
    spawn-=dt
    if(spawn<=0&&swimmers.length<12){populate();spawn=max(.41,.76-region*.055)}
    for(let i=swimmers.length-1;i>=0;i--){
      const f=swimmers[i]
      const phase=g.t*1.8+f.phase
      const pace=f.kind===2?.9+.7*sin(phase*2):f.kind===6?.65+.4*cos(phase*2):f.kind===9?1+.5*sin(phase):1
      f.x+=dt*f.v*pace;f.y=(f.kind===2?411+g.extraY:f.mid)+(f.kind===2?3:f.kind===6?35:f.hunter?9:17)*sin(phase)
      if(f.x>0&&f.x<360){
        if(f.kind!==2&&f.amount<size&&boost&&hypot(x-f.x,y-f.y)<137){f.x+=(x-f.x)*dt*3.5;f.mid+=(y-f.mid)*dt*4}
        if(f.hunter&&f.amount>=size&&!shield&&Math.abs(x-f.x)<164)f.mid=limit(f.mid+limit(y-f.mid,-39,39)*dt,93+g.hudY,425+g.extraY)
      }
      if(f.x>432||f.x<-72){swimmers.splice(i,1);continue}
      const fr=f.amount*scale
      if(f.x<0||f.x>360||hypot(x-f.x,(y-f.y)*1.18)>r*.84+fr*.83)continue
      const good=f.amount<size
      if(!good&&shield>0)continue
      swimmers.splice(i,1)
      if(!good){
        combo=0;streak=0;shield=2;health--
        g.burst(x,y,'#ff6677');g.tone(260,.26,'triangle',95)
        if(!health){g.end(reef()[0]+' • '+lengthLabel(size));return}
        continue
      }
      lastMeal=species[f.kind][0];labelTime=1.6;chew=.22;meal++;combo++;streak=2.5
      g.add((Math.ceil(4*f.amount/base())+region)*min(4,1+Math.floor(combo/3)),f.x,f.y)
      g.tone(415*size/base(),.1,'sine',890);g.burst(f.x,f.y,'#ffe480')
      size+=min(.11*base(),f.amount*(.078/(1+min(region,8)*.145)))
      if(size>=2*base()){
        region++;health=min(3,health+1);arrival=2.25;shield=max(shield,2.5)
        g.burst(180,110,reef()[6]);g.tone(535,.45,'sine',1270)
        g.hint('Yeni bölge • '+reef()[0]+'   ·   '+lengthLabel(size))
        spawn=0;break
      }
    }
  }
  function lengthLabel(value){
    return value<10?(Math.floor(value*10)/10).toString().replace('.',',')+' cm':value<100?Math.floor(value)+' cm':value<1000?(value/100).toFixed(1).replace('.',',')+' m':value<100000?Math.floor(value/100)+' m':Math.floor(value/100000)+' km'
  }
  function ocean(){
    const [,top,mid,bottom,rock,coral,tip]=reef(),t=g.t
    c.fillStyle=grad(-g.above,480+g.extraY,top,mid,bottom);c.fillRect(-g.side,-g.above,360+2*g.side,480+g.above+g.below)
    c.save();c.translate(16*sin(t*.44),-g.above)
    path('M40 0H100L-43 356H-147ZM154 0H172L56 377H2ZM299 0H360L224 438H75Z',grad(0,410,'#ffffff35','#ffffff00'))
    c.restore()
    for(let i=0;i<32+g.side/5;i++){
      const u=(i*73+20*sin(t*.7+i)+382+g.side)%(360+g.side*2)-g.side,v=493+g.extraY-(i*139+t*(9+i%9))%(523+g.above+g.extraY)
      circle(u,v,1+i%5,'#ffffff12','#ffffff42',.9)
      if(i%5>2)circle(u-1,v-2,1,'#ffffff8a')
    }
    if(region%reefs.length===5)for(let i=0;i<21;i++)circle(180+150*sin(i*31+t*.6),470-(i*45+t*48)%385,1+i%4,'#ffb5588f')
    if(region%reefs.length===6)for(let i=0;i<8;i++)path('M'+(i*49-10)+' 0l24 '+(65+26*sin(i*4))+'l31 -96Z','#edffffa1')
    c.save();c.translate(0,g.extraY)
    if(g.side){
      c.fillStyle=rock;c.fillRect(-g.side,459,360+2*g.side,500)
      for(let i=0;i<g.side/38;i++)for(const sign of [-1,1])ellipse(180+sign*(210+i*38),466,44,20+(i*43)%98,rock)
    }
    path('M0 307Q50 339 68 425Q164 463 274 421Q319 380 360 340V1000H0Z',rock+'73')
    for(let i=0;i<12;i++){
      const h=26+(i*37)%60
      c.save();c.translate(i<6?i*10:360-(i-6)*10,474);c.scale(i<6?1:-1,1);c.rotate(.13*sin(t+i))
      c.scale(.73,h/80)
      if(region%reefs.length===2||i%2){
        path('M0 0Q-21 -32 2 -50Q13 -62 1 -80Q31 -53 10 -36Q-6 -23 0 0Z',i%3?coral:tip)
      }else if(region%reefs.length===4){
        path('M-10 0L-13 -58L-5 -80L8 -54L9 0Z',coral)
        path('M-5 -80L8 -54L9 0L1 -48Z',tip)
      }else{
        path('M0 0Q-7 -33 0 -76M-1 -41Q16 -37 16 -57M-1 -20Q-19 -25 -16 -45',null,coral,8)
        for(const [a,b] of [[0,-76],[16,-57],[-16,-45]])circle(a,b,4,tip)
      }
      c.restore()
    }
    path('M0 451Q34 439 103 465Q215 486 302 452Q330 444 360 459V1000H0Z',rock)
    for(let i=0;i<18;i++)ellipse(i*22,471+6*sin(i*7),3+i%5,3,'#ffffff45')
    c.restore()
  }
function animal(k,wave,danger){
    const edge='#40304e',rim='#fff5de'
    function eye(u,v,r=5){
      circle(u,v,r+1,rim);circle(u+.6,v,r,edge);circle(u+1.8,v-r*.4,r*.35,'white')
    }
    const coral='#ff744e'
    if(k===0){
      path('M-19 5Q-17 -26 15 -13Q29 -9 25 3Q20 16 8 10Q-8 0 -9 16L-22 22L-19 12L-30 9Z','#ffad92',edge,2)
      path('M-13 -6L-5 3M-5 -12L1 -1M7 -14L9 4',null,rim,3)
      path('M15 -10Q17 -30 31 -23M19 -8Q31 -21 35 -14',null,'#ff805f',2)
      eye(18,-3);return
    }
    if(k===2){
      for(const side of [-1,1]){
        c.save();c.scale(side,1)
        for(let i=0;i<3;i++){
          c.save();c.translate(9+i*4,7-i*3);c.rotate((i%2?1:-1)*wave*.22)
          path('M0 0L9 3L12 12',null,edge,5);path('M0 0L9 3L12 12',null,coral,3);c.restore()
        }
        path('M13 1Q30 1 27 -12',null,edge,6)
        c.save();c.translate(27,-13);c.rotate(.3*wave)
        path('M-8 4Q-14 -10 -3 -12L1 -4L7 -13Q17 0 6 6Q0 11 -8 4Z',coral,edge,2);c.restore()
        c.restore()
      }
      ellipse(0,2,22,15,grad(-14,17,'#ffb346','#ff594b'),0,edge,2)
      for(let j of [-1,1]){eye(j*10,-9,6);ellipse(j*13,4,4,2,'#ffbac2')}
      path('M-5 5Q0 11 5 5',null,edge,2);return
    }
    if(k===6){
      for(let i=-2;i<=2;i++){c.save();c.translate(i*9,3);c.rotate(wave*.28+i*.08);path('M0 0Q-8 9 0 15T1 27',null,'#fec7ff',4);c.restore()}
      path('M-25 6Q-24 -25 0 -25Q24 -24 25 6Q18 13 10 6Q0 14 -10 6Q-18 13 -25 6Z',grad(-25,11,'#ffe3ff','#cc78f4'),edge,2)
      eye(-8,-4,4);eye(9,-4,4);ellipse(-8,-16,6,3,'#fff9');return
    }
    if(k===8){
      path('M-12 0Q-35 -4 -48 '+wave*12,null,edge,3)
      c.scale(1,.86+wave*.14)
      path('M-20 0Q-18 -10 -29 -31Q3 -22 25 -7Q35 0 25 7Q4 21 -29 31Q-17 11 -20 0Z',grad(-24,22,'#84ddff','#5866bc'),edge,2)
      for(const j of [-1,1]){eye(15,j*6,4);for(let i=0;i<4;i++)circle(-11+i*5,j*(14-i*1.5),1.6,rim)}
      return
    }
    if(k===4){
      path('M-14 0L-34 -12V12Z','#ff912e',edge,2)
      c.save();c.rotate(.06*wave)
      for(let i=0;i<15;i++){c.rotate(PI*2/15);path('M-4 -20L0 -29L4 -20','#ffbd42',edge,1.2)}
      circle(0,0,23,grad(-22,22,'#ff9c2d','#ffda53','#fff3c6'),edge,2)
      for(let i=0;i<6;i++)circle(-12+6*(i%3),-9+10*Math.floor(i/3),2,'#cb783a')
      eye(11,-5,6);circle(19,6,4,coral,edge,1.3);c.restore();return
    }
    if(k===5){
      path('M-17 -4L-7 -33Q7 -23 19 -9L23 7Q13 17 -11 34L-17 4L-30 16V-18Z','#ffdd4e',edge,2)
      ellipse(0,0,25,19,'#ffcd4d',0,edge,1.6)
      path('M-12 -16Q-16 0 -12 16M0 -17Q-6 -1 0 17',null,'#6744a8',6)
      eye(14,-3,6);return
    }
    const shark=k===7||k===10||k===12
    const col=k===3?'#ff812e':k===1?'#67dfe8':k===10?'#5675a7':k===12?'#397499':k===9?'#4d95d5':shark?'#7f96c6':'#419bc4'
    c.save();c.translate(-21,0);c.rotate(wave*.29)
    path(shark?'M4 0L-14 -22L-12 -4L-4 0L-14 14Z':'M6 0L-14 -13Q-10 0 -14 13Z',col,edge,1.8);c.restore()
    if(k===9)path('M18 -4L51 -6L21 2Z','#91e8ff',edge,1.7)
    if(shark)path('M-14 -8Q-9 -16 -15 -27Q0 -23 5 -9Z',col,edge,1.8)
    else path('M-15 -7Q-3 -26 10 -10Z',col,edge,1.7)
    const height=k===1?10:k===3?18:14
    ellipse(0,0,30,height,grad(-height,height,col,col,'#fffcdf'),0,edge,1.7)
    if(k===3)path('M-15 -14Q-20 -2 -15 14M4 -16Q-3 0 4 16',null,rim,6)
    if(k===10)path('M-15 -11L-12 -5M-8 -12L-4 -4M-1 -13L3 -6',null,edge,2.5)
    if(k===12)for(let i=0;i<12;i++)circle(-16+i%6*5,-8+Math.floor(i/6)*6,1.4,rim)
    if(k===1||k===11)path('M-22 0Q-4 -4 6 -1',null,'#fffaaa',2)
    if(shark){
      path('M-9 5Q-13 12 -18 18Q-4 17 2 7',col,edge,1.6)
      path('M10 5Q17 15 27 4Z',edge,edge,1)
      path('M13 5L15 8L17 5L19 8L21 5L23 7L25 5Z','white')
      if(danger)path('M9 -11L18 -7',null,edge,2)
    }else{
      ellipse(-6,5,8,4,col,-.36+wave*.18,edge,1.2)
      path('M17 4Q21 8 24 3',null,edge,1.7)
    }
    eye(16,-3,k===1?4:5)
  }

  function drawFish(f){
    const danger=f.amount>=size,r=f.amount*scale

    const wave=sin(g.t*8+f.phase)
    if(danger&&(f.x<0&&f.v>0||f.x>360&&f.v<0)){
      const edge=f.x<0?12:348
      circle(edge,f.y,10,'#f84863','#fff',2);text('!',edge,f.y+1,16,'white')
      return
    }
    c.save();c.translate(f.x,f.y);c.scale(Math.sign(f.v)*r/30,r/30);c.rotate(wave*.07)
    animal(f.kind,wave,danger)
    c.restore()
    if(danger){
      circle(f.x,f.y-r*.7-7,9,'#f84863','#fff',1.7)
      text('!',f.x,f.y-r*.7-6,15,'#fff')
    }
  }
  function draw(){
    ocean()
    if(pearl){const {x:u,y:v}=pearl;circle(u,v,20+2*sin(g.t*5),'#ffffff35');circle(u,v,12,grad(v-12,v+12,'white','#a9fcff','#de95fa'),'white',2);circle(u-4,v-5,3,'white');g.item('star',u+9,v-11,12)}
    for(const f of swimmers)drawFish(f)
    const r=radius(),t=g.t
    c.save();c.translate(x,y);c.scale(face,1)
    if(boost){circle(0,0,130,'#97fff727','#ccfaff5c',1.5);for(let i=0;i<6;i++)g.item('star',(r+9)*cos(i*PI/3+t*3),(r+9)*sin(i*PI/3+t*3),13)}
    if(shield>0)c.globalAlpha=.76+.24*cos(t*16)
    for(let i=1;i<=3;i++)circle(-r-i*7,4*sin(t*6+i),5-i,'#ffffff6a')
    c.save();c.translate(-r*.82,0);c.rotate(sin(t*7)*.25);c.scale(r/30,r/30)
    path('M5 0Q-26 -30 -20 -11L-18 0L-20 11Q-26 30 5 0','#ffa1b8','#ffecf3',2)
    c.restore()
    circle(0,0,r,'#d2faff94','#fff',2.6)
    g.pet(0,0,r*(1.69+.13*sin(PI*chew/.22)),shield>0&&!boost&&arrival<=0?'sad':chew?'wow':'happy',.12*sin(t*5))
    ellipse(-r*.53,-r*.56,r*.23,r*.11,'#ffffffbb',-.68)
    c.restore()
    c.save();c.translate(0,g.hudY)
    round(7,6,346,48,16,'#133052d9','#ffffff88',1.2)
    text(reef()[0],18,22,14,'#fff','left')
    text(lengthLabel(size)+' / '+lengthLabel(base()*2),282,22,13,'#fff4aa')
    round(18,36,324,8,4,'#06163575')
    round(18,36,Math.max(4,324*(size/base()-1)),8,4,'#ffcf55')
    g.lives=health
    c.restore();c.save();c.translate(0,g.extraY)
    g.counter='Bölge '+(region+1)
    if(boost||combo>=3){round(202,436,148,30,14,'#173659dc');text((boost?'İnci '+Math.ceil(boost)+' sn   ':'Seri '+combo+'   ')+'×'+min(4,1+Math.floor(combo/3)),276,451,14,'#ffec99')}
    c.restore()
    if(labelTime>0&&arrival<=0){
      c.save();c.translate(0,g.hudY);c.globalAlpha=min(1,labelTime*3)
      round(75,60,210,26,13,'#133052ca')
      text(lastMeal+'  •  '+lengthLabel(size),180,73,13,'#fff')
      c.restore()
    }
    if(arrival>0){
      c.save();c.globalAlpha=min(1,arrival*2)
      round(63,69,234,40,20,'#ffffffed')
      text(reef()[0],180,90,19)
      c.restore()
    }
  }
  return {draw,update,down:move,move(u,v,id,type){
    // A tap targets the exact animal. During a drag keep Mimi above the thumb.
    const lift=type==='touch'?Math.min(48,Math.max(0,480+g.extraY-v)*.48):0
    move(u,v-lift)
  },key(code,on){on?keys.add(code):keys.delete(code)}}
}
