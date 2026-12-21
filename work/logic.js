import {recipe} from './recipe'
export const help={
  14:'Mimi’nin elindeki çiçeği aynı renkli saksıya yerleştir. Saksıya dokunabilir veya çiçeği sürükleyebilirsin.',
  15:'Gülen rakunların arasındaki tek üzgün rakunu bul. Ona dokunarak neşelendir!',
  17:'Işıkları ve notaları takip et, sonra aynı tuşlara sırayla dokun. Dilersen melodiyi tekrar dinle.',
  18:'Mimi’nin saklandığı mantarı takip et. Mantarlar durduğunda onu bulmak için dokun.',
  19:'Yan yana veya alt alta duran aynı renkte en az iki kalbe dokun. Seri yaparak çubuğu dolu tut.',
  20:'Aynı renkte en az üç komşu yıldızın üzerinden parmağını ya da fareyi basılı tutarak geçir. Çapraz da bağlayabilirsin.',
  21:'Ortak kenarlı iki tatlıyı sürükleyerek veya sırayla seçerek değiştir. En az üçlü sıralar kur, seri yap ve çubuğu dolu tut.',
  22:'Aynı kurabiyeleri çapraz gitmeden birleştir. Çizgiler kesişmesin ve hiçbir kare boş kalmasın. 50 bölümün sonuna ulaş!',
  25:'Üç pembe kalbi okun altına getir. Bir halkaya dokunduğunda daha küçük halkalar da onunla birlikte döner.',
  26:'Bir yastığa dokununca üzerindeki hayvan ve dört yöndeki komşuları uyur ya da uyanır. Hepsini uyut!',
  27:'Aynı rozeti taşıyan iki rakunu düz bir yol boyunca birbirine kaydır. Önü açıksa ikisine sırayla da dokunabilirsin.'
}
const colors=['#fc5d89','#35bfa6','#fbb13b','#9870e6','#43a7e8','#ef7750']
const dark=['#be3565','#12836f','#c57a29','#7040b6','#2868b1','#af472d']
const pastels=['#ffd2e2','#b7f7e6','#ffe1a3','#e8d3ff','#c7e8ff','#ffd0bd']
const ink='#623a60',white='#fffcf8',pi=Math.PI,tau=2*pi
const rand=n=>Math.floor(Math.random()*n),range=n=>Array.from({length:n},(_,i)=>i)
const mod=(n,k)=>((n%k)+k)%k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function grid(n,w=316,y0=107){
  const d=w/n,x0=(360-w)/2,X=i=>i%n,Y=i=>Math.floor(i/n)
  const xy=i=>[x0+d*(X(i)+.5),y0+d*(Y(i)+.5)]
  const pick=(x,y)=>x<x0-5||x>=x0+w+5||y<y0-5||y>=y0+w+5?-1:clamp(Math.floor((x-x0)/d),0,n-1)+n*clamp(Math.floor((y-y0)/d),0,n-1)
  const dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j))
  const all=range(n*n)
  const around=(i,diag=false)=>all.filter(j=>i!==j&&(diag?Math.abs(X(i)-X(j))<=1&&Math.abs(Y(i)-Y(j))<=1:dist(i,j)===1))
  return {all,around,X,Y,xy,pick,dist,d}
}
export function logic(id,g){
  const tier=clamp((g.level||1)-1,0,4)
  const {c,round,circle,text,pet,item,tone,burst,hint}=g,sky=theme=>g.sky(theme)
  const wave=(phase=0,f=4)=>Math.sin(phase+g.t*f)
  function at(x,y,angle,s,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()
  }
  function path(color,width,pts){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    c.lineCap=c.lineJoin='round';c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function marker(k,x,y,s){
    // Every color also has its own number of pearl dots.
    for(let j=0;j<=k;j++){
      const a=tau*j/(k+1)-pi/2,r=k>0?s*.13:0
      circle(x+r*Math.cos(a),y+r*Math.sin(a),s*(k?.054:.085),white)
    }
  }
  function panel(x,y,w,h,col=white,r=20){
    round(x,y+4,w,h,r,'#81426d40')
    round(x,y,w,h,r,col,'#ffffff',2.4)
  }
  function bar(label,sub,kind='happy'){
    panel(22,14,316,68,'#fff9f2ed',23)
    pet(64,47+wave(0,3)*2,54,kind)
    text(label,205,36,18,ink)
    text(sub,205,61,13,'#965685')
  }
  function point(n,x,y,k=0){
    g.add(n,x,y);burst(x,y,colors[k%6])
    const f=330*Math.pow(2,(id%12+k)/12)
    tone(f,.17,id%3===0?'triangle':'sine',f*1.42)
  }
  let failTime=-2,badX,badY
  function miss(x,y){
    badX=x;badY=y;failTime=g.t;tone(200+id*5,.19,'triangle',110)
  }
  function signal(){
    const a=(g.t-failTime)*2
    if(a>=1)return
    c.save();c.globalAlpha=1-a
    circle(badX,badY,15+a*15,'#ff547733','#fc5275',3)
    text('×',badX,badY,24,'#c63054');c.restore()
  }

  function flowers(){
    const size=tier>=2?5:4,goal=18+tier*3,width=344/size
    let count=0,order=shuffle(range(size)),current=rand(size),next=rand(size),drag,flight=0,dest,old
    hint('Eşleşen saksıyı seç')
    const pot=i=>8+width*(i+.5)
    function bloom(k,x,y,s){
      at(x,y,wave(k)*.065,s,()=>{
        path('#449665',8,[[0,5],[4,35],[0,66]])
        item('leaf',-11,43,32,-.82)
        for(let i=0;i<7;i++)circle(23*Math.cos(i*tau/7),23*Math.sin(i*tau/7),15,colors[k],dark[k],1.3)
        circle(0,0,18,dark[k],white,3);marker(k,0,0,59)
      })
    }
    function choose(x,y){
      const i=Math.floor((x-8)/width)
      if(flight||i<0||i>=size||y<322||y>461)return
      if(order[i]!==current){miss(pot(i),383);return}
      dest=pot(i);old=current;flight=.38;count++
      current=next;next=rand(size);point(2,dest,347,old)
    }
    return {
      down(x,y){if(flight)return;if(y>=320)choose(x,y);else if(y>=108)drag=[x,y]},
      move(x,y){if(drag)drag=[x,y]},cancel(){drag=null},
      up(x,y){if(drag){drag=null;choose(x,y)}},
      update(dt){
        if(flight>0&&(flight=Math.max(0,flight-dt))===0){
          if(count===goal)g.end('Çiçek bahçesi hazır!')
          else if(count%[4,3,3,2,1][tier]===0)order=shuffle(order)
        }
      },
      draw(){
        sky('garden');panel(20,18,320,66);text('Çiçekler  '+count+' / '+goal,103,51,18)
        text('Sıradaki',225,51,14);bloom(next,298,44,.52)
        pet(145,205+wave()*3,150,flight?'wink':'happy')
        order.forEach((k,i)=>{
          const x=pot(i)
          round(x-29,369,58,68,17,colors[k],dark[k],2.5)
          round(x-31,355,62,22,8,pastels[k],dark[k],2.5)
          circle(x,404,16,dark[k]);marker(k,x,404,59)
          if(flight&&x===dest)circle(x,363,34,'#ffffff44',white,3)
        })
        if(flight){
          const p=flight/.38
          bloom(old,dest+(218-dest)*p,323-123*p-62*Math.sin(pi*p),.72+p*.34)
        }else bloom(current,drag?drag[0]:218,drag?drag[1]:199+wave()*3,1.05)
        signal()
      }
    }
  }

  function seek(){
    const goal=9+tier*2
    let count=0,n,b,sad,wait=0,free=0
    function stage(){
      n=Math.min(5,3+Math.floor((count+tier*2)/3));b=grid(n,322,112);sad=rand(n*n);free=g.t+.12
    }
    stage();hint('Üzgün rakuna dokun')
    return {
      down(x,y){
        const i=b.pick(x,y);if(i<0||wait||free>g.t)return
        if(i!==sad){miss(x,y);free=g.t+.34;return}
        wait=.46;point(3,...b.xy(i),n)
      },
      update(dt){if(wait&&(wait=Math.max(0,wait-dt))===0){if(++count===goal)g.end('Herkes gülümsüyor!');else stage()}},
      draw(){
        sky('sunset');panel(28,22,304,64,'#fff5ec')
        text('Bir tebessüm hediye et',180,43,18)
        text('Gülümseme  '+count+' / '+goal,180,68,14,'#b74a71')
        for(const i of b.all){
          const [x,y]=b.xy(i),sz=b.d*.87,dy=wave(i*3)*2
          panel(x-sz/2,y-sz/2,sz,sz,i===sad&&wait?'#c6ffde':pastels[count%4],17)
          const face='happy'
          pet(x,y+dy,sz*.85,i!==sad?face:wait?'wink':'brows',wave(i*7,2)*(.04+.022*tier))
          if(i===sad){
            if(wait)item('heart',x+sz*.28,y-sz*.33,sz*.46)

          }
        }
        signal()
      }
    }
  }

  function melody(){
    const goal=6+tier
    let notes=range(2+tier).map(()=>rand(4)),cursor=0,p=0,active=-1,hold=0,clock=.56,show=true,win=false
    const freqs=[261.63,329.63,392,493.88],names=['Do','Mi','Sol','Si']
    const pos=i=>54+84*i
    function play(i){active=i;hold=.35;tone(freqs[i],.42,'sine');tone(freqs[i]*2,.11,'triangle')}
    function replay(){show=true;cursor=0;p=0;clock=.5;hint('Melodiyi dinle')}
    function press(i){
      if(show||win)return
      play(i)
      if(notes[cursor]!==i){miss(pos(i),308);replay();clock=.88;return}
      burst(pos(i),260,colors[i])
      if(++cursor===notes.length){
        win=true;clock=.93;g.add(notes.length,180,203);hint('Harika!')
      }
    }
    replay()
    return {
      multi:true,down(x,y){
        if(!show&&!win&&y>404&&y<473&&Math.abs(x-180)<97)replay()
        else if(x>=5&&x<355&&y>=225&&y<=396)press(clamp(Math.floor((x-12)/84),0,3))
      },
      key(code,on){if(on&&/^Digit[1-4]$/.test(code))press(+code.slice(-1)-1)},
      update(dt){
        hold=Math.max(0,hold-dt)
        if(!(show||win)||(clock-=dt)>0)return
        if(win){
          if(notes.length===goal){g.end('Melodi ustası!');return}
          notes.push(rand(4));win=false;replay();return
        }
        if(p<notes.length){play(notes[p++]);clock=.59-.034*tier}
        else {show=false;hint('Şimdi sıra sende')}
      },
      draw(){
        sky('night');panel(18,15,324,46);text((win?'Mükemmel!':show?'Dinle…':'Sıra sende!')+'   '+notes.length+' / '+goal+' nota',180,38,17)
        for(let i=0;i<5;i++)path('#fff9',2,[[22,98+12*i],[338,98+12*i]])
        pet(180,125+wave()*4,98,hold?'wow':'happy',wave(0,6)*.10)
        for(let i=0;i<notes.length;i++){
          const x=180+34*(i-(notes.length-1)/2),used=i<cursor||(show&&i<p)
          circle(x,203,13,used?colors[notes[i]]:'#ffffff70',white,2)
          if(used)text('♪',x,203,16,white)
        }
        for(let i=0;i<4;i++){
          const x=pos(i),on=hold&&active===i,y=240+(on?9:0)
          round(x-36,246,72,143,21,dark[i])
          round(x-36,y,72,136,21,on?pastels[i]:colors[i],white,2.6)
          circle(x,y+20,5,dark[i]);text('♫',x,y+62,on?41:31,on?dark[i]:white)
          text(names[i],x,y+105,20,on?dark[i]:white)
          if(on)text('♪',x,130+hold*108,34,pastels[i])
        }
        if(!show&&!win){panel(81,410,198,45);text('Tekrar dinle',180,433,16)}
        else text(notes.length+' nota',180,433,17,white)
        signal()
      }
    }
  }

  function hide(){
    const goal=tier>=3?6:5
    let wins=0,n,order,target,swap,p,phase,chosen,turn
    function start(){
      phase='look';p=0;n=3+Number(wins+tier>=2)+Number(tier>=2&&wins+tier>=5);order=range(n);target=rand(n);turn=0
      hint('Mimi’nin mantarını takip et')
    }
    function shuffleTwo(){
      const a=turn===0?order.indexOf(target):rand(n)
      swap=[a,(a+1+rand(n-1))%n];turn++;phase='move';p=0
      tone(310+turn*40,.13,'sine',550+turn*35)
    }
    start()
    const X=i=>180+(i-(n-1)/2)*(330/n)
    function mushroom(x,y,i,s,dy){
      at(x,y+dy,0,s,()=>{
        round(-33,-18,66,67,18,'#ffedd0','#b57b5b',2)
        c.beginPath();c.ellipse(0,-17,52,56,0,pi,tau);c.closePath();c.fillStyle=colors[i];c.fill()
        round(-52,-26,104,26,13,colors[i],dark[i],2)
        circle(0,-54,10,white);circle(-27,-32,7,white);circle(27,-32,7,white)
        marker(i,0,-21,51);circle(-11,20,3.5,ink);circle(11,20,3.5,ink)
      })
    }
    return {
      down(x,y){
        if(phase!=='ask'||y<174||y>330||x<15||x>=345)return
        chosen=Math.floor((x-15)*n/330);phase='reveal';p=0
        if(order[chosen]===target){point(5,X(chosen),208,target);hint('Buldun!')}
        else{miss(x,y);hint('İşte oradaymış!')}
      },
      update(dt){
        p+=dt
        if(phase==='look'&&p>1.5)shuffleTwo()
        else if(phase==='move'&&p>duration()){
          const [a,b]=swap;[order[a],order[b]]=[order[b],order[a]]
          if(turn<wins+3+tier)shuffleTwo()
          else{phase='ask';hint('Hangi mantarın altında?')}
        }else if(phase==='reveal'&&p>1.1){
          if(order[chosen]===target&&++wins===goal)g.end('Saklambaç ustası!')
          else start()
        }
      },
      draw(){
        sky('forest');panel(21,18,318,58)
        text(({look:'Beni izle!',move:'Dikkat…',ask:'Neredeyim?',reveal:'Ce-ee!'})[phase],180,47,21)
        const s=2.78/n
        const sprites=order.map((k,i)=>{
          let x=X(i),y=265,dy=0
          if(phase==='move'&&swap.includes(i)){
            const a=+!!(i===swap[0]),t=clamp(p/duration(),0,1)
            x+=(X(swap[a])-x)*(.5-.5*Math.cos(t*pi));y+=(a?1:-1)*Math.sin(t*pi)*67
          }
          if(k===target&&(phase==='look'||phase==='reveal'))dy=-105*s*clamp(phase==='look'?(1.5-p)*3:p*6,0,1)
          return {x,y,dy,k}
        })
        sprites.sort((a,b)=>a.y-b.y).forEach(({x,y,k,dy})=>{
          round(x-38*s,y+35*s,76*s,19*s,10,'#24533d43')
          if(dy<0)pet(x,y,93*s,'wink',wave()* .09)
          mushroom(x,y,wins%4,s,dy)
        })
        for(let j=0;j<goal;j++)item(j<wins?'star':'leaf',180+(j-(goal-1)/2)*47,416+wave(j)*3,33)
        signal()
      }
    }
    function duration(){return Math.max(.36,.69-.044*wins-.034*tier)}
  }

  function badge(k,x,y,size,shape='heart',angle=0){
    at(x,y,angle,size/100,()=>{
      const paint=(d,f,s,width=5)=>{let p=new Path2D(d);c.fillStyle=f;c.fill(p);if(s){c.strokeStyle=s;c.lineWidth=width;c.stroke(p)}}
      if(shape==='sweet'){
        if(k===0)item('berry',0,0,95)
        else if(k===1){
          paint('M-20 -15L-45 -30V30L-20 15M20 -15L45 -30V30L20 15Z',pastels[k],dark[k])
          circle(0,0,30,colors[k],dark[k],5)
          path('#f9ffdf',10,[[-7,-22],[7,22]])
        }
        else if(k===2)item('cookie',0,0,91)
        else if(k===3){round(-26,-39,52,78,21,colors[k],dark[k],5);path(pastels[k],10,[[-13,-8],[13,-21]]);path(pastels[k],10,[[-13,18],[13,5]])}
        else if(k===4)item('cake',0,0,90)
        else if(k===5){
          circle(0,0,37,'#4fd6fd','#3366aa',5);circle(0,0,13,white,'#3366aa',4)
          path('#e3feff',6,[[-24,-14],[-18,-21],[-10,-24]])
          for(const a of [.1,1.6,2.5,4.8,5.6])circle(25*Math.cos(a),25*Math.sin(a),3.8,a>2?'#fff18b':'#ff87a2')
        }else if(k===6){
          c.rotate(-.22)
          round(-38,-11,76,24,11,'#fff5d8','#47732e',4)
          for(const dir of [-1,1]){
            c.save();c.scale(1,dir)
            paint('M-39 -8Q-39 -34 0 -34T39 -8Z',dir>0?'#b3ef58':'#84cb39','#457530',5)
            round(-40,-15,80,9,4,'#79b832')
            for(let i=-3;i<=3;i++)circle(i*10,-11,2.5,'#c5f486')
            c.restore()
          }
          path('#edffbd',6,[[-22,-22],[-14,-26],[-5,-27]])
        }else{
          c.rotate(.31)
          round(-30,-41,60,82,7,'#663736','#48202d',4)
          for(const x of [-26,1])for(const y of [-37,-12,13]){
            round(x,y,24,23,5,'#b86340')
            round(x+4,y+4,16,15,3,'#934431')
            path('#f3aa71',3,[[x+3,y+9],[x+5,y+4],[x+15,y+4]])
          }
          paint('M-32 22L32 2V39Q32 44 26 44H-26Q-32 44 -32 39Z','#ffbf39','#ac542d',4)
          path(white,7,[[-29,23],[29,5]])
          circle(7,27,6,'#fff3c4')
        }
        return
      }
      if(shape==='heart')paint('M0 -24C20 -60 62 -30 41 3Q33 20 0 44Q-33 20 -41 3C-62 -30 -20 -60 0 -24Z',colors[k],dark[k])
      else paint('M0 -47 L16 -16 L48 -11 L24 12 L29 43 L0 28 L-29 43 L-24 12 L-48 -11 L-16 -16 Z',colors[k],dark[k])
      marker(k,0,0,82)
      if(shape==='heart')path('#ffffffab',7,[[-32,-15],[-29,-21],[-23,-23]])
    })
  }

  function match(){
    const heart=id===19,star=id===20,candy=id===21
    let charge=100,chain=0,previous=-10,started=false
    let b=grid(6),types=candy?(tier>=3?6:5):4+Math.floor(tier/2)
    const map=candy&&g.campaign,stage=g.level||1
    let seed=stage*733+415
    const drawType=()=>map?Math.floor((seed=seed*16807%2147483647)/2147483647*types):rand(types)
const mission=recipe(stage)
    let moves=mission.moves,hits=0,locked=mission.locks.length,remaining=mission.total
    const {hp,kind,power,quota}=mission
    if(candy)types=!map?6:stage<25?5:stage>65&&stage%5===0?7:6
    // Rotate the menu without changing match identities during a level.
    const menu=[0,6,2,7,1,3,5,4]
    const sweet=k=>candy?menu[(k+(map?stage-1:0))%8]:k
    const crumbs=['#fc5d89','#35bfa6','#fbb13b','#9870e6','#ff9eb4','#4fd6fd','#96d939','#b86340']
    const targetType=map&&stage%3===0?(stage*7+Math.floor(stage/3))%types:-1
    const bonusGoal=targetType<0?0:Math.ceil(moves*.32)
    function impact(blast,original){
      const used=new Set()
      for(const p of blast){
        if(mission.ch<8&&!original.includes(p))continue
        const special=power[p]
        if(!special)continue
        used.add(p)
        for(let j=0;j<36;j++){
          const dx=Math.abs(b.X(p)-b.X(j)),dy=Math.abs(b.Y(p)-b.Y(j))
          if(special==='row'&&!dy||special==='col'&&!dx||special==='box'&&dx<=1&&dy<=1)blast.add(j)
        }
      }
      const keys=[...blast].filter(i=>power[i]==='key').length
      const open=keys>=locked
      const blocked=mission.locks.slice(keys,locked)
      const damage=b.all.filter(i=>hp[i]&&!blocked.includes(i)&&(blast.has(i)||kind[i]!=='bal'&&b.around(i).some(q=>blast.has(q))))
      if(mission.ch>=6&&original.length>=4){
        const q=b.all.find(i=>hp[i]&&!damage.includes(i)&&!blocked.includes(i))
        if(q!=null)damage.push(q)
      }
      return {damage,open,used,keys}
    }
    function affect(blast,ids){
      const {damage,used,keys}=impact(blast,ids)
      if(keys){mission.locks.splice(0,keys);locked=mission.locks.length;hint(locked?'Bir anahtar daha bul!':'Kilit açıldı! Kalan katları temizle.')}
      for(const q of used)power[q]=''
      if(keys)for(const q of blast)if(power[q]==='key')power[q]=''
      for(const q of damage){hp[q]--;remaining--;burst(...b.xy(q),kind[q]==='bal'?'#ffc242':kind[q]==='buz'?'#55ccff':'#ed4978')}
      if(damage.length)tone(645,.13,'triangle',985)
    }
    function tile(i,x,y){
      if(!hp[i])return
      const ice=kind[i]==='buz',honey=kind[i]==='bal'
      const fill=ice?'#9eeaff':honey?'#ffd064':'#fc80a8',edge=ice?'#298bb9':honey?'#b96813':'#bc3467'
      round(x-24,y-24,48,48,ice?6:14,fill,edge,2.6)
      if(hp[i]>1)round(x-20,y-20,40,40,7,'#ffffff22','#fff',2)
      if(ice)path('#fff',2,[[x-20,y+3],[x-11,y-6],[x-14,y-10],[x-3,y-21]])
      if(honey)for(let j=-1;j<=1;j++)round(x-18,y+j*10-3,36,6,3,'#ea931877')
    }
    function token(i,x,y){
      const special=power[i],closed=mission.locks.includes(i)
      if(hp[i]){
        const color={bal:'#af5c00',buz:'#187ab8',reçel:'#b91c53'}[kind[i]]
        circle(x+15,y+15,9,color,white,1.3);text(hp[i],x+15,y+15,12,white)
      }
      if(!special&&!closed)return
      at(x-13,y-13,0,1,()=>{
        circle(0,0,11,closed?'#3c254c':special==='key'?'#a85407':'#6936b6',white,1.6)
        if(closed){circle(0,-3,4,null,white,2);round(-6,-2,12,9,2,white);circle(0,2,1.6,ink)}
        else if(special==='key'){circle(-3,-3,3.4,null,'#ffe567',2.3);path('#ffe567',2.5,[[0,0],[5,5],[7,3]])}
        else if(special==='box'){round(-7,-5,14,12,2,'#ff6593');round(-1,-6,2,13,0,white);round(-7,-3,14,2,0,white)}
        else text(special==='row'?'↔':'↕',0,0,16,white)
      })
    }

    const goal=heart?50+8*tier:star?32+4*tier:42+4*tier
    let a=[],pathIds=[],selected=-1,start=-1,tip,lock=0,offset=[],done=0,last=0,swap=null
    const label=heart?'kalp':star?'yıldız':'tatlı'
    hint(map?mission.tip:heart?'Komşu kalpleri patlat':star?'En az 3 yıldızı sürükleyerek bağla':'İki komşu tatlıyı değiştir')
    function lines(){
      const out=new Set()
      for(let i=0;i<a.length;i++){
        for(const step of [1,6])if((step===6||i%6<4)&&a[i]===a[i+step]&&a[i]===a[i+step*2]){
          out.add(i);out.add(i+step);out.add(i+step*2)
        }
      }
      return [...out]
    }
    function flip(i,j){[a[i],a[j]]=[a[j],a[i]]}
    function possible(){
      for(const i of b.all){
        const ns=b.around(i,star)
        if(!candy){
          const same=ns.filter(j=>a[i]===a[j])
          if(same.length>=(heart?1:2))return heart?[i,same[0]]:[same[0],i,same[1]]
        }else for(const j of ns)if(j>i){
          flip(i,j);const yes=lines().length;flip(i,j)
          if(yes)return [i,j]
        }
      }
      return null
    }
    function prepare(){
      do{
        a=[]
        for(const i of b.all){
          let k
          do{k=drawType()}
          while(candy&&((i%6>=2&&k===a[i-1]&&k===a[i-2])||(i>=12&&k===a[i-6]&&k===a[i-12])))
          a.push(k)
        }
      }while(!(tip=possible()))
      offset=b.all.map(i=>-95+b.Y(i)*12)
      last=g.t
    }
    function remove(ids){
      if(candy){
        const blast=new Set(ids)
        for(const i of ids)for(const step of [1,6]){
          const run=[i]
          for(let j=i+step;j<36&&(step===6||j%6)&&a[j]===a[i];j+=step)run.push(j)
          if(run.length>=4){
            for(let q=0;q<36;q++)if(run.length>=5?a[q]===a[i]:step===1?b.Y(q)===b.Y(i):b.X(q)===b.X(i))blast.add(q)
            tone(835,.21,'sine',1340)
          }
        }
        if(map)affect(blast,ids);ids=[...blast];hits+=ids.filter(i=>a[i]===targetType).length
      }
      const n=ids.length
      if(!star){started=true;chain=g.t-previous<(heart?1.9:3.5)?Math.min(5,chain+1):1;previous=g.t;charge=Math.min(100,charge+n*(heart?2.3:3.1)+chain);if(!map)types=Math.min(heart?6:8,(heart?4:6)+Math.floor((done+n)/70))}
      done+=n;point((n+Math.max(0,n-3)*2)*(star?1:chain),...b.xy(ids[0]),a[ids[0]])
      for(let i of ids){burst(...b.xy(i),candy?crumbs[sweet(a[i])]:colors[a[i]]);a[i]=-1}
      for(let x=0;x<6;x++){
        let write=30+x
        for(let i=30+x;i>=0;i-=6)if(a[i]!==-1){
          a[write]=a[i];offset[write]=b.d*(i-write)/6;write-=6
        }
        const drop=-(b.Y(write)+1)*b.d
        for(let i=write;i>=0;i-=6){a[i]=drawType();offset[i]=drop}
      }
      last=g.t;lock=.34;pathIds=[];selected=-1;tip=null
    }
    function change(i,j){
      selected=-1;start=-1;flip(i,j)
      const match=lines()
      if(match.length){
        if(map)moves--;swap={i,j,t:0,match};tone(671,.08,'sine',819)
      }else{
        flip(i,j);miss(...b.xy(j))
      }
    }
    function extend(i){
      if(i<0||lock||swap)return
      if(star&&pathIds.length){
        const prev=pathIds.at(-1)
        if(pathIds.at(-2)===i)pathIds.pop()
        else if(a[prev]===a[i]&&b.around(prev,true).includes(i)&&!pathIds.includes(i)){
          pathIds.push(i);tone(400+pathIds.length*55,.13)
        }
      }
    }
    let anchor=null
    function trace(x,y){
      if(!anchor)return
      const dx=x-anchor.x,dy=y-anchor.y
      if(candy&&start>=0){
        const major=Math.max(Math.abs(dx),Math.abs(dy))
        if(major<Math.max(10,b.d*.29))return
        const dest=start+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*Math.sqrt(b.all.length))
        if(dest>=0&&dest<b.all.length&&b.dist(start,dest)===1)change(start,dest)
      }else if(star){
        const samples=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(b.d*.38)))
        for(let j=1;j<=samples;j++)extend(b.pick(anchor.x+dx*j/samples,anchor.y+dy*j/samples))
        anchor={x,y}
      }
    }
    prepare()
    return {
      down(x,y){
        anchor=null
        const i=b.pick(x,y)
        if(i<0||lock||swap)return
        anchor={x,y}
        if(heart){
          const region=[i]
          for(const p of region)for(const q of b.around(p))if(a[p]===a[q]&&!region.includes(q))region.push(q)
          if(region.length>1)remove(region)
          else miss(x,y)
        }else if(star){
          pathIds=[i];tone(410,.1)
        }else{
          if(selected>=0&&b.dist(i,selected)===1)change(selected,i)
          else{selected=i;start=i;tone(280,.09,'triangle',460)}
        }
      },
      move:trace,cancel(){anchor=null;start=-1;pathIds=[];selected=-1},
      up(x,y){
        trace(x,y);anchor=null
        start=-1
        if(!star||!pathIds.length)return
        if(pathIds.length>=3)remove(pathIds)
        else{miss(x,y);pathIds=[]}
      },
      update(dt){
        if(!map&&started&&!star&&!lock&&!swap){charge-=dt*Math.min(12,(heart?4.5:3.4)+done*.019);if(charge<=0){g.end(done+' '+label+' topladın!');return}}
        if(swap){
          swap.t+=dt
          if(swap.t>=.18){remove(swap.match);swap=null}
        }
        if(lock&&(lock=Math.max(0,lock-dt))===0){
          if(star&&done>=goal){g.end('Hedef tamamlandı!');return}
          const line=candy?lines():[]
          if(line.length)remove(line)
          else if(map&&!remaining&&done>=quota&&hits>=bonusGoal){g.end('Tatlılar hazır!');return}
          else if(map&&moves<=0){g.end(remaining?'Kalan kat: '+remaining:'Hedef tamamlanmadı',false);return}
          else if(!(tip=possible()))prepare()
        }
        for(const i of b.all)offset[i]*=Math.exp(-16*dt)
      },
      draw(){
        sky(heart?'sunset':star?'night':'candy')
        if(map){
          bar(moves+' hamle kaldı',Math.min(done,quota)+' / '+quota+' tatlı   •   '+(mission.total-remaining)+' / '+mission.total+' kat')
          if(targetType>=0){badge(sweet(targetType),89,456,36,'sweet');text(Math.min(hits,bonusGoal)+' / '+bonusGoal+' hedef tatlı',208,456,16,ink)}
          else text(mission.name+'   •   '+(remaining?remaining+' kat kaldı':'Katlar temiz!'),180,454,15,ink)
        }
        else if(star)bar(done+' / '+goal+' '+label,'Zincir uzunluğu  '+pathIds.length)
        else{bar(done+' '+label+(chain>1&&g.t-previous<2?'  ×'+chain:''),started?'Eşleştirerek çubuğu doldur':'İlk eşleşmeyle başla');round(22,446,316,15,7,'#492c5355');round(22,446,Math.max(0,charge*3.16),15,7,charge<25?'#ff527e':'#4be5b4')}
        panel(14,98,332,334,star?'#484074e8':'#fff7f4ec',21)
        c.save();c.beginPath();c.rect(15,99,330,332);c.clip()
        for(const i of b.all){
          const [x,y]=b.xy(i),sel=i===selected||pathIds.includes(i)
          const suggest=tip?.includes(i)&&g.t-last>4&&wave(0,6)>0&&selected<0&&!pathIds.length
          round(x-24,y-24,48,48,14,sel?'#fff8b9':star?'#ffffff21':'#ffddea99',sel?'#ffac42':suggest?'#fcbe34':null,3)
          if(map)tile(i,x,y)
        }
        if(pathIds.length>1)path(white,8,pathIds.map(b.xy))
        for(const i of b.all){
          let [x,y]=b.xy(i)
          if(swap&&(i===swap.i||i===swap.j)){
            const [a,e]=b.xy(i===swap.i?swap.j:swap.i),q=swap.t/.18
            x=a+(x-a)*q;y=e+(y-e)*q
          }
          badge(sweet(a[i]),x,y+offset[i],map&&hp[i]?34:pathIds.includes(i)?49:43,heart?'heart':star?'star':'sweet',wave(i*4,2)*.058)
        }
        if(map)for(const i of b.all)token(i,...b.xy(i))
        c.restore();signal()
      }
    }
  }

  function donut(){
    const phase=pi/3,angle=j=>-pi/2+j*phase
    const goal=3+Math.ceil(tier/2)
    let rot,display,turns=0,level=0,wait=0
    function fresh(){
      rot=range(3).map(()=>1+rand(5));display=rot.slice()
      hint(tier<2?'Önce dış halkayı çevir':'Kalpleri okun altında hizala')
    }
    fresh()
    function ring(x,y,r,a,k){
      const seg=(a0,a1,inner,outer,fill)=>{
        c.beginPath();c.arc(x,y,outer,a0,a1);c.arc(x,y,inner,a1,a0,true);c.closePath()
        c.fillStyle=fill;c.fill()
      }
      const start=a-phase*.5+.018,stop=a+phase*.5-.018
      seg(start,stop,r-19,r+19,dark[k]);seg(start+.014,stop-.014,r-15,r+18,colors[k])
      seg(start+.08,stop-.08,r+9,r+12,'#ffffff66')
      const X=x+r*Math.cos(a),Y=y+r*Math.sin(a)
      if(k===0)item('heart',X,Y,30)
      else marker(k,X,Y,52)
    }
    return {
      down(x,y){
        if(wait)return
        const k=Math.floor((153-Math.hypot(x-180,y-269))/42)
        if(k<0||k>2)return
        turns++
        for(let j=k;j<3;j++){
          // A ring always advances one notch. Later stages reverse linked inner rings.
          rot[j]+=j>k&&((tier>=2&&j===2)||(tier===4&&level%2===0))?-1:1
        }
        tone(384+k*98,.18,'triangle',480+k*132)
        if(rot.every(r=>r%6===0)){
          point(12,180,129,0);wait=.88;hint('Tam uyum!')
        }else if(tier<3)hint(rot[0]%6?'Dış halkadaki kalbi yukarı getir':rot[1]%6?'Şimdi ortadaki halkayı çevir':'Son olarak iç halkayı çevir')
      },
      update(dt){
        for(let j=0;j<3;j++)display[j]+=(rot[j]-display[j])*(1-Math.exp(-18*dt))
        if(wait&&(wait=Math.max(0,wait-dt))===0){if(++level===goal)g.end('Donutlar hazır!');else fresh()}
      },
      draw(){
        sky('candy');bar('Donut  '+(level+1)+' / '+goal,tier<2?turns+' dokunuş':'İç halkalar ters de dönebilir',wait?'wink':'happy')
        circle(180,274,163,'#96596583')
        circle(180,269,161,'#ae6647',white,5)
        circle(180,269,155,'#ffc78d')
        for(let k=0;k<3;k++)for(let j=0;j<6;j++)ring(180,269,132-k*42,angle(j+display[k]),j)
        circle(180,269,27,'#845162',white,2);item('heart',180,269,39+wave()*3)
        at(180,103+wave()*2,0,1,()=>{
          c.fillStyle=ink;c.beginPath();c.moveTo(-17,-8);c.lineTo(17,-8);c.lineTo(0,13);c.closePath();c.fill()
        })
      }
    }
  }

  function sleepy(){
    const b=grid(3,310,111),toggle=i=>[i,...b.around(i)].reduce((bits,j)=>bits|(1<<j),0)
    let level=0,plan=0,board=0,changed=[],last=0,wait=0
    function fresh(){
      plan=0;board=0
      for(const i of shuffle(b.all.slice()).slice(0,level+1+tier)){plan^=1<<i;board^=toggle(i)}
      last=g.t;changed=[]
    }
    function animal(x,y,k,awake){
      if(k===0){pet(x,y,71,awake?'happy':'sleep');return}
      const bunny=k===1,col=bunny?'#fff3ee':'#ffc17c',line=bunny?'#c390a0':'#af6d4d'
      for(const s of [-1,1])at(x+s*18,y-18,s*.31,1,()=>{
        if(bunny){round(-9,-22,18,37,9,col,line);round(-5,-16,10,26,5,'#ffabc2')}
        else{circle(0,0,12,col,line);circle(0,0,7,'#e98b7e')}
      })
      round(x-31,y-22,62,50,23,col,line)
      for(const s of [-1,1]){
        const u=x+13*s
        if(awake){circle(u,y,4,ink);circle(u-1,y-1,1.5,white)}
        else path(ink,2.8,[[u-5,y],[u,y+3],[u+5,y]])
        circle(x+20*s,y+8,4.3,'#fa91a0')
      }
      circle(x,y+10,10,white);circle(x,y+6,4,ink)
      path(ink,2,[[x-4,y+12],[x,y+14],[x+4,y+12]])
    }
    fresh();hint('Dokununca komşular da değişir')
    return {
      down(x,y){
        const i=b.pick(x,y)
        if(wait||i<0)return
        board^=toggle(i);plan^=1<<i;changed=[i,...b.around(i)];last=g.t
        tone(250+i*16,.34,'sine',board&(1<<i)?420:160)
        if(!board){point(6+level*2,x,y,3);wait=.76}
      },
      update(dt){if(wait&&(wait=Math.max(0,wait-dt))===0){if(++level===4)g.end('Tatlı rüyalar!');else fresh()}},
      draw(){
        sky('night')
        const suggest=b.all.find(i=>plan&(1<<i))
        bar('Gece  '+(level+1)+' / 4',!board?'Herkes uyudu':g.t-last>2.5?'Işıklı yastığı dene':'Hepsini uyut','sleep')
        for(const i of b.all){
          const [x,y]=b.xy(i),awake=board&(1<<i),pulse=i===suggest&&g.t-last>2.5
          const a=clamp((g.t-last)*2.9,0,1)
          if(pulse)round(x-50,y-50,100,100,23,'#ffe15d',white,2)
          panel(x-45,y-45,90,90,awake?'#ffedba':'#a398e8')
          animal(x,y+5+(changed.includes(i)?-12*Math.sin(a*pi):0)+wave(i,awake?3:1.8)*2,i%3,awake)
          if(!awake)text('zZ',x+25,y-26+wave(i)*3,17,white)
          else if(pulse)item('star',x+25,y-23,25+3*wave())
        }
      }
    }
  }

  function slide(){
    const width=tier<2?4:5,b=grid(width,312,112),scale=4/width,goal=tier>=3?4:3
    let a,level=0,sel=-1,drag=null,wait=0,anim=null,last=0,tip
    function clear(i,j){
      if(i===j||a[i]<0||a[i]!==a[j]||(b.X(i)!==b.X(j)&&b.Y(i)!==b.Y(j)))return false
      const step=Math.sign(j-i)*(b.X(i)===b.X(j)?width:1)
      for(let m=i+step;m!==j;m+=step)if(a[m]!==-1)return false
      return true
    }
    function possible(){
      for(const i of b.all)for(const j of b.all)if(clear(i,j))return [i,j]
      return null
    }
    function arrange(tokens){
      // Place pairs in reverse order; the newest pair always has a clear line.
      for(;;){
        a=b.all.map(()=>-1)
        for(const k of tokens){
          const choices=[]
          for(const i of b.all)if(a[i]===-1)for(const step of [width,1]){
            for(let j=i+step;j<width*width&&(step===width||b.Y(i)===b.Y(j))&&a[j]===-1;j+=step)choices.push([i,j])
          }
          if(!choices.length)break
          const [i,j]=choices[rand(choices.length)]
          a[i]=k;a[j]=k
        }
        if(a.filter(k=>k>=0).length===tokens.length*2)break
      }
      tip=possible();last=g.t;sel=-1
    }
    function fresh(){arrange(shuffle(range(Math.min(10,4+level+tier))))}
    fresh();hint('Yolu açık eşleri birleştir')
    function attempt(i){
      if(i<0||sel<0||i===sel||anim||wait)return
      if(clear(sel,i)){
        anim={from:sel,to:i,p:0};tone(310,.23,'sine',690)
        sel=-1;drag=null
      }else if(a[i]>=0){miss(...b.xy(i));sel=i}
    }
    return {
      down(x,y){
        const i=b.pick(x,y)
        if(i<0||a[i]<0||anim||wait)return
        if(sel!==-1&&sel!==i&&a[sel]===a[i])attempt(i)
        else {sel=i;tone(416,.12,'triangle')}
        if(sel>=0)drag=[x,y]
      },
      move(x,y){if(drag)drag=[x,y]},cancel(){drag=null},
      up(x,y){
        if(!drag)return
        drag=null
        const i=b.pick(x,y)
        if(i>=0&&sel>=0&&a[i]===a[sel])attempt(i)
      },
      update(dt){
        if(anim&&(anim.p+=dt*4)>=1){
          const {from,to}=anim;point(3,...b.xy(to),a[from]);a[from]=a[to]=-1
          anim=null;last=g.t;tip=possible()
          if(a.every(k=>k===-1))wait=.65
          else if(!tip)arrange([...new Set(a.filter(k=>k>=0))])
        }
        if(wait&&(wait=Math.max(0,wait-dt))===0){if(++level===goal)g.end('Bütün ikizler buluştu!');else fresh()}
      },
      draw(){
        sky('sky');bar('Buz pisti  '+(level+1)+' / '+goal,'Kalan çift  '+a.filter(k=>k!==-1).length/2)
        panel(15,103,330,330,'#8bcaec')
        for(const i of b.all){
          const [x,y]=b.xy(i),k=a[i]
          const on=i===sel||tip?.includes(i)&&g.t-last>4&&wave(0,6)>0
          round(x-36*scale,y-36*scale,72*scale,72*scale,15,k===-1?'#ffffff52':pastels[k%6],on?'#ffb01b':white,on?4:1.7)
        }
        if(drag&&sel>=0)path(white,7,[b.xy(sel),drag])
        for(const i of b.all)if(a[i]>=0){
          let [x,y]=b.xy(i);const k=a[i]
          if(anim?.from===i){
            const [u,v]=b.xy(anim.to)
            x+=(u-x)*anim.p;y+=(v-y)*anim.p
          }
          at(x,y,0,scale,()=>{
            pet(0,-4+wave(i)*1.5,58,i===sel?'wink':'happy')
            circle(16,16,17,dark[k%6],white,2)
            item(['heart','leaf','star','flower','fish','carrot','berry','cookie','gem','cake'][k],16,16,26)
          })
        }
        signal()
      }
    }
  }
  return ({14:flowers,15:seek,17:melody,18:hide,19:match,20:match,21:match,25:donut,26:sleepy,27:slide})[id]()
}


