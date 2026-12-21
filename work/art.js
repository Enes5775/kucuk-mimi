// Shared illustrated world. Dimensions are in playfield coordinates.
const pi=Math.PI
const vectorCache=new Map()
export function art(c){
 const paint=(f,s,l=2)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
 const circle=(x,y,r,f,s,l)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,2*pi);paint(f,s,l)}
 const ellipse=(x,y,w,h,f,a=0,s,l)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);paint(f,s,l)}
 const round=(x,y,w,h,r,f,s,l)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,r));paint(f,s,l)}
 function path(d,f,s,l=2){let p=vectorCache.get(d);if(!p){p=new Path2D(d);if(vectorCache.size<384)vectorCache.set(d,p)}if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke(p)}}
 const grad=(y,z,...cols)=>{const g=c.createLinearGradient(0,y,0,z);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function text(str,x,y,size=16,color='#65385e',align='center'){c.save();c.font='900 '+size+'px Nunito, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);c.restore()}
 function place(x,y,size,a){c.save();c.translate(x,y);c.rotate(a);c.scale(size/100,size/100);c.lineCap=c.lineJoin='round'}
 function pet(x,y,size,expression='happy',a=0){
 place(x,y,size,a)
 const ink='#482f40',mask='#583948',tan=grad(-40,25,'#c1a7a4','#94727c'),white='#fff3da',rose='#ff648b',sad=expression==='sad',sleep=expression==='sleep'
 path('M16 35 Q34 41 34 20 C32 1 54 2 49 23 Q44 46 17 42Z',mask,ink,2)
 path('M34 16L49 21L47 28L34 23Z M31 31L39 37L34 40L27 34Z','#dec3b4')
 ellipse(0,25,23,22,tan,0,ink,2);ellipse(0,29,14,14,white)
 for(let i of [-1,1]){
 ellipse(i*14,43,9,6,ink)
 ellipse(i*23,24,6,10,mask,i*.45,ink,1.8)
 circle(i*24,27,3,'#ffa1a8')
 ellipse(i*27,-32,13,16,mask,i*.63,ink,2)
 ellipse(i*27,-32,8,11,'#ffacb6',i*.63,white,2)
 }
 path('M-42 -8C-39 -30 -20 -42 0 -42 C20 -42 39 -30 42 -8L47 -3L42 -2Q38 18 0 18Q-38 18 -42 -2L-47 -3Z',tan,ink,2.5)
 for(let i of [-1,1]){
 c.save();c.scale(i,1)
 path('M-1 -2Q10 -28 23 -23Q29 -21 42 -9Q45 10 0 16Z',white)
 path('M0 -2Q13 -23 23 -17Q33 -10 42 -8Q35 3 16 5Q6 5 0 -2',mask)
 if(sleep||expression==='wink'&&i===1)path(sleep?'M10 -6 Q17 0 24 -6':'M10 -4 Q17 -12 24 -4',null,'#271b2b',3.4)
 else{ellipse(17,-7,8.2,9.3,'#261b2a',0,'#fff3e6',1.4);ellipse(17,-3,5.8,4.4,'#a56042');circle(17,-8,6,'#271b2b');circle(14,-11,2.8,'white');circle(20,-5,1.2,'white')}
 if(sad||expression==='brows')path('M6 -25Q11 -20 23 -19',null,ink,4.2)
 ellipse(29,2,5.8,2.8,rose)
 c.restore()
 }
 ellipse(0,4,13,8,white)
 ellipse(0,0,5,3.5,ink)
 if(expression==='wow')circle(0,8,3.8,ink)
 else path(sad?'M-6 10Q0 3 6 10':sleep?'M-4 6Q0 9 4 6':'M-6 5Q0 15 6 5Z',sleep||sad?null:rose,ink,1.8)
 path('M23 -33Q5 -52 9 -30Q10 -22 23 -30Q39 -18 38 -36Q36 -46 23 -33Z',grad(-44,-24,'#ffa2b8','#f43870'),'#ad355e',2)
 circle(23,-31,5,rose,'#ab3557',1.5);circle(22,-33,1.7,'#ffdedd')
 c.restore()
 }
 function item(name,x,y,size,a=0){
 place(x,y,size,a)
 const red=grad(-35,41,'#ff94a6','#f73359'),green=grad(-42,27,'#b8eb72','#39af76'),gold=grad(-45,40,'#fff6a3','#ffac32'),pink=grad(-42,42,'#ffbde1','#ed5799')
 switch(name){
 case 'berry':
 path('M0 46C-15 45 -45 4 -39 -18Q-30 -41 0 -29Q35 -39 40 -13Q42 12 8 43Z',red,'#b93a51',3)
 for(let i=-2;i<=2;i++)for(let j=0;j<3-Math.abs(i);j++)ellipse(i*12,j*13-6,2.5,4,'#ffe796',i*.2)
 path('M-3 -30Q-31 -51 -36 -30L-20 -27L-30 -13Q-7 -12 0 -23Q10 -11 28 -15L19 -26L37 -30Q23 -46 5 -32L3 -45L-4 -45Z',green,'#389053',3);break
 case 'heart':path('M0 43C-72 0 -42 -59 0 -28C42 -59 72 0 0 43Z',red,'#cc3968',3);ellipse(-24,-21,9,4,'#fff6ef',-.8);break
 case 'star':path('M-6 -40Q0 -51 6 -40L17 -18L40 -15Q51 -14 44 -4L26 13L30 37Q33 48 21 42L0 31L-21 42Q-33 48 -30 37L-26 13L-44 -4Q-51 -14 -40 -15L-17 -18Z',gold,'#df8734',3);ellipse(-6,-21,3,9,'#fffce1',.4);break
 case 'orange':case 'apple':circle(0,6,37,name==='apple'?red:grad(-32,45,'#ffdf63','#ff842d'),'#d76138',3);ellipse(-14,-12,5,10,'#fff9c8',.7);ellipse(12,-34,17,7,green,-.46,'#439651',2);break
 case 'leaf':path('M-32 34Q-51 -22 36 -41Q47 48 -32 34Z',green,'#439454',3);path('M-42 42L21 -20',null,'#397b57',4);break
 case 'flower':for(let i=0;i<7;i++){ellipse(0,-24,14,23,pink,0,'#d95585',2);c.rotate(pi*2/7)}circle(0,0,19,gold,'#ee9346',2);break
 case 'fish':path('M-18 0L-46 -23Q-38 3 -46 23Z','#ff844d','#d86858',3);ellipse(8,0,36,25,grad(-25,25,'#ffff95','#ff8d49'),0,'#d86858',3);path('M0 -21Q-12 0 0 21',null,'#fff5dc',8);circle(25,-5,5,'#50293c');break
 case 'cloud':path('M-35 19C-53 19 -52 -5 -36 -6C-37 -24 -14 -27 -8 -21C7 -44 32 -28 31 -10C54 -8 54 20 31 20Z',grad(-20,20,'white','#e9faff'),'#b4dbee',2);break
 case 'balloon':ellipse(0,-10,32,36,pink,0,'#bb428d',3);ellipse(-14,-27,5,10,'white',.65);path('M0 25L-6 31H6ZM0 32Q-10 37 4 48','#f47fa5','#ad4c92',2);break
 case 'gem':path('M-42 -13L-23 -34H23L42 -13L0 40Z',grad(-34,40,'#bffaff','#8871fd'),'#6952b3',3);path('M-42 -13H42M0 40L-17 -13L0 -34L17 -13Z',null,'white',3);break
 case 'cake':round(-40,-12,80,46,9,'#ffbe72','#af5945',3);round(-40,5,80,8,3,'#ff7284');round(-43,-23,86,23,10,'#fff9df','#bf7484',3);item('berry',0,-30,36);break
 case 'cookie':circle(0,0,42,'#efb974','#ac6848',4);for(let [u,v] of [[-20,3],[0,-22],[20,11],[-5,24],[19,-14]])circle(u,v,6,'#854438');break
 case 'carrot':path('M-24 -21Q0 -34 24 -21L4 44Q0 49 -4 44Z','#ff9246','#da653d',3);ellipse(0,-33,9,14,green);ellipse(10,-34,7,15,green,.85);break
 default:circle(0,0,43,gold,'#b5655e',3);path('M0 -42Q-26 0 0 42M-42 0Q0 -20 42 0',null,'#ed697f',10);circle(-16,-14,7,'#fffad3')
 }
 c.restore()
 }
 const colors={sky:['#85cdfb','#dfedff','#ffdcdc'],ocean:['#75f2e4','#3aa6d2','#474bab'],forest:['#84dfcb','#d6ef94','#429783'],sunset:['#ae9dfe','#ffb5b8','#ffe090'],night:['#5547a8','#8f73d8','#ef9dc3'],garden:['#77d8ff','#fff9c3','#a0d679'],candy:['#f7b8da','#ffe4cf','#c8baff'],sea:['#78d9ff','#b9f6ff','#50cbbc']}
 function sky(theme='sky'){
 const side=this?.side||0,time=this?.t||0,top=-(this?.above||0),bottom=480+(this?.below||0)
 c.fillStyle=grad(top,bottom,...(colors[theme]||colors.sky));c.fillRect(-side,top,360+2*side,bottom-top)
 if(theme==='ocean'||theme==='night'||theme==='candy'){
 for(let i=0;i<35+(bottom-top-480)/14+side/6;i++){
 let x=(i*83+7*Math.sin(i+time))%(360+side*2)-side,y=top+((i*79-time*(4+i%6))%(bottom-top+20)+bottom-top+20)%(bottom-top+20)-10
 if(theme==='ocean')circle(x,y,3+i%9,'#ffffff22','#ffffff63',1.4)
 else circle(x,y,1.5+i%3,'#ffffff70')
 }
 }else{
 for(let i=0;i<side/135;i++)for(const sign of [-1,1])item('cloud',180+sign*(265+135*i+19*Math.sin(i+time*.39)),86+((i+1)*79+sign*41)%170,88)
 if(top<-55)item('cloud',92+Math.sin(time*.25)*50,top*.48,96)
 circle(286,68,40,'#fffcda70');circle(286,68,32,'#fff8cb')
 c.globalAlpha=.65
 for(let i=0;i<6;i++)item('cloud',(i*103+time*(4+i))%530-85,45+(i*69)%280,66+i*10)
 c.globalAlpha=1
 }
 if(['forest','garden','sea'].includes(theme))for(let k=0;k<3;k++){
 c.fillStyle=(theme==='sea'?['#6de1f8','#32bbdf','#32a3d4']:['#afdc88','#8ad484','#64b788'])[k]
 c.beginPath();c.moveTo(-side,bottom);for(let x=-side;x<=365+side;x+=5)c.lineTo(x,263+k*69+Math.sin(x/57+3*k+time*.34)*19)
 c.lineTo(360+side,bottom);c.fill()
 }
 }
 return {round,circle,ellipse,text,pet,item,sky,grad,path}
}
