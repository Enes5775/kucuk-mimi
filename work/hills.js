// Minik Araba. The camera follows terrain height independently of suspension travel.
export function hills(g){
 const {c,round,circle,ellipse,text,grad,path}=g
 const {abs,min,max,sin,cos,atan2,PI,floor}=Math
 const clamp=(n,a,b)=>max(a,min(b,n))
 const ink='#4b324b',cream='#fff7df',pink='#ff527c'
 const difficulty=u=>clamp(u/9500,0,1)
 function h(u){
   const d=difficulty(u),r=clamp(u/400,0,1)
   return r*((36+22*d)*sin(.011*u)+(10+10*d)*sin(.027*u+.7)+
    (4+5*d)*sin(.042*u+1.6)+24*cos(.0061*u))
 }
 const angle=u=>atan2(h(u+23)-h(u-23),46)
 const wrap=a=>atan2(sin(a),cos(a))
 let x=0,y=-20,v=0,vy=0,a=0,w=0,air=0,ground=true,cam=0,spin=0
 let tank=100,can=740,next=200,warning=0,shock=0,started=false,done=false
 let held=0,keys=new Set(),dust=[],trail=0
 function input(){return held||(keys.has('ArrowLeft')||keys.has('KeyA')||keys.has('Space')?-1:keys.has('ArrowRight')||keys.has('KeyD')?1:0)}
 function down(u){held=u<180?-1:1}
 const X=u=>95+u-x,Y=u=>302+u-cam
 g.hint('← Fren  •  Gaz →   Havada iki yönle dengeni koru.')
 function finish(reason){
   done=true;g.tone(235,.35,'triangle',81)
   g.end(reason+' · '+floor(x/10)+' m')
 }
 function physics(dt,p){
   const d=difficulty(x)
   if(ground){
     // Rolling resistance, grade force and tyre grip.
     const slope=angle(x)
     v=clamp(v+dt*((p>0?240:p<0?-370:0)+260*sin(slope)-36-.0026*v*v),0,277+60*d)
     w+=dt*(86*wrap(slope-a)-13*w-2.8*p)
   }else{
     w=clamp(w+dt*(-8*p-1.55*w+.48),-5,5)
     air+=dt
   }
   x+=v*dt;a=wrap(a+w*dt)
   vy+=502*dt;y+=vy*dt
   const span=23*cos(a)
   const r=h(x-span),f=h(x+span),road=(r+f)*.5-20
   const err=abs(wrap(a-angle(x)))
   const bottom=y+20+max(abs(23*sin(a)-(f-r)/2)-6,0)
   const contact=bottom>=road+17
   if((contact&&err>1.38)||y-41*cos(a)>=h(x+41*sin(a))){
     g.burst(95,Y(y),pink);finish('Takla attın!');return
   }
   if(contact){
     if(!ground&&air>.26){
       const clean=err<.49
       if(clean){
         g.add(4,95,Y(y)-75);g.tone(541,.14,'sine',910)
         g.burst(95,Y(y),'#ffde60')
       }else{
         v*=.65;g.tone(142,.16,'triangle',68)
       }
       shock=.22
     }
     air=0
     // Spring and damping relative to the moving contact plane.
     const roadSpeed=v*(h(x-span+1)-h(x-span-1)+h(x+span+1)-h(x+span-1))/4
     const compression=y-road
     vy-=dt*max(0,500+530*compression+28*(vy-roadSpeed))
     if(compression>5){y=road+5;vy=min(vy,roadSpeed)}
   }
   ground=contact
   cam+=dt*5*(h(x)*.58+h(x+94)*.42+min(0,y-road+45)*.5-cam)
   spin+=v*dt/13;shock=max(0,shock-dt)
   if(x>=next){g.add(2,94,Y(y)-69);next+=200}
   if(tank>0)tank=max(0,tank-dt*(4.7+(p>0?5:1)+d))
   const fuelY=h(can)-41
   if(abs(can-x)<36&&abs(y-14-fuelY)<52){
     tank=min(100,tank+65)
     g.burst(X(can),Y(fuelY),'#58ffbc');g.tone(409,.24,'sine',993)
     can+=975+240*d
   }else if(x>can+42)can+=640
   if(tank<22&&g.t>warning){warning=g.t+.9;g.tone(348,.15,'triangle',248)}
   if(tank<=0)finish('Yakıt bitti!')
   trail-=dt
   if(contact&&v>30&&trail<0){
     trail=.05;dust.push({x:x-25,y:r-6,t:0})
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
   const dusk=floor(x/3500)%2
   round(0,0,360,480,0,grad(0,320,...(dusk?['#909de2','#ffbdba','#ffe190']:['#69c6f5','#c2eeff','#fff5cb'])))
   circle(269,110,44,'#fff7db44');circle(269,110,33,'#fff7db77');circle(269,110,26,'#fff6b4')
   for(let i=0;i<3;i++){
     const u=410-((i*167+x*.073+g.t*5)%510),v=94+35*i
     ellipse(u,v,52,10,'#fffef1');ellipse(u-12,v-8,21,14,'#fffef1');circle(u+12,v-9,10,'#fffef1')
   }
   layer(192,.14,dusk?'#b893c6':'#89c5d0')
   layer(229,.31,dusk?'#9b85ba':'#66b5a8')
   layer(272,.52,dusk?'#7c78a3':'#4c9d8f')
   for(let i=floor((x-180)/111);i*111<x+340;i++){
     const u=i*111+22*sin(i*12),px=X(u),py=Y(h(u)),t=29+11*sin(i*4)
     round(px-4,py-54,8,65,4,'#906352')
     ellipse(px,py-40,22,t,dusk?'#ca7d98':'#529359')
     ellipse(px-3,py-49,20,t-3,dusk?'#ffa489':'#7dc65e')
     ellipse(px-8,py-50-t*.54,8,4,'#ffffff5a',-.66)
     for(let j=0;j<3;j++)circle(px-9+j*9,py-46+7*sin(j*3.9+i),3.3,'#ffdf83')
   }
   for(const [dy,col] of [[0,'#794357'],[3,'#ae6452'],[7,'#ffd791'],[13,'#efaa70'],[16,'#8dc958'],[22,'#639648'],[25,'#be7054']]){
     c.beginPath();c.moveTo(-3,480)
     for(let u=-3;u<=365;u+=3)c.lineTo(u,Y(h(x+u-95)+dy))
     c.lineTo(365,480);c.fillStyle=col;c.fill()
   }
   for(let i=floor((x-120)/26);i*26<x+290;i++){
     const u=i*26
     ellipse(X(u),Y(h(u)+46+12*sin(i*4)),7,3.6,'#9a514670',sin(i)*.7)
     if(i%3===0)ellipse(X(u),Y(h(u)+6),7,1.3,'#fff8ce',angle(u))
   }
   if(X(can)<390)place(X(can),Y(h(can)-41)+sin(g.t*5)*3,.08*sin(g.t*4),()=>{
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
     for(const s of [-1,1]){
       const u=s*23,stretch=clamp((h(x+u*cos(a))-y-u*sin(a)-13),2,11)
       round(u-5,-5,10,stretch+5,3,'#ffba3d',ink,2)
       place(u,stretch,spin,()=>{
         circle(0,0,13,'#53465d','#33273d',2)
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
   text(floor(x/10)+' m',278,30,18)
   round(12,54,106,24,12,'#473959a8')
   text('Yakıt  '+max(0,Math.ceil((can-x)/10))+' m',65,66,13,'white')
   for(let s of [-1,1]){
     const px=180+s*110,active=input()===s,py=401+(active?5:0)
     round(px-55,408,110,56,20,ink)
     round(px-55,py,110,56,20,active?ink:s<0?'#ef597d':'#18aa91',cream,3)
     text(s<0?'← Fren':'Gaz →',px,py+29,20,'white')
   }
   circle(180,428,36,ink,cream,3)
   text(floor(.36*v),180,424,19,'white')
   text('km/sa',180,441,10,'#ffd3bd')
   if(!started){round(87,344,186,33,16,cream);text('Gazı basılı tut →',180,361,16)}
 }
 return {down,move(u){if(held)down(u)},up(){held=0},
   key(k,on){if(on)keys.add(k);else keys.delete(k)},
   update(dt){
     const p=input()
     if(p>0)started=true
     if(!started)return
     for(let t=dt;t>0&&!done;t-=1/180)physics(min(t,1/180),p)
   },draw(){scenery();vehicle();hud()}}
}
