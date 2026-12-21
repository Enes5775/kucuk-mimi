import {biscuit} from './cookies'
import {stage,paintBrick} from './bricks'
import {art} from './art'
export const titles=['','Çilek Yağmuru','Bulut Macerası','Serbest Düşüş','Nilüfer Zıplaması','Roket Rakun','Bulut Sörfü','Kaykaycı Rakun','Orman Koşusu','Minik Araba','Yuvarlanan Rakun','Meyve Dilimleme','Balon Partisi','Minik Balık','Renk Eşleştirme','Üzgün Rakunu Bul','Rakun Hafızası','Melodi Hafızası','Saklambaç','Kalp Patlatma','Yıldız Patlatma','Tatlı Eşleştirme','Kurabiye Bağlama','Hediye Kulesi','Şeker Tuğlaları','Donut Bulmacası','Uykucu Hayvanlar','Kayan Rakunlar','Rakun Basketbolu','Minik Futbol','Plaj Voleybolu','Mini Bilardo','Pasta Atölyesi','Rakun Dansı','Müzik Odası','Çiçek Atölyesi','Fotoğraf Stüdyosu','Kalp Yakalama','Çilek Toplama','Balon Zinciri','Mimi Blokları','Ay Postası']
const themes='garden sky sunset sea night sky sunset forest garden candy garden sky ocean candy sunset candy night forest candy night candy sunset sky candy candy night forest sunset garden sea forest candy night sky garden sunset sunset garden sky night'.split(' ')
const accents='berry cloud star leaf star cloud gem leaf star gem orange balloon fish flower heart star star leaf heart star candy cookie gift gem donut star leaf basket soccer ball pool cake star star flower heart heart berry balloon'.split(' ')
export const category=id=>id===41?1:id===40?2:id<=13?1:id<=27?2:id<=31?3:id<=36?4:5
export function drawCover(canvas,id,t,level=1){
const c=canvas.getContext('2d'),g=art(c),{circle,round,item,pet,text,path,ellipse}=g
c.save();c.scale(canvas.width/300,canvas.height/170);c.lineCap='round';c.lineJoin='round'
c.save();c.scale(.84,.358);g.t=t;g.sky(id===41?'night':themes[id-1]);c.restore()
let b=Math.sin(t*2+id),y=87+b*6,a=accents[id-1],x=110
function bubble(x,y,size){circle(x,y,size,'#ffffff40','#ffffffbc',2);circle(x-size*.45,y-size*.48,size*.17,'white')}
function block(x,y,color){round(x-32,y-16,64,34,5,color,'#aa5474',2);round(x-5,y-16,10,34,1,'#fff197');round(x-35,y-19,70,9,3,color,'#a6486b',2)}
function deco(k,x,y,w){
if(k==='donut'){circle(x,y,w*.34,null,'#d57645',w*.29);circle(x,y-3,w*.34,null,'#ff90c2',w*.24)
for(let j=0;j<8;j++)circle(x+w*.345*Math.sin(j*.785+t),y-3+w*.345*Math.cos(j*.785+t),3,['#fffbea','#7decfa'][j%2])}
else if(k==='basket'){circle(x,y,w*.45,'#ff963e','#793f4a',2);c.save();c.translate(x,y);c.rotate(t);c.scale(w/70,w/70);path('M0 -31V31M-31 0H31M-22 -21Q-3 0 -22 21M22 -21Q3 0 22 21',null,'#8f4834',3);c.restore()}
else if(k==='gift')block(x,y,'#fb628d')
else if(k==='soccer'||k==='pool'){circle(x,y,w*.46,k==='soccer'?'white':'#433850','#533f60',2);circle(x,y,w*.22,k==='soccer'?'#433850':'white');if(k==='pool')text('8',x,y,17);else for(let j=0;j<5;j++)circle(x+w*.37*Math.cos(j*1.257+t),y+w*.37*Math.sin(j*1.257+t),w*.085,'#433850')}
else item(k==='candy'?'cake':k,x,y,w,.17*b)
}
if(id===22){
 g.c=c
 round(62,9,225,152,20,'#8e5464','#fff6df',3)
 for(let j=0;j<3;j++){
  const y=36+49*j
  round(86,y-7,171,14,7,['#f04874','#1babc0','#ffae25'][j])
  for(let i=0;i<6;i++)circle(119+21*i,y,3,'#fff9ee')
  for(const x of [94,254])biscuit(g,x,y,22,j,false,true)
 }
 pet(42,110+3*b,86,'happy',b*.07)
}else if(id===24){
 c.save();c.translate(60,-14);c.scale(.64,.64)
 for(const tile of stage(level).tiles)paintBrick(g,tile)
 c.restore()
 pet(46,102+4*b,83,'happy',.08*b)
 round(115+23*b,150,90,13,7,'#ff81b0','#913960',2)
 circle(160+23*b,141-44*Math.abs(Math.sin(t*4)),6,'white','#884276',2)
}else if(id===41){
 c.save();c.setLineDash([3,8]);ellipse(150,85,106,65,null,0,'#ffffffa0',2);c.restore()
 circle(243,61,35,'#ffbf87','#fff1ba',3)
 for(let i of [-1,1])circle(243+i*12,60,4,'#573449')
 item('heart',243,73,15)
 pet(143,y,104,'happy',b*.12)
 c.save();c.translate(150+106*Math.cos(t*1.5),85+65*Math.sin(t*1.5));c.scale(.57,.74);block(0,0,'#ff558e');c.restore()
}else if(id===40){
 const colors=['#ff7496','#ffc85c','#62e6ce','#b594ff','#7ec9ff']
 const phase=t%3
 round(127,11,151,150,17,'#402f69','#fff4d9',3)
 const rows=['........','.......3','1......3','11....33','002...44','..2..1.4','222.11..','...33.00']
 for(let j=0;j<8;j++)for(let i=0;i<8;i++)round(135+i*17,19+j*17,16,16,4,'#594682')
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const u=135+i*17,v=19+j*17
  const falling=j===4&&i>=3&&i<=5
  if(!falling&&rows[j][i]==='.')continue
  if(j===4&&phase>2.25)continue
  const z=falling?v-64*Math.max(0,1-phase*.65):v
  const col=falling?2:Number(rows[j][i])
  round(u,z,16,16,4,j===4&&phase>1.9?'white':colors[(col+Math.floor(t/3))%5])
  round(u+2,z+1,11,4,2,'#ffffff85')
  if((i+j)%3===0)item('heart',u+8,z+9,8)
 }
 pet(78,y+10,116,phase>1.9?'wink':'happy',b*.08)
 item('star',58,28+b*4,34,.2*b)
}else if([1,11,12,37,38,39].includes(id)){
pet(149,y+7,118,'happy',b*.1)
for(let j=0;j<4;j++){
const yy=(t*42+j*64)%228-30
deco(id===11?['orange','apple','berry'][j%3]:a,[42,83,221,264][j],id===12||id===39?170-yy:yy,47+j*5)
}
if(id===11)path('M54 139 Q167 111 237 20',null,'#ffffffbb',6)
if(id===1||id===37){path('M82 116H216L203 161H95Z','#eda15a','#ad5b46',3);round(77,107,144,16,8,'#ffe395','#bf7245',3);item(a,150,135,42)}
}else if(id===15||id===26||id===27){
for(let j=0;j<3;j++){if(id===27)round(10+j*95,41,88,97,15,['#ffffffbb','#ffe9b7','#ffe1f2'][j],'white',3);pet(54+j*95,88+Math.sin(t*3+j)*6,89,id===15?(j===1?'sad':'happy'):id===26?'sleep':j===0?'wink':'happy',j===1?.06*b:0)}
if(id===26)text('Z z z',160,26-b*4,23,'white')
}else if(id===18){
pet(153,64+b*16,105)
for(let j=0;j<3;j++){ellipse(59+91*j,140,44,33,'#4eaa69');item('leaf',57+91*j,117,83,.3*b+j)}
}else if(id===16||id===14||id===19||id===20||id===21 ){
pet(70,y+7,113,'wink',-.11)
let colors=['#f472a6','#57cbc4','#a086ed','#ffb84c']
for(let j=0;j<6;j++){
let x=151+j%3*49,z=60+Math.floor(j/3)*56+4*Math.sin(t*3+j)

if(id===16||id===14 )round(x-21,z-23,43,46,8,colors[(j+1)%4],'#fff8ea',3)
if(id===16&&j!==1&&j!==5)text('?',x,z,26,'white')
else{c.save();if(j%3&&id!==16)c.filter='hue-rotate('+(j%3*117)+'deg)';deco(id===21?['cake','cookie','berry'][j%3]:a,x,z,43);c.restore()}
}
}else if([17,33,34].includes(id)){
pet(147,y-4,126,'happy',b*.175);for(let j=0;j<4;j++)text(j%2?'♪':'♫',[38,77,222,266][j],49+j%2*46+Math.sin(j+t*4)*9,42,['#ffeb8b','#ff8eba'][j%2])
if(id!==33)for(let j=0;j<8;j++)round(37+j*28,116+Math.sin(t*3+j)*6,27,46,7,['#fa769c','#ffb258','#8ce3c8','#c794fa'][j%4],'white',2)
else for(let j=0;j<4;j++)text('←↑↓→'[j],73+j*52,145+b*2,36,j===Math.floor(t*2)%4?'#ffe94a':'white')
}else if(id===36){
pet(151,y,126,'wink',-.1)
round(46,20,208,133,10,null,'#fff',6);circle(232,39,8,b>.2?'#ff447d':'#fff');item('heart',66,105,53,.15*b)
}else if(id===23){pet(84,y+18,110);for(let j=0;j<3;j++)block(204+(j===2?b*33:0),135-j*39-(j===2?16:0),['#ff7395','#a68af1','#5ac5b4'][j])}
else if(id<=10){
x=141;y+=id===2?-17:0
if(id===3)path('M120 60L77 23H203L161 60',null,'#714263',2)
if(id===3)ellipse(140,23,69,17,'#ff7087')
if(id===5){path('M39 117L12 133L75 140Z','#ffbc51');ellipse(140,122,91,25,'#ff506e');ellipse(143,117,61,21,'#fff5cd')}
if([7,8,9,10].includes(id))round(-10,132,330,45,12,id===8?'#71be65':'#be8197')
pet(x,y-(id===9?17:10),110,id===3?'wow':'happy',id===10?t*3:b*.14)
if(id===4)ellipse(144,136,83,17,'#58bb70',0,'#d1ff9e',4)
if(id===2||id===6){item('cloud',136,131,115);if(id===2)item('cloud',46,88,77)}
if(id===7||id===9){round(59,129-(id===9?29:0),164,id===9?37:10,14,'#ff674f','#b24064',3);for(let j of [90,190]){circle(j,140,id===9?19:10,'#584162');circle(j,140,6,'#fff8ed')}}
if(id===10)bubble(x,y-10,62)
deco(id===4?'flower':'star',235,91-b*12,50)
}else{
pet(96,y+4,134,'happy',b*.1)
if(id===35){for(let j=0;j<3;j++){c.save();c.translate(207,139);c.rotate((j-1)*.56+b*.08);round(-4,-65,8,78,4,'#4b9568');deco('flower',0,j===1?-96:-67,64);c.restore()}item('heart',207,134,40)}
else{deco(a,212,93-b*13,89);if(id===13){bubble(234,31+b*7,11);bubble(257,53,7)}if(id===31){circle(254,138,15,'#fc7364');circle(208,135,14,'#ffb447')}}
}
c.restore()
}
