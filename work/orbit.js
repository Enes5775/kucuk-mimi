// A rotating parcel launcher. The destination drifts while the parcel travels.
export function orbit(g){
 const {c,circle,text,round,item}=g,{sin,cos,PI,hypot}=Math
 const tau=PI*2
 let a=-2.5,goal=-PI/2,speed=2.32,drift=-.28,dir=1,travel=0,lives=3,delivered=0,combo=0,cool=0,win=false
 const radius=()=>Math.max(25,40-delivered*.85)
 const destination=()=>[180+135*cos(goal),223+135*sin(goal)]
 const launch=54,ring=91,outer=135,velocity=620
 const crossing=(ring-launch)/velocity,arrival=(outer-launch)/velocity
 let spin=1.7,discs=0,rate=-1.68,blocked=false,pressed=false
 const chord=(radius,angle)=>2*radius*Math.abs(sin(angle*.5))
 function obstructed(seconds){
  for(let i=0;i<discs;i++){
   if(chord(ring,spin+rate*seconds+i*tau/discs-a)<21)return true
  }
  return false
 }
 function send(){
  if(travel||cool||!lives)return
  travel=launch;pressed=true;blocked=false;g.tone(240,.19,'triangle',790)
 }
 function update(dt){
  const wait=Math.min(cool,dt)
  cool-=wait;dt-=wait
  if(!dt||!lives)return
  // Evaluate both crossings at the exact instant the parcel reaches the ring.
  // Preview and flight share the same speed, even on slower phones.
  const step=travel?Math.min(dt,(outer-travel)/velocity):dt
  const through=travel&&travel<ring&&travel+velocity*step>=ring
  blocked=through&&obstructed((ring-travel)/velocity)
  const elapsed=blocked?(ring-travel)/velocity:step
  goal=(goal+elapsed*drift)%tau;spin=(spin+elapsed*rate)%tau
  if(!travel){a=(a+dir*elapsed*speed)%tau;return}
  travel+=elapsed*velocity
  if(!blocked&&travel<outer-.0001)return
  const x=180+travel*cos(a),y=223+travel*sin(a),[u,v]=destination()
  const error=chord(outer,a-goal)
  win=!blocked&&error<radius()+5
  if(win){
   delivered++;combo=error<14?combo+1:0
   g.add(combo?3+Math.min(4,combo):1,u,v)
   g.burst(u,v,'#fff5ad');g.tone(620+combo*15,.28,'sine',1230)
   speed=Math.min(5.15,2.32+.135*delivered)
   dir=Math.floor(delivered/4)%2?-1:1
   drift=-dir*Math.min(1.26,.28+delivered*.06)
   discs=delivered<2?0:Math.min(4,1+Math.floor((delivered-2)/4))
   rate=-dir*Math.min(3.9,1.68+delivered*.115)
   goal=a+dir*(1.6+Math.random()*3.05)
  }else{
   lives--;combo=0;g.burst(x,y,'#ff83ab');g.tone(320,.27,'triangle',113)
   if(!lives)g.end(delivered+' paket teslim ettin!')
  }
  cool=win ? .11 : .19;travel=0
 }
 function draw(){
  g.lives=lives;g.sky('night')
  const [x,y]=destination(),r=radius(),d=travel||launch
  c.save()
  c.setLineDash([3,9]);circle(180,223,135,null,'#ffe7ff99',2);c.restore()
  const danger=!travel&&obstructed(crossing)
  const aligned=!travel&&chord(outer,a-goal-drift*arrival)<r+5
  const tint=danger?'#ff708d':aligned?'#89ffda':'#fff9c7'
  if(discs){
   circle(180,223,ring,null,'#ffb7df55',2)
   for(let i=0;i<discs;i++){
    const angle=spin+i*tau/discs
    c.save();c.translate(180,223);c.rotate(angle)
    for(let j=1;j<=5;j++){
     const lag=-Math.sign(rate)*j*.066
     circle(ring*cos(lag),ring*sin(lag),6-j,'#ff93bc99')
    }
    c.translate(ring,0);c.rotate(-angle)
    circle(0,0,12,'#dc3164','#ffecf5',2)
    c.beginPath();c.moveTo(-4,-4);c.lineTo(4,4);c.moveTo(-4,4);c.lineTo(4,-4)
    c.lineWidth=2.6;c.strokeStyle='#fff';c.stroke();c.restore()
   }
  }
  for(let j=1;j<6;j++){
   const q=goal-Math.sign(drift)*(.26+j*.061)
   circle(180+135*cos(q),223+135*sin(q),5-j*.65,'#ffdb9288')
  }
  circle(x,y,r+5+sin(g.t*5)*2,'#ffeea12e','#fff5b3',2)
  circle(x,y,r,g.grad(y-r,y+r,'#fff6b1','#ff9987'),'#fff8e3',2)
  circle(x-r*.47,y-r*.48,r*.17,'#e58c7666')
  for(const j of [-1,1]){
   circle(x+j*10,y,3,'#563343')
   g.ellipse(x+j*15,y+6,4,2.4,'#ff8891')
  }
  c.beginPath();c.arc(x,y,5,.25,PI-.25);c.strokeStyle='#723952';c.lineWidth=2;c.stroke()
  for(let i=1;i<7;i++){
   const l=d+i*10
   if(l<(danger?80:122))circle(180+l*cos(a),223+l*sin(a),aligned?3.8:2.6,tint)
  }
  circle(180,223,43,'#fffeff39',cool&&!win?'#ff718e':tint,aligned?4:2)
  g.pet(180,222+2*sin(g.t*4),78,cool?(win?'wink':'sad'):'happy',cos(a)*.13)
  const px=180+d*cos(a),py=223+d*sin(a)
  c.save();c.translate(px,py);c.rotate(.22*sin(g.t*5))
  round(-14,-10,28,23,5,'#ff5987','#fff3c9',2)
  round(-16,-13,32,8,3,'#ff97ab','#fff3c9',2)
  round(-3,-12,6,24,1,'#ffe277');item('heart',0,-13,13);c.restore()
  // Move the status into thumb reach without covering the orbit.
  c.save();c.translate(0,(g.extraY||0)*.6+(pressed?3:0))
  round(76,424,208,38,19,'#392664ab','#eedaff',1.6)
  text(delivered+' paket'+(combo?'   ★  '+combo+' tam isabet':''),180,443,15,'#fff7df');c.restore()
 }
 return {draw,update,down:send,up(){pressed=false},cancel(){pressed=false},key(code,on){if(code==='Space'){if(on)send();else pressed=false}}}
}
