import {runner} from './runner'
import {hills} from './hills'
// Each round lives in its own closure; all distances are in 360 × 480 playfield units.
export const help={
  1:'Sepeti sağa sola sürükle. Yağmur hızlanırken dikenlerden kaç, üst üste beş meyve yakala!',
  2:'Rakun kendi zıplar, sen sağa sola sürükle. Yükseldikçe bulutlar daralır, mor bulutlar hareket eder!',
  3:'Sağa sola kayarak mor taşları topla. Düşüş hızlandıkça geçitler daralır!',
  4:'Sıradaki yaprağın yönüne dokun veya okları kullan. Halka dolmadan zıpla. Üst üste beş doğru adımda nilüfer bonusu kazan!',
  5:'Basılı tutunca yüksel, bırakınca alçal. Kristallerin arası daralmadan yıldızları hedefle.',
  6:'Bulutunu her yöne sürükleyerek uçurtmaları yakala. Gri bulutlar ilerledikçe çiftler hâlinde gelir!',
  7:'Dokunarak konileri aş, ikinci kez dokunarak daha yükseğe zıpla. Kaykay gittikçe hızlanır!',
  8:'Sağa sola kaydır, yukarı zıpla, aşağı kay! Kütükleri aş, dalların altından geç ve kalpleri topla. Yön tuşları da çalışır.',
  9:'Altın topla, garajda parçaları geliştir. Havada gaz burnu kaldırır, fren indirir. Roketi yokuşta kullan ve tekerlerinin üstüne in!',
  10:'Dokunarak tavanla yer değiştir. Direkler sıklaşırken kurabiyeleri takip et!'
}

const {sin,cos,PI,abs,exp,min,max,atan2,hypot}=Math
const tau=2*PI,range=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>min(b,max(a,x))
const ink='#603c67',white='#fffcf4',gold='#ffc844',pink='#ff6189',mint='#61dec3'
export function motion(id,g){
  const c=g.c
  if(id===8)return runner(g)
  if(id===9)return hills(g)
  const progress=()=>1.16*(1-exp(-g.t/38))
  let meter=progress
  let lives=3,grace=0,hurt=0,finished=false,spark=0
  function oval(x,y,rx,ry,color,stroke,w=2,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=color;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function path(p,color,w,fill){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.lineJoin='round';c.lineCap='round'
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  }
  function placed(x,y,a,fn){
    c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
  }
  function hero(x,y,r,a=0,face='happy'){
    c.save()
    if(grace>0&&sin(grace*25)>0)c.globalAlpha=.46
    g.pet(x,y,r,hurt?'sad':spark?'wink':face,a);c.restore()
  }
  function miss(x,y){
    if(grace>0||finished)return
    --lives;grace=1.45;hurt=.4
    g.tone(225+12*id,.32,'triangle',78);g.burst(x,y,'#ff6587')
    if(lives<=0){finished=true;g.end('Bir tur daha?')}
  }
  function score(n,x,y,frequency=510,flash=false){
    if(finished)return
    g.add(n,x,y)
    g.tone(frequency+id*11,.125,id%2?'sine':'triangle',frequency*1.55+id*17)
    if(flash){g.burst(x,y,gold);spark=.25}
  }
  function control(x=180){
    let target=x,dir=0
    return {
      x,target(v){target=clamp(v,22,338)},
      update(d,speed=510){
        if(dir)target=clamp(this.x+dir*speed*d*.74,22,338)
        this.x+=clamp(target-this.x,-d*speed,d*speed)
      },
      key(k,b){if(k==='ArrowLeft'||k==='ArrowRight')dir=b?(k==='ArrowLeft'?-1:1):0}
    }
  }
  function thorn(x,y,r){
    placed(x,y,g.t*2,()=>{
      const p=[]
      for(let j=0;j<18;j++){
        const a=j*PI/9,d=j%2?r*.66:r;p.push(d*cos(a),d*sin(a))
      }
      path(p,'#442952',2,'#7f568b')
      oval(-r*.25,-r*.32,r*.21,r*.09,'#bc99d0',null,0,-.55)
    })
    for(const side of [-1,1])g.circle(x+side*r*.27,y,r*.12,white)
    path([x-r*.19,y+r*.37,x,y+r*.26,x+r*.19,y+r*.37],white,1.8)
  }
  function arrow(x,y,side,active=false){
    g.circle(x,y,22,active?pink:'#fff9eaeb',white,2)
    path([x-side*4,y-8,x+side*5,y,x-side*4,y+8],active?white:ink,4)
  }
  function wheel(x,y,r,angle){
    g.circle(x,y,r,ink,'#422b50',2)
    g.circle(x,y,r*.65,white);g.circle(x,y,r*.39,gold)
    g.circle(x+r*.5*cos(angle),y+r*.5*sin(angle),r*.13,'#a77bad')
  }
  function rain(){
    const p=control(),drops=[]
    let next=.25,count=0,combo=0,pop=0,tilt=0
    let lost=0;g.hint('5 meyve üst üste +5 • 4 kaçırırsan bir can gider')
    function move(x){p.target(x)}
    return {move,down:move,key:p.key,
      update(d){
        const old=p.x;p.update(d,630);tilt+=(clamp((p.x-old)*.02,-.14,.14)-tilt)*min(1,d*15)
        pop=max(0,pop-d)
        if(g.t>=next){
          const bad=++count%5===0
          const pace=progress()
          drops.push({x:range(24,336),y:-21,kind:bad?'thorn':count%3?'berry':count%2?'orange':'apple',v:155+pace*130.5+range(-7,13),a:range(-1,1)})
          next=g.t+max(.32-.025*progress(),.69-pace*.405)
        }
        for(let i=drops.length-1;i>=0;i--){
          const b=drops[i];b.y+=b.v*d
          const caught=abs(b.x-p.x)<49&&b.y>389&&b.y<425
          if(caught||b.y>505){
            if(caught&&b.kind==='thorn'){miss(p.x,403);combo=0}
            else if(caught){
              combo++;pop=.23
              score(combo===5?6:1,p.x,379,415+combo*60,combo===5)
              if(combo===5)combo=0
            }else if(b.kind!=='thorn'){combo=0;if(++lost===4){miss(p.x,399);lost=0}g.hint('Kaçan meyve  '+lost+' / 4 • Dördüncüde bir can gider')}
            drops.splice(i,1)
          }
        }
      },
      draw(){
        g.sky('garden')
        g.round(229,9,120,29,14,'#fff6eddb')
        for(let j=0;j<5;j++)if(j<combo)g.item('berry',243+j*23,23,21);else g.circle(243+j*23,23,7,'#e5c9d4')
        oval(p.x,451,50,7,'#66344232');hero(p.x,379+sin(g.t*6)*2,70,tilt)
        placed(p.x,415,tilt,()=>{
          c.scale(1+pop*.37,1-pop*.55)
          path([-43,-12,-34,22,34,22,43,-12],'#a95946',3,'#efaa61')
          for(let x=-30;x<=30;x+=12)path([x,-9,x*.79,18],'#ffe192',4)
          for(let y=0;y<20;y+=9)path([-37,y,37,y],'#d77e48',3)
          g.round(-47,-18,94,12,6,'#ffd193','#aa5344',2)
          g.item('heart',0,6,28)
        })
        for(const b of drops){
          if(b.kind==='thorn')thorn(b.x,b.y,19)
          else g.item(b.kind,b.x,b.y,36,b.a*sin(g.t*3)*.5)
        }
      }}
  }
  function climb(){
    const p=control(),pads=[{x:180,y:412,w:107,taken:true,used:true,sway:0,base:180}]
    let y=385,vy=-448,peak=0,level=0
    meter=()=>min(1.15,peak/4700)
    function spawn(){
      while(pads.at(-1).y>0){
        const a=pads.at(-1),pace=meter()
        const step=range(45,109+7*pace),period=pace>.72?2:pace>.34?3:4
        const direction=a.base+step>304?-1:a.base-step<56?1:Math.random()<.5?-1:1
        const base=clamp(a.base+step*direction,56,304)
        // A 94 px rise is below the shortest jump apex. No two moving
        // pads are adjacent, so their relative horizontal offset is <147 px.
        const sway=++level%period===0&&!a.sway?16+11*pace:0
        const gap=range(73+pace*6,90+pace*3)
        pads.push({x:base,base,y:a.y-gap,w:99-34*pace,sway})
      }
    }
    spawn();g.hint('Bulutlara inerek yüksel')
    function move(x){p.target(x)}
    return {move,down:move,key:p.key,
      update(d){
        p.update(d,400)
        const past=y+26
        vy+=920*d;y+=vy*d
        for(const a of pads){
          a.x=a.base+a.sway*sin((2.3+meter()*.27)*g.t)
          if(a.bounce>0)a.bounce=max(0,a.bounce-d)
          if(!a.taken&&abs(p.x-a.x)<31&&abs(y-a.y+36)<37){
            a.taken=true;score(2,a.x,a.y-40,788,true)
          }
          if(vy>0&&past<=a.y&&y+26>=a.y&&abs(p.x-a.x)<a.w/2+8){
            vy=-455;y=a.y-26;a.bounce=.26
            if(!a.used){a.used=true;score(1,p.x,y,328)}else g.tone(327,.11,'sine',572)
            break
          }
        }
        if(y<164){
          const dy=164-y;peak+=dy;y=164
          for(const a of pads)a.y+=dy
          while(pads.length>1&&pads[0].y>500)pads.shift()
          spawn()
        }
        if(y>504){
          miss(p.x,447)
          const a=pads.find(b=>b.y<433)
          p.target(a.x);p.x=a.x;y=a.y-27;vy=-455
        }
      },
      draw(){
        g.sky('sky')
        for(let i=0;i<15;i++)g.circle(12+(i*543)%337,(i*41+peak*.5)%485,2,white)
        for(const a of pads){
          const h=a.y+(a.bounce?sin(a.bounce/.26*PI)*7:0)
          g.round(a.x-a.w/2,h,a.w,18,9,a.sway?'#e2b1ff':'#87ccf8')
          g.round(a.x-a.w/2,h-2,a.w,14,7,white)
          for(let j=-1;j<2;j++)oval(a.x+a.w*.27*j,h+7,a.w*.195,j?10:14,white)
          if(a.sway)for(const s of [-1,1]){
            const u=a.x+s*12
            path([u,h+2,u+s*5,h+6,u,h+10],'#a06acb',2.8)
          }
          if(!a.taken)g.item('star',a.x,a.y-35+3*sin(3*g.t),25,.24*sin(4*g.t))
        }
        g.round(274,9,75,28,14,'#fff9f1dc');g.text(Math.floor(peak/10)+' m',311,23,14)
        hero(p.x,y,54,clamp(vy/2700,-.17,.17),vy>0?'wow':'happy')
      }}
  }
  function fall(){
    const p=control(),layers=[]
    let last=180,dist=0
    g.hint('Kaya aralıklarına yönel')
    function move(x){p.target(x)}
    return {move,down:move,key:p.key,
      update(d){
        const pace=progress(),speed=132+pace*119.25
        p.update(d,440);dist+=d*speed
        if(!layers.length||layers.at(-1).y<304){
          last=clamp(last+(Math.random()<.5?-1:1)*range(69,150),72,288)
          layers.push({x:last,y:513,half:max(42,69-pace*24.3)})
        }
        for(let a of layers){
          a.y-=d*speed
          if(!a.past&&abs(a.y-128)<26&&abs(p.x-a.x)>a.half-14){
            a.past=true;miss(p.x,128)
          }
          if(!a.past&&a.y<128){
            a.past=true;const exact=abs(a.x-p.x)<19
            score(exact?4:1,p.x,125,exact?710:360,exact)
          }
        }
        if(layers[0].y< -44)layers.shift()
      },
      draw(){
        g.sky('sunset')
        for(let i=0;i<17;i++){
          let x=(i*73)%360,y=500-(dist*(i%2?1.25:.8)+i*85)%540
          path([x,y,x,y+28],'#fff9ee90',2)
        }
        for(const a of layers){
          for(const s of [-1,1]){
            const x=a.x+s*a.half
            placed(x,a.y,0,()=>{
              c.scale(s,1)
              path([0,0,15,-18,320,-18,320,22,18,22],'#683959',2,'#985575')
              path([6,-4,16,-17,316,-17],'#ffd7a2',6)
              for(let i=20;i<300;i+=44)path([i+8,-10,i,4,i+23,17],null,0,'#c77a86')
            })
          }
          if(!a.past)g.item('gem',a.x,a.y,28,sin(g.t*5)*.12)
        }
        placed(p.x,128,sin(g.t*4)*.1,()=>{
          for(let a of [-41,-15,15,41])path([a,-40,a*.24,-5],white,2)
          for(let j=-1;j<2;j++)oval(j*25,-43,19,16,j?pink:'#ffcb67',white)
          oval(0,-53,35,14,'#ffa0b7')
          path([-17,-57,-4,-61,7,-61],white,3)
          hero(0,0,45,0,'wow')
        })
      }}
  }
function pond(){
    let count=0,chain=0,wait=0,jump=0,span=.29,queued=0,ripple=0,began=false
    const rows=[0],x=i=>180+64*i
    meter=()=>1-exp(-count/21)
    function extend(){
      while(rows.length<8){
        const n=rows.at(-1)
        rows.push(n+(abs(n)===2?-Math.sign(n):Math.random()<.5?-1:1))
      }
    }
    extend()
    g.hint('Sıradaki yaprağa ya da yön okuna dokun')
    function splash(){
      chain=0;wait=0;ripple=.45;queued=0;miss(x(rows[0]),380)
      g.hint('Sıradaki yaprağın olduğu tarafa dokun')
    }
    function go(dir){
      if(hurt||finished)return
      if(jump){if(jump<.12)queued=dir;return}
      began=true
      if(rows[1]!==rows[0]+dir){splash();return}
      jump=span=.30-.135*meter();wait=0
      g.tone(308+chain%5*59,.14,'triangle',646)
    }
    return {
      down(a,b){go(!jump&&abs(b-306)<29&&abs(a-x(rows[1]))<36?rows[1]-rows[0]:a<180?-1:1)},
      key(k,b){if(b&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))go(k==='ArrowLeft'||k==='KeyA'?-1:1)},
      update(d){
        ripple=max(0,ripple-d)
        if(jump){
          jump=max(0,jump-d)
          if(!jump){
            count++;chain++;rows.shift();extend();ripple=.36
            const bonus=chain%5===0
            score(bonus?5:1,x(rows[0]),318,bonus?871:488,bonus)
            g.hint(bonus?'Nilüfer bonusu!  +5':'Seri  '+chain+'  •  Bonusa '+(5-chain%5)+' adım')
            const dir=queued;queued=0;if(dir)go(dir)
          }
        }else if(began&&!hurt){
          wait+=d/(.53+2.12*exp(-count/15))
          if(wait>=1)splash()
        }
      },
      draw(){
        const t=jump?1-jump/span:0,flow=(count+t)*73
        const lake=c.createLinearGradient(0,0,0,480)
        lake.addColorStop(0,'#31699c');lake.addColorStop(.63,'#26b6bf');lake.addColorStop(1,'#89ead4')
        c.fillStyle=lake;c.fillRect(0,0,360,480)
        for(let i=0;i<38;i++){
          const a=i*127%357+sin(g.t+i)*6,b=(i*73+flow*.44)%500
          oval(a,b,8+sin(g.t+i)*4,1.4,'#e9ffff55')
          if(i%7===0)oval(a+10,b+6,2,2,'#e9ffff98')
        }
        for(let i=0;i<14;i++){
          const a=i%2?358:2,b=(i*109+flow*.88)%570-45
          oval(a,b,15,30,'#14626d77',null,0,.55)
          oval(a,b-4,12,27,'#6db691',null,0,.55)
          if(i%3===0)g.item('flower',a,b-13,26)
        }
        for(let j=7;j>=0;j--){
          const a=x(rows[j]),b=379-(j-t)*73+sin(g.t*2+j+count)*2
          if(b< -30)continue
          if(!j&&ripple)oval(a,b,60-ripple*56,29-ripple*24,'#fff1','#fff9',2)
          const active=j===1
          oval(a,b+6,33,18,'#074f677e')
          oval(a,b+2,33,18,'#36886c')
          oval(a,b,33,17,active?'#b0ef69':'#78d992',active?'#fff4bc':'#53ac78',active?3:1)
          for(let k=0;k<6;k++)path([a,b,a+27*cos(k*tau/6),b+13*sin(k*tau/6)],'#3b92574f',1.5)
          path([a,b,a+34,b-8,a+35,b+1],null,0,'#268b96')
          path([a-24,b-7,a-14,b-12,a-5,b-13],'#e0ffab',3)
          if(j>0&&(chain+j)%5===0)g.item('flower',a,b-14,31)
          else if(active)g.circle(a,b-3,4,'#fffbd2')
        }
        const a=x(rows[0])+(x(rows[1])-x(rows[0]))*t
        if(!jump&&began){
          c.beginPath();c.arc(a,354,34,-PI/2,-PI/2+wait*tau)
          c.strokeStyle=wait>.72?pink:white;c.lineWidth=4;c.stroke()
        }
        hero(a,354-sin(t*PI)*48,53,sin(t*PI)*.22*(rows[1]-rows[0]))
        for(const side of [-1,1])arrow(180+122*side,443,side)
        g.round(120,426,120,34,17,'#fffcf4ef');g.text(count+' adım',180,443,16,ink)
      }}
  }

  function rocket(){
    let y=229,vy=0,power=false,dist=0,last=226
    const gates=[]
    g.hint('Basılı tutunca yükselirsin')
    function hold(b){
      if(power!==b)g.tone(b?163:450,.15,'triangle',b?437:180)
      power=b
    }
    return {down(){hold(true)},up(){hold(false)},key(k,b){if(['Space','ArrowUp'].includes(k))hold(b)},
      update(d){
        const pace=progress(),speed=114+64.35*pace
        dist+=speed*d
        vy=clamp(vy+(power?-655:470)*d,-226,221)
        y+=vy*d
        if(y<35||y>448){y=clamp(y,35,448);vy=0}
        if(!gates.length||gates.at(-1).x<174){
          last=clamp(last+range(78,141)*(last<172?1:last>302?-1:Math.random()<.5?1:-1),121,359)
          gates.push({x:397,y:last,r:max(59,94-31.5*pace)})
        }
        for(let a of gates){
          a.x-=speed*d
          if(!a.done&&abs(a.x-81)<36&&abs(a.y-y)>a.r-19){miss(81,y);a.done=true}
          if(!a.done&&a.x<81){
            const hit=abs(y-a.y)<33
            score(hit?4:1,81,y-14,hit?753:404,hit);a.done=true
          }
        }
        if(gates[0].x< -38)gates.shift()
      },
      draw(){
        g.sky('night')
        for(let i=0;i<40;i++)g.circle(370-(i*181+dist*(i%3+1)*.45)%390,i*97%480,i%3*.6+1,'#fffd')
        for(const a of gates){
          for(let s of [-1,1])placed(a.x,a.y+s*a.r,0,()=>{
            c.scale(1,s)
            path([0,0,23,30,23,400,-23,400,-23,30],white,2,'#af71e5')
            path([0,0,10,36,10,380,-8,380,-8,36],null,0,'#d9afff')
            path([-22,30,-7,36,11,36,23,30],'#fff0ff',2)
            path([0,8,-14,28],'#fff2ff',3)
          })
          if(!a.done)g.item('star',a.x,a.y,32,.18*sin(g.t*6))
        }
        placed(81,y,vy*.0018,()=>{
          const flame=power?27:11
          oval(-29-flame*.6,8,flame+sin(38*g.t)*5,10,'#ff9656')
          oval(-26-flame*.45,8,flame*.75,5,'#fff48a')
          path([-12,5,-34,-13,-34,26],ink,2,pink)
          hero(0,-9,42)
          oval(0,10,36,14,white,ink)
          path([20,-1,42,10,20,21],ink,2,pink)
          g.circle(0,10,8,'#80e7ff','#7064b0')
          g.circle(-3,7,2,white)
        })
      }}
  }
  function surf(){
    const p=control(90),objects=[],trail=[]
    let y=266,dest=266,next=0,count=0,dir=0
    g.hint('Uçurtmaları topla, grilere dikkat!')
    function move(x,b){p.target(x);dest=clamp(b,54,442)}
    return {move,down:move,key(k,b){p.key(k,b);if(['ArrowUp','ArrowDown'].includes(k))dir=b?(k==='ArrowUp'?-1:1):0},
      update(d){
        p.update(d,375);if(dir)dest=clamp(y+dir*d*295,54,442)
        y+=clamp(dest-y,-400*d,400*d)
        if(!trail.length||trail.at(-1).x<p.x-3||abs(y-trail.at(-1).y)>3)trail.push({x:p.x,y:y+21})
        trail.forEach(a=>a.x-=d*195)
        if(trail.length>35)trail.shift()
        if(g.t>next){
          const pace=progress(),target=range(106,374)
          if(++count%3!==0)objects.push({x:395,y:target,base:target,good:true,v:151+pace*69.75})
          for(let j=0;j<(pace>16/45?2:1);j++){
            const h=target<232?target+range(105,175):target-range(105,175)
            const b=j?target<232?target-86:target+86:h
            objects.push({x:413+j*54,y:b,base:clamp(b,51,428),good:false,v:134+pace*84.6})
          }
          next=g.t+1.18-pace*.45
        }
        for(let j=objects.length-1;j>=0;j--){
          const o=objects[j];o.x-=d*o.v;o.y=o.base+22*sin(o.x*.02+o.base)
          const hit=hypot(o.x-p.x,o.y-y)<(o.good?39:38)
          if(hit){if(o.good)score(2,p.x,y,621,true);else miss(p.x,y)}
          if(hit||o.x< -65)objects.splice(j,1)
        }
      },
      draw(){
        g.sky('sky')
        if(trail.length>1)[pink,gold,mint,'#8f85eb'].forEach((color,i)=>path(trail.flatMap(o=>[o.x,o.y+i*4]),color,5))
        for(let a of objects)placed(a.x,a.y,0,()=>{
          if(a.good){
            path([0,22,4,28,-7,35,-5,40],ink,2)
            path([0,-23,18,-7,0,23,-18,-7],white,2,'#ff648a')
            path([0,-23,18,-7,0,-7],null,0,gold)
            path([0,-7,0,23,-18,-7],null,0,'#bba1ff')
            g.item('star',0,-3,15)
          }else{
            path([0,6,-11,21,-1,20,-7,34,12,14,4,14,13,6],'#e99f31',2,'#fff078')
            oval(0,0,29,14,'#716699')
            for(let s of [-1,1]){g.circle(9*s,-8,13,'#716699');path([s*12,-5,s*5,-2],white,3)}
          }
        })
        g.item('cloud',p.x,y+19,74,.1*sin(g.t*7));hero(p.x,y-5,49,.15*sin(g.t*6))
      }}
  }
  function skate(){
    let dist=0,y=366,vy=0,jumps=0,next=0,combo=0
    const cones=[],stars=[]
    g.hint('İki kez dokun, çift zıpla!')
    function jump(){
      if(jumps>=2)return
      vy=jumps?-405:-526;jumps++
      g.tone(255*jumps,.23,'sine',647+jumps*164)
    }
    return {down:jump,key(k,b){if(b&&['Space','ArrowUp'].includes(k))jump()},
      update(d){
        const pace=progress(),speed=172+110.7*pace;dist+=d*speed;vy+=1230*d;y+=vy*d
        if(y>=366){y=366;vy=0;jumps=0}
        if(g.t>=next){
          const pair=++combo%3===0
          cones.push({x:411})
          if(pair)cones.push({x:463})
          for(let j=0;j<3;j++)stars.push({x:375+j*38,y:(pair?190:260)+abs(1-j)*26})
          next=g.t+range(1.48,1.88)+(pair?.39:0)-pace*.27
        }
        for(let a of cones){
          a.x-=speed*d
          if(!a.used&&abs(a.x-87)<32&&y>321){a.used=true;miss(a.x,364)}
          if(!a.used&&a.x<54){a.used=true;score(1,88,330,335)}
        }
        for(let a of stars){
          a.x-=speed*d
          if(!a.used&&hypot(a.x-87,a.y-y)<37){a.used=true;score(2,87,y,696,true)}
        }
        if(cones[0]?.x< -40)cones.shift()
        if(stars[0]?.x< -40)stars.shift()
      },
      draw(){
        g.sky('sunset')
        for(let j=0;j<9;j++){
          const x=420-(j*60+dist*.28)%540,h=67+(j*43)%101
          g.round(x,400-h,56,h,5,'#b47da5')
          for(let b=0;b<3;b++)g.round(x+8+b*15,416-h,9,16,2,'#ffdfa6')
        }
        g.round(-5,399,375,91,2,'#76648e');path([0,401,360,401],white,4)
        for(let i=0;i<6;i++)g.round(380-(i*95+dist)%570,439,59,6,3,gold)
        for(let a of cones){
          path([a.x-17,395,a.x,353,a.x+17,395],'#ac4a39',2,'#ff7841')
          path([a.x-8,379,a.x+8,379],white,7);g.round(a.x-21,392,42,7,3,'#b64d50')
        }
        for(let a of stars)if(!a.used)g.item('star',a.x,a.y,23,g.t*2)
        oval(87,405,41,7,'#3c25513d')
        placed(87,y,clamp(vy*.0007,-.28,.26),()=>{
          for(let s of [-1,1])wheel(s*19,27,7,dist*.1)
          path([-34,14,-25,19,24,19,36,12],ink,10)
          path([-34,13,-25,18,24,18,36,11],mint,6)
          hero(0,-7,56,0,jumps===2?'wow':'happy')
        })
      }}
  }
  function roll(){
    let dist=0,dir=1,y=389,flip=0,origin=y,next=0,last=1
    const poles=[]
    function swap(){
      if(flip>0)return
      dir*=-1;origin=y;flip=.31;g.tone(dir===1?720:310,.23,'sine',dir===1?285:885)
    }
    g.hint('Dokunarak tavanla yer değiştir')
    return {down:swap,key(k,b){if(b&&['Space','ArrowUp','ArrowDown'].includes(k))swap()},
      update(d){
        const pace=progress(),speed=153+pace*94.5;dist+=speed*d
        if(flip>0){flip=max(0,flip-d);y=240+(origin-240)*cos(PI*(1-flip/.31))}
        if(g.t>next){
          poles.push({x:390,side:last})
          next=g.t+1.43-pace*.54
          if(Math.random()<.73)last*=-1
        }
        for(let a of poles){
          a.x-=speed*d
          if(!a.used&&abs(a.x-77)<37&&(y-240)*a.side>21){miss(77,y);a.used=true}
          if(!a.used&&a.x<77){
            const hit=abs(y-240+149*a.side)<39
            score(hit?3:1,77,y,hit?679:412,hit);a.used=true
          }
        }
        if(poles[0]?.x< -52)poles.shift()
      },
      draw(){
        g.sky('candy')
        for(const s of [-1,1])placed(0,240+s*184,0,()=>{
          c.scale(1,s)
          g.round(-8,-3,380,73,3,'#b86776')
          for(let j=0;j<12;j++){
            let x=390-(dist+j*38)%456
            oval(x,6,24,12,'#ffc2df',white,2)
            g.circle(x,29,5,gold)
          }
        })
        for(let a of poles){
          placed(a.x,240+a.side*184,0,()=>{
            c.scale(1,-a.side)
            g.round(-17,-6,34,142,16,pink,ink,2)
            for(let j=0;j<4;j++)path([-13,7+29*j,13,22+29*j],white,8)
            g.circle(0,131,21,'#cc78da',ink)
            g.item('heart',0,131,26)
          })
          if(!a.used)g.item('cookie',a.x,240-a.side*149,33,g.t)
        }
        placed(77,y,dist*.027,()=>{
          g.circle(0,0,32,'#cffbffab',white,3);hero(0,0,48,0,'wow')
          g.circle(0,-26,3,white);g.circle(0,26,3,white)
        })
        oval(59,y-15,8,3,white,null,0,-.8)
      }}
  }
  const round=[null,rain,climb,fall,pond,rocket,surf,skate,null,null,roll][id]()
  return {...round,update(dt){
    hurt=max(0,hurt-dt);grace=max(0,grace-dt);spark=max(0,spark-dt)
    if(!finished)round.update(dt)
  },draw(){
    round.draw()
    g.round(9,9,81,29,14,'#fffbf0ea')
    for(let j=0;j<3;j++){
      c.save();if(j>=lives)c.globalAlpha=.2
      g.item('heart',25+24*j,23,21);c.restore()
    }
    const pace=meter()
    g.round(96,9,80,29,14,'#fffbf0ea')
    g.text('Tempo',136,18,11,ink)
    for(let i=0;i<5;i++)g.round(106+i*12,27,10,5,2.5,i<=pace*4.2?[mint,'#5fbbe6','#ac7cdc','#ff9c5c',pink][i]:'#e7d8dc')
  }}
}
