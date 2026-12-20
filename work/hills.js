// Two tyre contact patches. All accelerations use world pixels and seconds.
export function hills(g){
 const {c,round,circle,ellipse,text,grad,path}=g
 const {abs,min,max,sin,cos,atan2,PI,floor,hypot}=Math
 const clamp=(n,a,b)=>max(a,min(b,n))
 const ink='#4b324b',cream='#fff7df',pink='#ff527c'
 const difficulty=u=>clamp(u/8400,0,1)
 const zones=['Elma Vadisi','Günbatımı Sırtı','Karlı Geçit']
 const zone=()=>floor(best/3000)%3
 const recordKey='kucuk-mimi.hills.distance'
 let record=0
 try{record=Number(localStorage.getItem(recordKey))||0}catch{}
 function dispose(){
   if(floor(best/10)>record)try{localStorage.setItem(recordKey,String(floor(best/10)))}catch{}
 }
 // Long valley walls, short rounded launch lips and a level starting apron.
 function h(u){
   if(u<=80)return 0
   const d=difficulty(u),r=clamp((u-80)/300,0,1),b=u*.0064
   const long=(66+48*d)*sin(b-.8)+(22+20*d)*sin(.0127*u+.35)
   const bumps=(10+7*d)*sin(u*.022+sin(b))+(4+5*d)*cos(.036*u)
   const ramp=clamp((u-480)/600,0,1)*(23+17*d)*max(0,cos(u*.009-1.1))**4
   return r*r*(3-2*r)*(long+bumps-ramp)
 }
 const angle=u=>atan2(h(u+23)-h(u-23),46)
 const wrap=a=>atan2(sin(a),cos(a))
 let x=0,y=-22,v=0,vy=0,a=0,w=0,air=0,ground=true,cam=0,spin=0,best=0
 let tank=100,can=830,next=200,warning=0,shock=0,started=false,done=false
 let held=0,keys=new Set(),dust=[],trail=0,zoom=1,rotation=0,stall=0
 let banner='',show=0,mark=270,stars=[],chain=0
 const wheels=[{u:-25,z:9},{u:25,z:9}]
 function input(){return held||(keys.has('ArrowLeft')||keys.has('KeyA')||keys.has('Space')?-1:keys.has('ArrowRight')||keys.has('KeyD')?1:0)}
 function down(u){held=u<180?-1:1}
 const X=u=>95+u-x,Y=u=>288+u-cam
 const sx=u=>95+(u-x)*zoom,sy=u=>288+(u-cam)*zoom
 function say(str){banner=str;show=1.25}
 g.hint('← Fren / geri   •   Gaz →   •   Havada dengeni koru')
 function finish(reason){
   done=true;g.tone(235,.35,'triangle',81)
   g.end(reason+' · '+floor(best/10)+' m')
 }
 function physics(dt,p){
   const d=difficulty(best),ca=cos(a),sa=sin(a)
   let ax=-v*abs(v)*.0021,ay=565,torque=0,load=0
   const pedal=tank>0?p:0
   // Contact force follows the terrain normal. Transfer weight to the rear on acceleration.
   for(const wheel of wheels){
     const u=wheel.u,rx=u*ca-9*sa,ry=u*sa+9*ca
     const tx=x+rx,ty=y+ry,grade=(h(tx+2)-h(tx-2))*.25
     const ny=1/hypot(1,grade),nx=grade*ny
     const depth=14+(ty-h(tx))*ny
     wheel.z+=(clamp(9-depth,1,15)-wheel.z)*min(1,dt*44)
     if(depth<0)continue
     const ux=v-w*ry,uy=vy+w*rx
     const normal=clamp(410*depth+22*(uy*ny-ux*nx),0,3600)
     const speed=ux*ny+uy*nx
     const drive=pedal>0?(speed<0?640:470*(1-.38*clamp(speed/415,0,1))):pedal<0?(speed>8?-700:-295*clamp(1+speed/110,0,1)):0
     const grip=clamp((drive-clamp(speed*2,-24,24))*.5,-normal*1.45,normal*1.45)
     const fx=normal*nx+grip*ny,fy=-normal*ny+grip*nx
     ax+=fx;ay+=fy;torque+=(rx*fy-(ry+10)*fx)/820
     load+=normal
   }
   const contact=load>12
   if(contact){
     if(air>.24){
       const err=abs(wrap(a-angle(x))),flip=floor((abs(rotation)+.7)/(2*PI))
       if(err<.56){
         const bonus=flip?25*flip:air>.6?10:4
         say(flip?'Takla ×'+flip+'   +'+bonus:air>.6?'Uzun uçuş  +10':'Yumuşak iniş  +4')
         g.add(bonus,95,sy(y)-67);g.tone(541,.14,'sine',910);g.burst(95,sy(y),'#ffde60')
       }else{v*=.76;g.tone(142,.16,'triangle',68)}
       shock=.21
     }
     air=0;rotation=0
   }else{
     air+=dt;rotation+=w*dt
     torque+=-pedal*12-w*.85
   }
   ground=contact
   v=clamp(v+ax*dt,-155,418);vy=clamp(vy+ay*dt,-430,590)
   w=clamp(w+dt*torque,-8,8)
   x+=v*dt;y+=vy*dt;a=wrap(a+w*dt)
   if(x<0){x=0;v=max(0,v)}
   // A tumble is recoverable until the driver or roof touches the road.
   const headX=x-7*cos(a)+32*sin(a),headY=y-7*sin(a)-32*cos(a)
   if(headY+14>=h(headX)||y>=h(x)+14){
     g.burst(95,sy(y),pink);finish('Mimi yere değdi!');return
   }
   const old=zone();best=max(x,best)
   if(old!==zone())say(zones[zone()])
   const ahead=h(x+clamp(v*.42,-60,155))
   cam+=dt*7*((h(x)*.52+ahead*.28+(y+21)*.20)-cam)
   zoom+=(1-.25*clamp(abs(v)/345,0,1)-.13*clamp((h(x)-y-50)/120,0,1)-zoom)*dt*4
   spin+=v*dt/14;shock=max(0,shock-dt);show=max(0,show-dt)
   if(best>=next){g.add(2,94,sy(y)-69);next+=200}
   if(tank>0)tank=max(0,tank-dt*(3.1+(pedal?5:1)+d))
   if(abs(can-x)<39&&abs(y-14-(h(can)-41))<65){
     tank=min(100,tank+70);say(tank===100?'Depo doldu!':'Yakıt aldın!')
     g.burst(sx(can),sy(h(can)-41),'#58ffbc');g.tone(409,.24,'sine',993)
     can+=1140+290*d
   }else if(x>can+68)can+=620
   if(tank<22&&tank>0&&g.t>warning){warning=g.t+.9;g.tone(348,.15,'triangle',248)}
   if(tank<=0){
     stall+=dt
     if(stall>4||abs(v)<7&&ground){finish('Yakıt bitti!');return}
   }else stall=0
   if(mark<x+570){
     for(let i=0;i<5;i++){
       const u=mark+38*i
       if(abs(u-can)>56)stars.push({x:u,y:h(u)-44-18*sin(i*PI/4)})
     }
     mark+=480+80*sin(mark)
   }
   for(let i=stars.length-1;i>=0;i--){
     const s=stars[i]
     if(s.x<x-70){stars.splice(i,1);chain=0}
     else if(abs(s.x-x)<35&&abs(s.y-y+17)<42){
       stars.splice(i,1);chain++
       const bonus=chain%5===0
       g.add(bonus?5:1,sx(s.x),sy(s.y));g.tone(455+chain%5*68,.09,'sine',bonus?1100:810)
       if(bonus)g.burst(sx(s.x),sy(s.y),'#ffe488')
     }
   }
   trail-=dt
   if(contact&&abs(v)>30&&trail<0){
     trail=.046;dust.push({x:x-25,y:h(x-25)-6,t:0})
   }
   for(const puff of dust){puff.y-=21*dt;puff.t+=dt}
   if(dust[0]?.t>.42)dust.shift()
 }

 function place(px,py,angle,fn){
   c.save();c.translate(px,py);c.rotate(angle);fn();c.restore()
 }
 function layer(start,amount,tint){
   c.beginPath();c.moveTo(-4,480)
   for(let i=-4;i<370;i+=6){
     const u=i+x*amount
     c.lineTo(i,start+28*sin(u*.017)+10*cos(.032*u)-cam*amount*.3)
   }
   c.lineTo(370,480);c.fillStyle=tint;c.fill()
 }
 function scenery(){
   const dusk=zone()===1,snow=zone()===2
   round(0,0,360,480,0,grad(0,320,...(snow?['#727dbc','#bddeff','#f6fbff']:dusk?['#909de2','#ffbdba','#ffe190']:['#69c6f5','#c2eeff','#fff5cb'])))
   circle(269,110,44,'#fff7db44');circle(269,110,33,'#fff7db77');circle(269,110,26,'#fff6b4')
   for(let i=0;i<3;i++){
     const u=410-((i*167+x*.073+g.t*5)%510),v=94+35*i
     ellipse(u,v,52,10,'#fffef1');ellipse(u-12,v-8,21,14,'#fffef1');circle(u+12,v-9,10,'#fffef1')
   }
   layer(192,.14,dusk?'#b893c6':'#89c5d0')
   layer(229,.31,dusk?'#9b85ba':'#66b5a8')
   layer(272,.52,dusk?'#7c78a3':'#4c9d8f')
   c.save();c.translate(95,288);c.scale(zoom,zoom);c.translate(-95,-288)
   for(let i=floor((x-230)/131);i*131<x+550;i++){
     const u=i*131+22*sin(i*12),px=X(u),py=Y(h(u)),t=29+11*sin(i*4)
     round(px-4,py-54,8,65,4,'#906352')
     ellipse(px,py-40,22,t,dusk?'#ca7d98':'#529359')
     ellipse(px-3,py-49,20,t-3,snow?'#f3fcff':dusk?'#ffa489':'#7dc65e')
     ellipse(px-8,py-50-t*.54,8,4,'#ffffff5a',-.66)
     for(let j=0;j<3;j++)circle(px-9+j*9,py-46+7*sin(j*3.9+i),3.3,'#ffdf83')
   }
   for(const [dy,col] of [[0,'#794357'],[3,'#ae6452'],[7,'#ffd791'],[13,'#efaa70'],[16,'#8dc958'],[22,'#639648'],[25,'#be7054']]){
     c.beginPath();c.moveTo(-110,690)
     for(let u=-110;u<=575;u+=4)c.lineTo(u,Y(h(x+u-95)+dy))
     c.lineTo(575,690);c.fillStyle=snow&&dy===3?'#f3fcff':snow&&dy===16?'#a6d4ea':col;c.fill()
   }
   for(let i=floor((x-220)/26);i*26<x+530;i++){
     const u=i*26
     ellipse(X(u),Y(h(u)+46+12*sin(i*4)),7,3.6,'#9a514670',sin(i)*.7)
     if(i%3===0)ellipse(X(u),Y(h(u)+6),7,1.3,'#fff8ce',angle(u))
   }
   for(let i=Math.max(1,Math.ceil((x-180)/1000));i*1000<x+500;i++){
     const px=X(i*1000),py=Y(h(i*1000))
     round(px-3,py-76,6,76,2,'#7b4e47')
     round(px-35,py-94,70,29,6,'#905143',cream,2)
     text(i*100+' m',px,py-80,15,cream)
   }
   if(record&&abs(x-record*10)<550){
     const px=X(record*10),py=Y(h(record*10))
     round(px-2,py-140,4,140,2,ink)
     round(px-3,py-145,108,29,6,pink,cream,2)
     text('En iyi  '+record+' m',px+51,py-130,13,cream)
   }
   for(const star of stars){
     const px=X(star.x),py=Y(star.y)+2*sin(star.x+g.t*5)
     circle(px,py,14,'#fffba755');g.item('star',px,py,24)
   }
   if(X(can)<565)place(X(can),Y(h(can)-41)+sin(g.t*5)*3,.08*sin(g.t*4),()=>{
     circle(0,0,23,'#fffbb454')
     round(-9,-18,9,6,2,ink)
     round(-13,-13,26,28,5,'#ff6346',cream,2)
     round(-8,-9,16,5,2,'#9f3a38')
     path('M1 -3 L-6 6 H-1 L-2 13 L6 3 H1 L4 -3Z','#fff999')
   })
 }
 function vehicle(){
   for(const p of dust){
     c.save();c.globalAlpha=max(0,.55-p.t);circle(X(p.x),Y(p.y),2+p.t*18,'#fffad9');c.restore()
   }
   ellipse(95,Y(h(x)+2),36,5,'#6c38374c',angle(x))
   place(95,Y(y),a,()=>{
     g.pet(-7,-29-shock*16,47,ground?'happy':'wow',-.08)
     round(-37,-18,74,22,9,grad(-18,5,'#ff96a0',pink,'#d73f6f'),ink,2)
     round(-37,-17,65,4,2,'#ffcaad')
     path('M12 -19L17 -35Q18 -38 21 -35L26 -19Z','#a1eefb',ink,2)
     round(25,-13,11,8,4,'#fff295',ink,1.5)
     round(31,0,10,5,2,'#bbd4e0',ink,1.6)
     g.item('heart',0,-8,14)
     for(const {u,z:stretch} of wheels){
       round(u-5,-5,10,stretch+5,3,'#ffba3d',ink,2)
       place(u,stretch,spin,()=>{
         circle(0,0,14,'#53465d','#33273d',2)
         for(let k=0;k<10;k++)place(0,0,k*PI/5,()=>round(-2,-15,4,3,1,'#33273d'))
         circle(0,0,8,cream);circle(0,0,5,'#ffbf43')
         for(let j=0;j<4;j++)circle(6*cos(j*PI/2),6*sin(j*PI/2),1.35,ink)
       })
     }
   })
 }
 function hud(){
   round(11,12,160,35,17,cream,'#fff',2)
   text('Yakıt',38,30,14)
   round(62,23,96,13,6,'#e6d9dd')
   if(tank>0)round(62,23,tank*.96,13,6,tank>40?'#29c69c':tank>22?'#ffb332':pink)
   round(207,12,142,35,17,cream,'#fff',2)
   text(floor(best/10)+' m',278,30,18)
   round(12,54,106,24,12,'#473959a8')
   text('Yakıt  '+max(0,Math.ceil((can-x)/10))+' m',65,66,13,'white')
   round(212,54,137,24,12,'#473959a8')
   text(zones[zone()],280,66,13,'white')
   if(show>0||air>.32||!tank){
     round(94,88,172,31,15,cream)
     text(!tank?'Depo boş!':air>.32?'Havada  '+air.toFixed(1)+' sn':banner,180,104,15,ink)
   }
   for(let s of [-1,1]){
     const px=180+s*110,active=input()===s,py=401+(active?5:0)
     round(px-55,408,110,56,20,ink)
     round(px-55,py,110,56,20,active?ink:s<0?'#ef597d':'#18aa91',cream,3)
     text(s<0?'← Fren':'Gaz →',px,py+29,20,'white')
   }
   circle(180,428,36,ink,cream,3)
   for(let i=0;i<=12;i++)place(180,428,-2.28+i*.38,()=>round(-1,-31,2,5,1,i>9?pink:cream))
   place(180,428,-2.28+4.56*abs(v)/418,()=>circle(0,-28,3,'#ffbb40'))
   text((v<-2?'R ':'')+floor(.36*abs(v)),180,424,19,'white')
   text('km/sa',180,441,10,'#ffd3bd')
   if(!started){
     if(record){round(94,88,172,31,15,cream);text('En iyi  '+record+' m',180,104,15,ink)}
     round(87,344,186,33,16,cream);text('Gazı basılı tut →',180,361,16)
   }
 }
 return {dispose,down,move(u){if(held)down(u)},up(){held=0},
   key(k,on){if(on)keys.add(k);else keys.delete(k)},
   update(dt){
     const p=input()
     if(p>0)started=true
     if(!started)return
     for(let t=dt;t>0&&!done;t-=1/180)physics(min(t,1/180),p)
   },draw(){scenery();vehicle();c.restore();hud()}}
}
