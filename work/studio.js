import {art} from './art'
export const help={
32:'Kek ve krema renklerini seç. Süsünü ve boyunu seç. Dokun veya sürükleyerek dilediğin kadar süsle. Bitir ile pastanı resim olarak saklayabilirsin.',
34:'Bir çalgı seç, tuşlara dokun ve kısa bir melodi kaydet. Dinle ile kendi besteni çal.',
35:'Bir çiçek seçip istediğin yere dokun. Kurdele rengini değiştir ve buketinin resmini al.',
36:'Bir poz ve çerçeve seç. En sevdiğin anda deklanşöre bas, fotoğrafını indir veya yeniden çek.'
}
export function studio(id,g){
const {c,circle,ellipse,round,text,item,pet,path,grad}=g
const inks=['#ff6388','#ffb344','#ab87ec','#4dbea1','#62acf4','#e175cc','#ff815b','#685ebf']
const ink='#683c60',white='#fffaf5'
let selected=0,style=0,accent=0,tip='',flash=0,shot,still,stamps=[]
const level=g.level||1
const target=[1,3,5,7,10][level-1]
function note(f,end=f*1.21){g.tone(f,.21,id===35?'sine':'triangle',end)}
function btn(x,y,w,h,txt,active=false,size=15){
 round(x,y+4,w,h,14,active?'#b74975':'#cfa6b0')
 round(x,y,w,h,14,active?'#f66995':white,'#ffffff',2)
 if(txt)text(txt,x+w/2,y+h/2,size,active?'white':ink)
}
function capture(height=320){
 const picture=document.createElement('canvas');picture.width=720;picture.height=height*2
 picture.getContext('2d').drawImage(c.canvas,-g.side*2,-g.above*2)
 return picture.toDataURL()
}
function flower(x,y,j,size=1,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 const n=[7,12,5,6,8][j]
 for(let i=0;i<n;i++){
 c.rotate(Math.PI*2/n)
 ellipse(0,-14,Math.min(10,54/n),14,grad(-28,-3,j===3?'#ffffff':inks[[0,1,2,3,5][j]],j===3?'#fff1ec':'#ffedc1'),0,'#9b52763a',1)
 }
 circle(0,0,10,j===1?'#985432':'#ffb248','#fff4ae',2);circle(-3,-4,3,'#fffaaa')
 c.restore()
}
if(id===32||id===35){
 const cake=id===32,swatches=['#ffe2a0','#ab684d','#ffabbc','#b39ade'],icing=['#ff8eb0','#fff5e2','#764144','#83ded3'],decor=['berry','star','heart','cookie','flower']
let scale=1,drag=null,layer=null
 // Bake the decorations into a transparent layer, rebuilt only on undo.
 function sweet(j,x,y,s,a=0,ctx=g.c,brushes=g){
   const c=ctx,{item,round,path,circle,ellipse,pet}=brushes
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   if(j<5)item(decor[j],0,0,39)
   if(j===5){
     round(-6,-8,12,27,4,'#78cffe',ink,1.5)
     for(let k=0;k<3;k++)path('M-5 '+(k*7)+'l10 -5',null,white,3)
     path('M0 -8Q-12 -12 0 -25Q12 -12 0 -8','#ffb337','#ed714a',1.3)
   }
   if(j===6){
     round(-16,-15,32,30,4,'#6e373b',ink,1.4)
     for(let i=0;i<4;i++)round(-14+i%2*15,-13+Math.floor(i/2)*14,13,12,3,'#ab5f44','#e8aa87',1)
   }
   if(j===7){
     for(let i=0;i<6;i++){c.rotate(Math.PI/3);ellipse(0,-6,8,12,'#fff9f1',.55,'#edc2ad',1)}
     circle(0,0,6,'#ff7f98')
   }
   if(j===8)pet(0,0,42,'wink')
   if(j===9){for(let i=0;i<9;i++){c.rotate(2.4);round(i*1.56,-4,3.6,9,2,inks[i%8])}}
   c.restore()
 }
 function frosting(){
   if(!layer){
     layer=document.createElement('canvas');layer.width=720;layer.height=640
     const ctx=layer.getContext('2d');ctx.scale(2,2);ctx.lineJoin=ctx.lineCap='round'
     layer.paint=decorate(ctx)
     stamps.forEach(layer.paint)
   }
   c.drawImage(layer,0,0,360,320)
 }
 function decorate(ctx){
   // Bind the same vector brushes to the export surface.
   const brushes=art(ctx)
   return a=>{sweet(a.j,a.x,a.y,a.s,a.a,ctx,brushes)}
 }
 function stamp(x,y,first){
   if(x<60||x>300||y>265||y<96||y<140&&Math.hypot((x-180)/123,(y-140)/43)>1||y>238&&Math.hypot((x-180)/123,(y-238)/28)>1)return false
   const entry={x,y,j:selected,s:[.55,.9,1.27][scale],a:(Math.random()-.5)*(selected===5?.25:.64)}
   stamps.push(entry);layer?.paint(entry);flash=.24
   if(first){note(410+selected*46);g.burst(x,y,inks[selected%8])}
   g.add(1,180,499);return true
 }

 let stage=cake?0:2
 const instruction=()=>g.hint(stage===0?'Kek hamurunu seç':stage===1?'Kremanı seç':cake?'Sürükleyerek süsle • Boyut düğmesine dokun':'Çiçek seç, bukete eklemek için dokun')
 instruction()
 function illustration(){
 c.save();c.beginPath();c.rect(0,0,360,320);c.clip()
 c.fillStyle=grad(0,320,...(cake?['#fbd7da','#ffe9bf']:['#b4efde','#fff0c9']));c.fillRect(0,0,360,320)
 for(let i=0;i<28;i++)circle(i*83%360,i*67%320,4+Math.sin(i+g.t*2),'#fff8')
 if(cake){
 for(let j=0;j<9;j++){const px=j*42,py=18+17*Math.sin(j*.4);path('M'+px+' '+py+'l18 25 23 -25Z',inks[j%8],white,1.8)}
 round(-10,219,380,116,0,'#d89971')
 for(let x=-40;x<400;x+=35)round(x,219,18,112,0,'#ffdcb7')
 pet(180,66+Math.sin(g.t*2)*2,105,flash?'wink':'happy')
 ellipse(180,259,156,38,'#bf7261')
 ellipse(180,252,156,38,'#fffbf8',0,'#ddb3cc',5)
 const cream=icing[accent]
 round(58,143,244,107,19,swatches[style],'#8a545a',3)
 ellipse(180,244,122,24,swatches[style])
 for(let j=0;j<2;j++){round(59,183+j*36,242,12,3,cream);ellipse(180,187+j*36,120,18,cream);ellipse(180,182+j*36,120,13,swatches[style])}
 if(stage>0){
 for(let j=0;j<12;j++)round(57+j*20.4,137+11*Math.sin(j*.28),21,23+(j*13)%26,11,cream)
 ellipse(180,137,126,39,cream,0,'#fff7',3)
 for(let j=0;j<17;j++)circle(180+120*Math.cos(j*.37),137+35*Math.sin(j*.37),7,'#fff2e6')
 }else ellipse(180,137,122,38,swatches[style],0,'#ad6b54',2)
 round(58,153,244,91,12,(()=>{const shade=c.createLinearGradient(58,0,302,0);shade.addColorStop(0,'#60163940');shade.addColorStop(.38,'#fff2');shade.addColorStop(1,'#65203844');return shade})())
 for(let k=0;k<17;k++)sweet(7,180+115*Math.cos(k*.37),139+35*Math.sin(k*.37),.48)
 frosting()
 }else{
 for(let a of stamps){
 c.strokeStyle='#429567';c.lineWidth=5;c.beginPath();c.moveTo(180,239);c.lineTo(a.x,a.y);c.stroke()
 item('leaf',a.x*.58+76,a.y*.58+97,45,a.x<180?-1:0)
 }
 path('M50 154L154 296H210L310 154L180 203Z','#e3a05a','#a9654e',2)
 path('M50 154L154 296H210L264 209Z','#ffde99')
 path('M308 154L209 296H154L96 213Z','#fff1ce')
 for(let a of stamps)flower(a.x,a.y,a.j,1.14,a.a)
 path('M180 243Q105 187 124 252Q133 270 180 244Q245 278 237 229Q231 203 180 243',inks[style],'#ae5784',2)
 circle(180,243,13,inks[style],'white',2)
 pet(297,264,79,'wink',.15)
 }
 text(g.name,180,301,15,cake?ink:'#875467');c.restore()
 }
 return {draw(){
 g.sky('candy');illustration()
 if(stage<2){
 text(stage?'Krema rengi':'Kekin rengi',180,352,19)
 for(let j=0;j<4;j++){const x=j*84+53;btn(x-35,379,70,71,'');circle(x,414,23,(stage?icing:swatches)[j],'#cb8879',1.5);circle(x-8,405,6,'#fff9')}
 }else if(cake){
 for(let j=0;j<10;j++){const x=43+(j%5)*68,y=j<5?342:388;btn(x-30,y-20,60,39,'',selected===j);sweet(j,x,y,.82)}
 btn(7,420,81,44,'Renkler',false,13);btn(94,420,82,44,['Küçük','Orta','Büyük'][scale],true,13);btn(182,420,80,44,'Geri al',false,13);btn(268,420,85,44,'Temizle',false,13)
 }else{
 for(let j=0;j<5;j++){const x=j*69+42;btn(x-29,333,58,58,'',selected===j);if(cake)item(decor[j],x,362,42);else flower(x,362,j,.8)}
 btn(12,411,114,47,cake?'Keki değiştir':'Kurdele',false,13);btn(137,411,97,47,'Geri al');btn(245,411,103,47,'Temizle')
 }
 },update(dt){flash=Math.max(0,flash-dt)},
 down(x,y){
 if(stage<2){
 if(y<375||y>458)return
 const val=Math.min(3,Math.max(0,Math.floor((x-11)/84)))
 if(stage===0)style=val;else accent=val
 stage++;instruction();note(270+val*91);return
 }
 if(cake){
   if(y>=416){
     if(x<91)stage=0
     else if(x<179)scale=(scale+1)%3
     else{if(x<265)stamps.pop();else stamps=[];layer=null;g.add(stamps.length-g.score,180,499)}
     instruction();note(300);return
   }
   if(y>=320){selected=Math.min(4,Math.max(0,Math.floor((x-9)/68)))+(y>365?5:0);note(360+selected*48);return}
   if(stamp(x,y,true))drag={x,y}
   return
 }
 if(y>=330&&y<401){selected=Math.max(0,Math.min(4,Math.floor((x-7)/69)));note((cake?402:510)+selected*69);instruction();return}
 if(y>406){
 if(x<131){if(cake)stage=0;else style=(style+1)%6}
 else if(x<240)stamps.pop()
 else stamps=[]
 instruction();note(320);g.add(stamps.length-g.score,180,485);return
 }
 if(y>320)return
 if(cake?(x<64||x>296||y<100||y>245):(x<34||x>326||y<34||y>192)){g.hint(cake?'Pastanın üzerine dokun':'Kâğıdın üst tarafına dokun');return}
 if(stamps.length>=35)stamps.shift()
 stamps.push({x,y,j:selected,a:Math.random()-.5});flash=.36;g.burst(x,y,inks[selected]);g.add(stamps.length-g.score,x,y);note((cake?490:650)+selected*70);instruction()
 },
 move(x,y){if(cake&&drag&&Math.hypot(x-drag.x,y-drag.y)>[11,19,28][scale]&&stamp(x,y,false))drag={x,y}},up(){drag=null},
 goal(){return stamps.length>=target&&new Set(stamps.map(s=>s.j)).size>=level},
 finish(){if(stage<2||!stamps.length){g.hint(stage<2?'Önce renklerini seç':cake?'Pastana en az bir süs ekle':'Buketine en az bir çiçek ekle');return}
 illustration();shot=capture();g.end(cake?'Pastan hazır!':'Çiçeklerin hazır!')},image:()=>shot}
}
if(id===34){
 let events=[],mode=0,start=0,next=0,light=Array(8).fill(0),fingers=new Map(),notes=new Set()
 const pitches=[261.63,293.66,329.63,349.23,392,440,493.88,523.25],names=['Do','Re','Mi','Fa','Sol','La','Si','Do']
 const play=(j,k=selected)=>{
 light[j]=.28
 let hz=pitches[j]*(k===1?2:k===2?.5:1)
 g.tone(hz,k===2?.26:.72,['triangle','sine','sine'][k],k===2?hz*.37:hz)
 if(k!==2)g.tone(hz*(k===1?3:2),.25,'sine')
 g.burst(j*43+30,240,inks[j])
 if(mode!==2){notes.add(j);g.add(1,30+j*43,239);if(mode===1)events.push([g.t-start,j,k])}
 }
 const status=()=>g.hint(mode===1?'Kaydediliyor • En fazla 12 saniye':mode===2?'Besten çalıyor':'Tuşlara dokun veya 1–8 tuşlarını kullan')
 status()
 function change(x,id){
 const j=Math.max(0,Math.min(7,Math.floor((x-8)/43)))
 if(fingers.get(id)!==j&&mode!==2){play(j);fingers.set(id,j)}
 }
 return {update(dt){light=light.map(v=>Math.max(0,v-dt));if(mode===1&&g.t-start>=12){mode=0;status()}
 if(mode===2){while(next<events.length&&events[next][0]<=g.t-start){play(events[next][1],events[next][2]);next++}
 if(next>=events.length){mode=0;status()}}},
 draw(){g.sky('night');pet(180,110+5*Math.sin(g.t*4),146,Math.max(...light)>.18?'wow':'happy',Math.sin(g.t*4)*.12)
 for(let i=0;i<8;i++)text(i%2?'♪':'♫',36+(i%4)*27+(i>3?181:0),35+(i*73)%127+6*Math.sin(g.t*3+i),25,inks[i])
 for(let j=0;j<3;j++)btn(12+j*115,186,106,38,['Piyano','Çan','Davul'][j],j===selected)
 for(let j=0;j<8;j++){let x=10+43*j,y=246+light[j]*30
 round(x,y+7,39,137,14,'#573461');round(x,y,39,137,14,inks[j],light[j]?'#fff':'#fffd',light[j]?5:2)
 circle(x+19.5,y+106,16,'white');text(names[j],x+19.5,y+106,14);text(j+1,x+19.5,y+24,16,'white')}
 btn(10,413,162,45,mode===1?'Durdur':'Kaydet',mode===1);btn(186,413,164,45,mode===2?'Durdur':'Dinle',mode===2)
 },key(code,d){if(d&&mode!==2&&/^Digit[1-8]$/.test(code))play(+code.slice(-1)-1)},
 multi:true,blur(){fingers.clear()},cancel(id){fingers.delete(id)},
 down(x,y,id){
 if(y>182&&y<233){selected=Math.max(0,Math.min(2,Math.floor((x-8)/115)));status();return}
 if(y>400){if(mode){mode=0;status();return}
 if(x<180){events=[];mode=1;start=g.t}
 else if(events.length){mode=2;start=g.t-events[0][0];next=0}
 else{g.hint('Önce Kaydet ile bir melodi çal');return}
 status();return}
 if(y>235)change(x,id)
 },move(x,y,id){if(fingers.has(id)&&y>226&&y<=400)change(x,id)},up(x,y,id){fingers.delete(id)},
 goal(){return notes.size>=level&&g.score>=target},
 finish(){if(!g.score){g.hint('Başlamak için bir nota çal');return}g.end('Konser bitti!')}}
}
let pose=4,posesTried=new Set()
const poses=['heart','flower','kiss','dance','idle'],labels=['Kalp','Çiçek','Öpücük','Dans','Doğal']
g.hint('Poz verdir, sonra fotoğrafını çek')
function frame(){
 const photo=g.photo()
 if(photo)c.drawImage(photo,15,12,330,330)
 round(15,12,330,330,12,null,['#fff9e8','#ff80aa','#7ae2da'][style],12)
 for(let j=0;j<4;j++)item(['star','heart','flower'][style],j%2?332:28,j<2?23:329,45,.28*j)
 round(18,347,324,29,12,'#fff8ea');text(g.name,180,362,17)
}
return {draw(){
 g.sky('candy')
 if(still)c.drawImage(still,0,0,360,382)
 else frame()
 if(flash){c.fillStyle='rgba(255,255,255,'+flash+')';c.fillRect(0,0,360,380)}
 if(!still){for(let i=0;i<5;i++)btn(7+70*i,382,66,34,labels[i],pose===i,13)}
 btn(12,428,152,39,still?'Yeniden çek':'Çerçeve')
 btn(174,428,173,39,still?'Tamam':'Fotoğraf çek',true)
 },update(dt){flash=Math.max(0,flash-dt*4)},
 down(x,y){
 if(y<380)return
 if(y<424&&!still){pose=Math.max(0,Math.min(4,Math.floor((x-5)/70)));g.pose(poses[pose]);note(490+pose*62);return}
 if(x<168){if(still){still=null;shot=null;g.hint('Poz verdir, sonra fotoğrafını çek')}else style=(style+1)%3;note(310);return}
 if(still){g.end('Bir hatıra!');return}
 if(!g.photo())return
 still=document.createElement('canvas');still.width=720;still.height=764;still.getContext('2d').drawImage(c.canvas,-g.side*2,-g.above*2)
 shot=still.toDataURL();flash=1;posesTried.add(pose);g.add(1,180,194);g.tone(980,.095,'triangle',100);g.hint(posesTried.size>=level?'Tamam ile fotoğrafını saklayabilirsin':posesTried.size+' / '+level+' poz • Başka bir pozla yeniden çek')
 },goal(){return posesTried.size>=level},finish(){if(!shot){g.hint('Önce fotoğrafını çek');return}g.end('Bir hatıra!')},image:()=>shot}
}
