// Horizontal coordinates are lanes, longitudinal distances are metres.
export function runner(g){
 const {c,ellipse,round,circle,item,text,path,grad}=g
 const {sin,cos,min,max,abs,floor}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const pink='#fa5180',ink='#58364c',cream='#fff7dd'
 const rows=[]
 let lane=0,x=0,dist=0,life=3,blink=0,jump=0,slide=0,chain=0,magnet=0
 let next=25,count=0,safe=0,pointer=null,points=0
 const deck=['rock','log','branch']
 function spawn(){
   // Always leave a walkable route at most one lane away. Hearts mark that route.
   const prior=safe
   safe=count===0?-1:safe===0?(Math.random()<.5?-1:1):Math.random()<.72?0:safe
   const blocks=[null,null,null]
   for(let i=-1;i<=1;i++)if(i!==safe){
     if(count<3)blocks[i+1]=deck[count]
     else if(count>6||i===prior||Math.random()<.7)blocks[i+1]=deck[floor(Math.random()*3)]
   }
   if(!blocks.some(Boolean))blocks[safe===0?0:1]='log'
   rows.push({z:next,blocks})
   for(let i=0;i<3;i++)rows.push({z:next-4.8+i*2.4,lane:safe})
   next+=max(15,20-count*.18)+Math.random()*2
   count++
 }
 function steer(dir){
   if(dir==='up'){
     if(jump>0)return
     slide=0;jump=.8;g.tone(380,.18,'sine',895)
   }else if(dir==='down'){
     jump=0;slide=.68;g.tone(345,.13,'triangle',146)
   }else lane=clamp(lane+dir,-1,1)
 }
 const keymap={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:'up',Space:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}
 function move(a,b){
   if(!pointer)return
   const dx=a-pointer.a,dy=b-pointer.b
   if(max(abs(dx),abs(dy))<pointer.threshold)return
   pointer=null
   steer(abs(dx)>abs(dy)?Math.sign(dx):dy<0?'up':'down')
 }
 g.hint('← → Şerit değiştir   •   ↑ Zıpla   •   ↓ Kay')
 function update(dt){
   const speed=10.5+15*(1-Math.exp(-dist/860))
   dist+=speed*dt
   if(dist>=points+10){points+=10;g.add(1,180,56)}
   blink=max(0,blink-dt);magnet=max(0,magnet-dt)
   jump=max(0,jump-dt);slide=max(0,slide-dt)
   x+=clamp(lane-x,-dt*6.7,dt*6.7)
   while(next<dist+65)spawn()
   for(let row of rows){
     if(row.hit||row.z-dist>.35)continue
     row.hit=true
     if(row.blocks){
       const type=row.blocks[Math.round(x)+1]
       if(!type||blink||type==='log'&&jump>.095&&jump<.775||type==='branch'&&slide)continue
       blink=1.55;life--;chain=0;magnet=0
       g.tone(258,.3,'triangle',82);g.burst(180+x*101,345,pink)
       if(!life){g.end(floor(dist)+' metre koştun!');return}
     }else if(magnet||abs(row.lane-x)<.56){
       row.taken=true
       const xx=180+101*x
       g.add(magnet?4:2,xx,310)
       g.tone([523,659,784,880,1046][chain%5],.105,'sine',880+chain*36)
       if(!magnet&&++chain===12){
         chain=0;magnet=5;g.burst(xx,330,'#ffdf48')
         g.tone(620,.36,'triangle',1480)
       }
     }else chain=0
   }
   while(rows[0]?.z<dist-3.4)rows.shift()
 }
 // The camera eases into each turn while the collision model remains lane-relative.
 function project(depth,l){
   const s=14/(14+depth)
   return [180+l*101*s+sin(dist*.023)*58*(1-s)**2,92+301*s,s]
 }
 function local(a,b,size,fn){
   c.save();c.translate(a,b);c.scale(size,size);fn();c.restore()
 }
 function forest(){
   c.fillStyle=grad(0,180,'#78d6f7','#fff3b2');c.fillRect(-g.side,-g.above,360+2*g.side,200+g.above)
   circle(210,75,43,'#fffde273');circle(210,75,30,'#fffede')
   item('cloud',58,73,74);item('cloud',304,52,83)
   for(let i=-1-Math.ceil(g.side/60);i<9+g.side/60;i++){
     const a=i*60-(dist*.6)%60
     ellipse(a,149,59,44+22*sin(i*8+floor(dist*.01)*8),'#93d8b5')
   }
   c.fillStyle=grad(143,480,'#b6df75','#62b876');c.fillRect(-g.side,143,360+2*g.side,337+g.below)
   function stripe(l,r,color){
     c.beginPath()
     for(let i=0;i<=17+Math.ceil(g.below/21);i++){
       const [a,b]=project(14/(.166+i*.07)-14,l)
       if(i)c.lineTo(a,b);else c.moveTo(a,b)
     }
     for(let i=17+Math.ceil(g.below/21);i>=0;i--){
       const [a,b]=project(14/(.166+i*.07)-14,r)
       c.lineTo(a,b)
     }
     c.closePath();c.fillStyle=color;c.fill()
   }
   stripe(-1.57,1.57,'#ffe69b')
   stripe(-1.5,1.5,grad(140,480,'#ffeaa4','#e99b70'))
   stripe(-.5,.5,'#ffedba3d')
   for(let d=60-dist%3;d>=-3;d-=3){
     for(let side of [-1,1]){
       const [a,b,s]=project(d,side*.5)
       round(a-2*s,b,4*s,14*s*s,2*s,'#fff6bdbe')
       const k=floor((dist+d+.1)/3)
       const [u,v,r]=project(d,(.3+.85*sin(k*8))*side)
       ellipse(u,v,6*r,1.6*r,'#bf75583b')
     }
   }
   for(let d=60-dist%6;d>=-3;d-=6){
     for(let sign of [-1,1]){
       const k=floor((dist+d+.1)/6)*sign
       const [a,b,s]=project(d,sign*(2.1+.18*cos(k)))
       local(a,b,s,()=>{
         c.scale(sign,1)
         ellipse(0,0,81,14,'#23604544')
         round(-27,-244,58,250,18,'#805345')
         round(-21,-230,18,224,9,'#aa6e4c')
         const top=-207+sin(k)*34
         circle(8,top,101,k%3?'#327f65':'#4d9780')
         circle(-36,top-31,67,'#55b976')
         circle(-46,top-63,54,'#8bce62')
         circle(-37,-19,30,'#3a9d66');circle(-54,-26,19,'#8acf60')
         if(k%2)item('flower',-51,-19,26)
         else{
           round(-52,-18,10,18,4,cream)
           ellipse(-47,-20,17,10,'#ff7372')
           circle(-52,-23,4,cream);circle(-41,-20,3,cream)
         }
       })
     }
   }
 }
 function obstacle(type){
   ellipse(0,0,46,9,'#783e473d')
   if(type==='rock'){
     path('M-41 -4L-36 -62L-17 -84L15 -88L39 -60L42 -4Q8 1 -41 -4Z','#756885','#514761',3)
     path('M-36 -59L-13 -79L5 -81L-10 -59L-20 -17L-32 -19Z','#a397ae')
     path('M-39 -52L-36 -70Q-28 -96 -2 -89Q28 -98 40 -57L22 -64L11 -48L1 -63L-21 -55L-30 -63Z','#81c95a','#537f53',3)
     circle(0,-33,16,'#e4555c',cream,2);round(-10,-36,20,6,3,cream)
   }else if(type==='log'){
     round(-42,-35,83,34,10,'#a65537','#713f38',3)
     round(-31,-29,58,5,2,'#e58e50')
     ellipse(33,-18,10,16,'#ffca81',0,'#784331',3)
     ellipse(33,-18,5,10,'#e69755')
     path('M-16 -11L-4 -23L8 -11',null,cream,5)
     item('leaf',16,-36,20)
   }else{
     round(-44,-99,10,99,5,'#875036','#6d4034',2)
     round(34,-99,10,99,5,'#875036','#6d4034',2)
     round(-46,-96,92,47,10,'#a75b32','#783a2e',3)
     for(let i=-3;i<=3;i++)circle(i*12,-92,12+4*cos(i*3),'#569f46')
     path('M-12 -73L0 -61L12 -73',null,cream,5)
     item('flower',-28,-91,21)
   }
 }
 function mimi(){
   const [a,b]=project(0,x),stride=sin(dist*1.95),height=99*sin(jump*Math.PI/.8)
   ellipse(a,b,32-height*.12,8,'#59264145')
   if(blink>1.29){c.fillStyle='#ff70842b';c.fillRect(-g.side,-g.above,360+2*g.side,480+g.above+g.below)}
   local(a,b-height-(jump||slide?0:5*abs(stride)),1,()=>{
     if(blink&&sin(blink*22)>0)c.globalAlpha=.48
     if(magnet)circle(0,-35,47,'#fff59466',cream,2)
     if(jump){
       const t=1-jump/.8,fold=sin(t*Math.PI)
       c.translate(0,-38);c.rotate(2*Math.PI*t*t*(3-2*t));c.scale(1+.06*fold,1-.2*fold);c.translate(0,38)
     }
     if(slide)c.scale(1.12,.51)
     c.rotate((lane-x)*.18+stride*.05)
     for(let i of [-1,1]){
       ellipse(i*10,-6-(jump?15:6+6*stride*i),8,8,ink)
       ellipse(i*(jump?17:18),-24+8*stride*i,7,10,ink,i*.44)
     }
     ellipse(0,-24,18,20,'#ae8b82',0,ink,2)
     local(0,-15,1,()=>{
       c.rotate(.48*stride)
       path('M-6 3C-29 5 -31 -20 -18 -19C-10 -19 -13 -5 0 -6Q8 -2 0 4Z',ink)
       path('M-24 -14L-12 -12L-10 -9L-24 -8ZM-21 -4L-8 -6L-4 -4L-13 1Z','#f2d0ab')
     })
     round(-18,-42,36,12,5,pink,ink,2)
     for(let i of [-1,1])ellipse(i*20,-69,10,13,ink,i*.55)
     ellipse(0,-55,31,23,grad(-79,-31,'#e0c7b9','#946b67'),0,ink,2)
     for(let i of [-1,1])ellipse(17+i*8,-71,9,7,pink,i*.4,'#a73559',1.6)
     circle(17,-71,5,'#ff9da9')
   })
 }
 function draw(){
   forest()
   const sorted=rows.slice().sort((a,b)=>b.z-a.z)
   for(let row of sorted){
     const d=row.z-dist
     if(d>60||d<-.58||row.taken)continue
     c.save();c.globalAlpha=clamp((60-d)/12,0,1)
     if(row.blocks){
       row.blocks.forEach((type,i)=>{if(type)local(...project(d,i-1),()=>obstacle(type))})
     }else{
       const l=magnet?x+(row.lane-x)*clamp(d/10,0,1):row.lane
       const [a,b,s]=project(d,l)
       ellipse(a,b,13*s,4*s,'#79403438')
       circle(a,b-27*s,18*s,'#fff7c8da')
       item('heart',a,b-27*s,32*s,.14*sin(g.t*6+d))
     }
     c.restore()
   }
   mimi()
   g.lives=life;g.counter=floor(dist)+' m'
   c.translate(0,g.hudY)
   round(248,10,102,30,15,'#fffaf1eb')
   item(magnet?'star':'heart',265,25,22)
   text(magnet?'×2 • '+Math.ceil(magnet)+' sn':chain+' / 12',308,26,14,ink)
 }
 return {draw,update,cancel(){pointer=null},down(a,b,id,type){pointer={a,b,threshold:type==='touch'?Math.min(18,10/(g.scale||1)):14}},move,
   up(a,b){move(a,b);if(pointer)steer(a<106?-1:a>254?1:b>405?'down':'up');pointer=null},
   key(code,pressed){if(pressed&&keymap[code])steer(keymap[code])}}
}
