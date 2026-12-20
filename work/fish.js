// The camera pulls back at each new reef. Sizes are measured in the same
// units throughout a run, so even an old predator can become a snack.
const reefs=[
  ['İnci Koyu','#8cf6dd','#37bad7','#23649e','#1968a2','#ff8277','#ffe1a3'],
  ['Mercan Bahçesi','#ffdaac','#e187ac','#6950a0','#603a87','#ff7666','#ffe499'],
  ['Yosun Ormanı','#ceef93','#44c5a4','#155575','#145768','#47d37e','#c4fc80'],
  ['Ay Işığı','#96b8ff','#6266c7','#252056','#34256e','#db87fe','#ffc5e2'],
  ['Kristal Çukuru','#437caa','#254476','#101939','#202a55','#48dadf','#92feff']
]
const {sin,cos,hypot,min,max,PI}=Math
const limit=(x,a,b)=>min(b,max(a,x)),rand=(a,b)=>a+Math.random()*(b-a)
export function fish(g){
  const {c,circle,ellipse,round,path,grad,text}=g
  const keys=new Set(),swimmers=[]
  let x=180,y=233,tx=x,ty=y,face=1,health=3,shield=0,chew=0
  let region=0,size=10,scale=1.9,spawn=0,serial=0,arrival=0
  const base=()=>10*2**region
  const reef=()=>reefs[region%reefs.length]
  const radius=()=>size*scale
  const move=(u,v)=>{tx=u;ty=v}
  function populate(initial=false){
    const side=Math.random()<.5?1:-1
    const dangerous=!initial&&serial%(region>=3?3:4)===2
    const amount=dangerous?rand(1.14,1.49)*size:rand(.46,.9)*size
    const speed=rand(46,79)+min(52,region*7+g.t*.13)
    const px=initial?[60,275,48,296,134][serial]:side>0?-65:425
    let py=initial?[110,165,303,374,396][serial]:rand(108,408)
    for(let i=0;i<5&&swimmers.some(f=>Math.abs(f.x-px)<74&&Math.abs(f.y-py)<53);i++)py=rand(108,408)
    swimmers.push({x:px,y:py,mid:py,v:side*speed,amount,phase:rand(0,PI*2),kind:(serial++ +region)%4})
  }
  for(let i=0;i<5;i++)populate(true)
  g.hint('Küçükleri ye • Ünlemli balıklardan kaç')
  function update(dt){
    shield=max(0,shield-dt);chew=max(0,chew-dt);arrival=max(0,arrival-dt)
    scale+=(19/base()-scale)*(1-Math.exp(-4*dt))
    const r=radius()
    const dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-keys.has('ArrowUp')
    let vx=dx||dy?dx*70:tx-x,vy=dx||dy?dy*70:ty-y
    const damp=min(10,247/max(1,hypot(vx,vy)))
    x=limit(x+vx*damp*dt,r,360-r);y=limit(y+vy*damp*dt,57+r,480-r)
    if(dx||dy)move(x,y)
    if(Math.abs(vx)>5)face=vx>0?1:-1
    spawn-=dt
    if(spawn<=0&&swimmers.length<10){populate();spawn=max(.41,.76-region*.055)}
    for(let i=swimmers.length-1;i>=0;i--){
      const f=swimmers[i]
      f.x+=dt*f.v;f.y=f.mid+17*sin(g.t*1.8+f.phase)
      if(f.x>432||f.x<-72){swimmers.splice(i,1);continue}
      const fr=f.amount*scale
      if(f.x<0||f.x>360||hypot(x-f.x,(y-f.y)*1.18)>r*.84+fr*.83)continue
      const good=f.amount<size
      if(!good&&shield>0)continue
      swimmers.splice(i,1)
      if(!good){
        shield=2;health--
        g.burst(x,y,'#ff6677');g.tone(260,.26,'triangle',95)
        if(!health){g.end(reef()[0]+' • '+lengthLabel(size));return}
        continue
      }
      chew=.22
      g.add(Math.ceil(4*f.amount/base())+region,f.x,f.y)
      g.tone(415*size/base(),.1,'sine',890);g.burst(f.x,f.y,'#ffe480')
      size+=min(.16*base(),f.amount*(.122/(1+min(region,8)*.11)))
      if(size>=2*base()){
        region++;health=min(3,health+1);arrival=2.25;shield=2.5
        g.burst(180,110,reef()[6]);g.tone(535,.45,'sine',1270)
        g.hint('Yeni bölge • '+reef()[0]+'   ·   '+lengthLabel(size))
        spawn=0;break
      }
    }
  }
  function lengthLabel(value){
    return value<100?Math.floor(value)+' cm':value<1000?(value/100).toFixed(1).replace('.',',')+' m':value<100000?Math.floor(value/100)+' m':Math.floor(value/100000)+' km'
  }
  function ocean(){
    const [,top,mid,bottom,rock,coral,tip]=reef(),t=g.t
    c.fillStyle=grad(0,480,top,mid,bottom);c.fillRect(0,0,360,480)
    c.save();c.translate(16*sin(t*.44),0)
    path('M40 0H100L-43 356H-147ZM154 0H172L56 377H2ZM299 0H360L224 438H75Z',grad(0,410,'#ffffff35','#ffffff00'))
    c.restore()
    for(let i=0;i<32;i++){
      const u=(i*73+20*sin(t*.7+i)+382)%360,v=493-(i*139+t*(9+i%9))%523
      circle(u,v,1+i%5,'#ffffff12','#ffffff42',.9)
      if(i%5>2)circle(u-1,v-2,1,'#ffffff8a')
    }
    path('M0 307Q50 339 68 425Q164 463 274 421Q319 380 360 340V480H0Z',rock+'73')
    for(let i=0;i<12;i++){
      const h=26+(i*37)%60
      c.save();c.translate(i<6?i*10:360-(i-6)*10,474);c.scale(i<6?1:-1,1);c.rotate(.13*sin(t+i))
      c.scale(.73,h/80)
      if(region%5===2||i%2){
        path('M0 0Q-21 -32 2 -50Q13 -62 1 -80Q31 -53 10 -36Q-6 -23 0 0Z',i%3?coral:tip)
      }else if(region%5===4){
        path('M-10 0L-13 -58L-5 -80L8 -54L9 0Z',coral)
        path('M-5 -80L8 -54L9 0L1 -48Z',tip)
      }else{
        path('M0 0Q-7 -33 0 -76M-1 -41Q16 -37 16 -57M-1 -20Q-19 -25 -16 -45',null,coral,8)
        for(const [a,b] of [[0,-76],[16,-57],[-16,-45]])circle(a,b,4,tip)
      }
      c.restore()
    }
    path('M0 451Q34 439 103 465Q215 486 302 452Q330 444 360 459V480H0Z',rock)
    for(let i=0;i<18;i++)ellipse(i*22,471+6*sin(i*7),3+i%5,3,'#ffffff45')
  }
  function drawFish(f){
    const danger=f.amount>=size,r=f.amount*scale
    const [color,fin]=[['#ffac3c','#fb6841'],['#ee80c1','#be4ea1'],['#89e961','#379777'],['#64d8fc','#4675cd']][f.kind]
    const wave=sin(g.t*8+f.phase)
    if(danger&&(f.x<0&&f.v>0||f.x>360&&f.v<0)){
      const edge=f.x<0?12:348
      circle(edge,f.y,10,'#f84863','#fff',2);text('!',edge,f.y+1,16,'white')
      return
    }
    c.save();c.translate(f.x,f.y);c.scale(Math.sign(f.v)*r/30,r/30);c.rotate(wave*.07)
    c.save();c.translate(-18,0);c.rotate(wave*.25)
    path('M0 0Q-24 -23 -23 -14L-21 0L-23 14Q-24 23 0 0Z',fin,'#573659',1.5)
    c.restore()
    path('M-15 -11Q-6 -32 10 -14Z',fin,'#573659',1.5)
    ellipse(0,0,29,18,grad(-18,17,color,color,'#ffefbd'),0,'#563b61',1.8)
    if(f.kind%2===0)path('M-13 -14Q-21 -4 -14 13M-3 -16Q-8 -9 -6 1',null,'#fff5d5',5)
    else for(const [u,v] of [[-13,-8],[-19,1],[-4,-10]])circle(u,v,3,'#fff1b2')
    ellipse(-6,6,9,5,fin,-.36+wave*.18)
    circle(14,-3,7,'white');circle(15,-3,5,'#372841');circle(17,-5,2,'white')
    path('M16 7Q21 11 24 5',null,'#573659',1.8)
    c.restore()
    if(danger){
      circle(f.x,f.y-r*.7-7,9,'#f84863','#fff',1.7)
      text('!',f.x,f.y-r*.7-6,15,'#fff')
    }
  }
  function draw(){
    ocean()
    for(const f of swimmers)drawFish(f)
    const r=radius(),t=g.t
    c.save();c.translate(x,y);c.scale(face,1)
    if(shield>0)c.globalAlpha=.76+.24*cos(t*16)
    for(let i=1;i<=3;i++)circle(-r-i*7,4*sin(t*6+i),5-i,'#ffffff6a')
    circle(0,0,r,'#d2faff94','#fff',2.6)
    g.pet(0,0,r*(1.69+.13*sin(PI*chew/.22)),shield>0&&arrival<=0?'sad':chew?'wow':'happy',.12*sin(t*5))
    ellipse(-r*.53,-r*.56,r*.23,r*.11,'#ffffffbb',-.68)
    c.restore()
    round(7,6,346,48,16,'#133052d9','#ffffff88',1.2)
    text(reef()[0],18,22,14,'#fff','left')
    text(lengthLabel(size)+' / '+lengthLabel(base()*2),222,22,13,'#fff4aa')
    round(18,36,258,8,4,'#06163575')
    round(18,36,Math.max(4,258*(size/base()-1)),8,4,'#ffcf55')
    for(let i=0;i<3;i++){c.save();c.globalAlpha=i<health?1:.18;g.item('heart',293+i*21,30,20);c.restore()}
    if(arrival>0){
      c.save();c.globalAlpha=min(1,arrival*2)
      round(63,69,234,40,20,'#ffffffed')
      text(reef()[0],180,90,19)
      c.restore()
    }
  }
  return {draw,update,down:move,move,key(code,on){on?keys.add(code):keys.delete(code)}}
}
