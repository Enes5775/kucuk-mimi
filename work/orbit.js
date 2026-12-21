// A rotating parcel launcher. The destination drifts while the parcel travels.
export function orbit(g){
 const {c,circle,text,round,item}=g,{sin,cos,PI,hypot}=Math
 const tau=PI*2
 let a=-2.5,goal=-PI/2,speed=1.12,drift=0,dir=1,travel=0,lives=3,delivered=0,combo=0,cool=0,win=false
 const radius=()=>Math.max(26,43-delivered*.7)
 const destination=()=>[180+135*cos(goal),223+135*sin(goal)]
 function send(){
  if(travel||cool||!lives)return
  travel=53;g.tone(240,.19,'triangle',790)
 }
 function update(dt){
  cool=Math.max(0,cool-dt)
  if(cool)return
  goal+=dt*drift
  if(!travel){a+=dir*dt*speed;return}
  travel+=dt*390
  const x=180+travel*cos(a),y=223+travel*sin(a),[u,v]=destination()
  if(travel<135)return
  const error=hypot(x-u,y-v)
  win=error<radius()+5
  if(win){
   delivered++;combo=error<14?combo+1:0
   g.add(combo?3+Math.min(4,combo):1,u,v)
   g.burst(u,v,'#fff5ad');g.tone(620+combo*15,.28,'sine',1230)
   speed=Math.min(2.8,1.12+.075*delivered)
   dir=delivered%4<2?1:-1
   drift=delivered>=4?-dir*Math.min(.46,.11+delivered*.014):0
   goal=a+dir*(1.3+Math.random()*3.5)
  }else{
   lives--;combo=0;g.burst(x,y,'#ff83ab');g.tone(320,.27,'triangle',113)
   if(!lives)g.end(delivered+' paket teslim ettin!')
  }
  cool=.42;travel=0
 }
 function draw(){
  g.lives=lives;g.sky('night')
  const [x,y]=destination(),r=radius(),d=travel||53
  c.save()
  c.setLineDash([3,9]);circle(180,223,135,null,'#ffe7ff99',2);c.restore()
  for(let i=0;i<4;i++){
   const angle=g.t*.25+i*PI/2
   item('star',180+105*cos(angle),223+105*sin(angle),11,.3*sin(g.t+i))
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
   if(l<128)circle(180+l*cos(a),223+l*sin(a),3,'#fff9c7')
  }
  circle(180,223,43,'#fffeff39','#fff',2)
  g.pet(180,222+2*sin(g.t*4),78,cool?(win?'wink':'sad'):'happy',cos(a)*.13)
  const px=180+d*cos(a),py=223+d*sin(a)
  c.save();c.translate(px,py);c.rotate(.22*sin(g.t*5))
  round(-14,-10,28,23,5,'#ff5987','#fff3c9',2)
  round(-16,-13,32,8,3,'#ff97ab','#fff3c9',2)
  round(-3,-12,6,24,1,'#ffe277');item('heart',0,-13,13);c.restore()
  round(76,424,208,38,19,'#392664ab','#eedaff',1.6)
  text(delivered+' paket'+(combo?'   ★  '+combo+' tam isabet':''),180,443,15,'#fff7df')
 }
 return {draw,update,down:send,key(code,pressed){if(pressed&&code==='Space')send()}}
}
