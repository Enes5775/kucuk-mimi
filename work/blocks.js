// Mimi's quilt. Pieces rotate only when dealt, so the preview is always exact.
const fabrics=[
 ['#fff1dd','#f5b8ce','#603857','#fe738c','#64dfca','#ffb941','#ad90fa','#71bfff'],
 ['#b7f4fa','#9cacee','#303e71','#74b5ff','#80f4d2','#ffdc75','#f687c3','#b697ff'],
 ['#fff9cf','#96dfbc','#245655','#82d772','#ff9567','#ffdc59','#60dcdf','#f69bcd'],
 ['#ba9ef5','#7864be','#41305d','#ffafcd','#ffa865','#8fe8ff','#d59eff','#c4ef86']
]
const patterns=['11','111','11/10','1111','11/11','111/010','011/110','111/100','11111','111/100/100','111/111','111/111/111']
function shape(pattern,turns){
 let cells=[]
 pattern.split('/').forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')cells.push([x,y])}))
 for(let i=0;i<turns;i++)cells=cells.map(([x,y])=>[-y,x])
 const xs=cells.map(a=>a[0]),ys=cells.map(a=>a[1])
 const left=Math.min(...xs),top=Math.min(...ys)
 return {cells:cells.map(([x,y])=>[x-left,y-top]),w:Math.max(...xs)-left+1,h:Math.max(...ys)-top+1}
}
const variants=patterns.map(p=>[0,1,2,3].map(turn=>shape(p,turn)))
const random=n=>Math.floor(Math.random()*n)
const lines=Array.from({length:16},(_,i)=>Array.from({length:8},(_,j)=>i<8?8*i+j:i-8+8*j))
const X=20,Y=56,D=40
// Precompute each distinct orientation and its legal board footprints once.
const catalog=[]
const seen=new Set()
for(const [family,group] of [...variants,[shape('1',0)]].entries())for(const p of group){
 const key=p.cells.map(([x,y])=>x+8*y).sort((a,b)=>a-b).join(',')
 if(seen.has(key))continue
 seen.add(key)
 const spots=[]
 for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++){
  const ids=p.cells.map(([u,v])=>x+u+8*(y+v))
  const touched=Array.from(new Set(ids.flatMap(i=>[i>>3,8+i%8])))
  spots.push({ids,touched})
 }
 catalog.push({...p,family,spots})
}
// Try a route through all three pieces on a scratch board. Only the pieces
// are dealt. The player decides where they go, and in what order.
function plan(board,turn){
 const sim=board.slice(),bag=[]
 for(let slot=0;slot<3;slot++){
  const counts=lines.map(line=>line.reduce((n,i)=>n+!!sim[i],0))
  const used=counts.slice(0,8).reduce((a,b)=>a+b,0)
  const rescue=used>=34||used>=23&&Math.random()<.38
  let best=-Infinity,winner
  for(const p of catalog){
   const n=p.cells.length
   if(n===1&&used<38)continue
   if(turn<9&&n>6)continue
   if(turn===0&&slot<2&&(p.family!==3||p.h!==1))continue
   const style=Math.random()*10+(rescue?0:n*(used<20?.95:.45))-(bag.some(b=>b.family===p.family)?6:0)
   for(const spot of p.spots){
    const {ids,touched}=spot
    if(ids.some(i=>sim[i]))continue
    let full=0,fit=0
    for(const line of touched){
     let k=counts[line]
     for(const i of ids)if((line<8?i>>3:8+i%8)===line)k++
     if(k===8)full++
     else fit+=k*k*.019
    }
    const rank=style+fit+Math.random()*2+full*full*(rescue?15:used<18?.35:2)
    if(rank>best){best=rank;winner={p,spot}}
   }
  }
  if(!winner){
   const p=catalog.at(-1)
   winner={p,spot:p.spots.find(o=>!sim[o.ids[0]])}
  }
  bag.push(winner.p)
  for(const i of winner.spot.ids)sim[i]=1
  const cleared=lines.filter(line=>line.every(i=>sim[i]))
  for(const line of cleared)for(const i of line)sim[i]=0
 }
 if(turn)for(let i=2;i>0;i--){const j=random(i+1);[bag[i],bag[j]]=[bag[j],bag[i]]}
 return bag
}

export function blocks(g){
 const {c,round,circle,text}=g
 const board=Array(64).fill(0)
 let tray=[],selected=-1,drag=null,target=null,theme=0,chain=0,grace=0,clears=0,turn=0
 let flash=[],placed=[],last=-2,ending=0,bonus=false,invalid=-2
 const paper='#fff9ed'
 let previous=null,returning=null,usable=[],lastLines=0,lastTick=-1,dealt=0,chimes=[]
 function refresh(){usable=tray.map(p=>!!p&&playable(p))}
 function predicted(){
  const n=target.full.length
  return target.ids.length+n*n*20*Math.min(8,chain+1)+(n&&board.every((cell,i)=>!cell||target.lit.has(i))&&target.ids.every(i=>target.lit.has(i))?250:0)
 }
 g.hint('Satır veya sütun doldur. Tahtayı boşaltınca renkler değişir!')
 const fits=(p,x,y)=>x>=0&&y>=0&&x+p.w<=8&&y+p.h<=8&&p.cells.every(([dx,dy])=>!board[x+dx+8*(y+dy)])
 function playable(p){
  for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++)if(fits(p,x,y))return true
  return false
 }
 function deal(){
  dealt=turn?g.t:-1
  const offset=random(5)
  tray=plan(board,turn||Number(g.best>0)).map((piece,i)=>({...piece,color:3+(offset+2*i)%5}))
 }
 deal();refresh()
 function preview(p,x,y){
  const ids=p.cells.map(([u,v])=>x+u+(y+v)*8)
  const ok=fits(p,x,y)
  const full=ok?lines.filter(row=>row.every(i=>board[i]||ids.includes(i))):[]
  return {x,y,ids,ok,full,lit:new Set(full.flat())}
 }
 function place(){
  const p=tray[selected],{ids,full,lit,x,y}=target
  previous={board:board.slice(),tray:tray.slice(),score:g.score,theme,themeRound,chain,grace,clears,turn}
  placed=ids;turn++;last=g.t
  for(const i of ids)board[i]=p.color
  tray[selected]=null;selected=-1
  const n=full.length;lastLines=n
  flash=Array.from(lit,i=>({i,color:fabrics[theme][board[i]]}))
  for(const i of lit)board[i]=0
  bonus=n>0&&!board.some(Boolean)
  if(n){
   clears+=n;chain++;grace=2
   if(n>1)for(const line of full){
    const mid=line[3]
    g.burst(X+(mid%8+.5)*D,Y+(Math.floor(mid/8)+.5)*D,'#ffe988')
   }
   if(bonus){
    themeRound++;theme=(theme+1)%fabrics.length
    g.burst(180,180,'#ffed8c')
   }
   const root=392*Math.pow(2,Math.min(chain-1,6)/12)
   g.tone(root,.21,'sine')
   chimes=(bonus?[1.25,1.5,2,2.5]:n>1?[1.25,1.5,2]:[1.5]).map((ratio,i)=>({at:g.t+.068*(i+1),hz:root*ratio}))
  }else{
   if(--grace<0)chain=0
   g.tone(385-p.cells.length*15,.12,'sine',148);g.tone(690,.055,'triangle',420)
  }
  g.add(ids.length+n*n*20*Math.min(8,chain)+(bonus?250:0),X+(x+p.w/2)*D,Y+(y+p.h/2)*D)
  if(!tray.some(Boolean))deal()
  refresh();if(!usable.some(Boolean))ending=g.t+2.35
 }
const gap=()=>Math.min(86,(g.extraY||0)*.73)
 const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
 const home=i=>60+120*i
 const size=p=>Math.min(28,96/p.w,68/p.h)
 function undo(){
  if(!previous||drag)return
  const state=previous
  previous=null
  board.splice(0,64,...state.board)
  ;({tray,theme,themeRound,chain,grace,clears,turn}=state)
  if(g.restoreScore)g.restoreScore(state.score)
  else g.score=state.score
  selected=-1;ending=0;last=-3;flash=[];placed=[];bonus=false;returning=null;chimes=[]
  refresh()
  g.tone(455,.13,'sine',298)
 }
 function down(x,y,id,pointer='touch'){
  if(x>=296&&y>=-3&&y<=46){undo();return}
  if(ending)return
  returning=null
  if(y>=388+gap()&&y<=485+gap()){
   const slot=clamp(Math.floor(x/120),0,2)
   if(!tray[slot])return
   const toggle=selected===slot
   selected=slot
   drag={x,y,tray:true,moved:false,touch:pointer!=='mouse',toggle,since:g.t}
   g.tone(510,.07,'sine',640)
  }else if(selected>=0&&x>=X-7&&x<X+D*8+7&&y>=Y-7&&y<Y+D*8+7){
   drag={x,y,tray:false}
   move(x,y)
  }else selected=-1
 }
 function move(x,y){
  if(!drag)return
  const p=tray[selected],w=p.w*D,h=p.h*D
  if(drag.tray){
   // A little thumb movement during a tap should not drop a piece.
   if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<(drag.touch?10:4))return
   drag.moved=true
   const lift=drag.touch?Math.min(107,68+gap())+(h-D)/2:0
   const fingerY=y
   y=drag.touch&&fingerY>=Y-18?Math.max(Y+h/2,fingerY-lift):fingerY-lift
   drag.cx=clamp(x,w/2,360-w/2);drag.cy=y
   if(y>Y+8*D-h/2+29||y<Y-25){target=null;return}
   // Pull back over the tray to abandon a drag without playing it.
   if(drag.touch&&fingerY>435+gap()-4){target=null;return}
  }
  const fx=clamp((x-X-w/2)/D,0,8-p.w),fy=clamp((y-Y-h/2)/D,0,8-p.h)
  // A small dead band around the visible snap point prevents release jitter.
  if(target?.ok&&Math.abs(target.x-fx)<.59&&Math.abs(target.y-fy)<.59)return
  const u=Math.round(fx),v=Math.round(fy)
  let next=preview(p,u,v)
  if(!next.ok&&drag.moved){
   // Only assist a near miss at a cell boundary, never jump across a block.
   let best=.71**2
   for(const [a,b] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
    const distance=(a-fx)**2+(b-fy)**2
    if(distance<best&&fits(p,a,b)){best=distance;next=preview(p,a,b)}
   }
  }
  if(!target?.full.length&&next.full.length&&g.t-lastTick>.13){
   lastTick=g.t;g.tone(784,.075,'sine',830)
  }
  target=next
 }
 function cancel(){drag=null;target=null;selected=-1}
 function up(x,y){
  if(!drag)return
  move(x,y)
  if(drag.tray&&!drag.moved){
   if(drag.toggle)selected=-1
  }else if(target?.ok&&y>=Y-25&&y<=480+gap()){
   place()
  }else{
   if(target){invalid=g.t;g.tone(224,.09,'sine',174)}
   if(drag.moved){
    returning={slot:selected,x:drag.cx,y:drag.cy,at:g.t}
    selected=-1
   }
  }
  drag=null;target=null
 }
 function key(code,on){
  if(!on||drag)return
  if(code==='KeyZ'||code==='Backspace'){undo();return}
  if(ending)return
  if(code==='Escape'){cancel();return}
  if(/^Digit[123]$/.test(code)){
   const i=+code.at(-1)-1
   if(!usable[i])return
   selected=i
   const p=tray[i],spot=p.spots.find(s=>s.ids.every(j=>!board[j]))
   target=preview(p,Math.min(...spot.ids.map(j=>j%8)),Math.floor(Math.min(...spot.ids)/8))
   return
  }
  if(selected<0||!target)return
  const p=tray[selected]
  if(code==='Enter'||code==='Space'){
   if(target.ok){place();target=null}
   return
  }
  const x=target.x+(code==='ArrowRight')-(code==='ArrowLeft')
  const y=target.y+(code==='ArrowDown')-(code==='ArrowUp')
  target=preview(p,clamp(x,0,8-p.w),clamp(y,0,8-p.h))
 }

// Paint one high-resolution sprite per colour. The same bevels and stamps
 // are used on the tray, the floating piece and the finished board.
 const sprites=new Map()
 function tile(x,y,d,color,mark){
  const key=color+mark
  if(!sprites.has(key)){
   const art=document.createElement('canvas')
   art.width=art.height=120
   const b=art.getContext('2d')
   b.scale(3,3)
   function box(x,y,w,h,r,fill){
    b.fillStyle=fill;b.beginPath();b.roundRect(x,y,w,h,r);b.fill()
   }
   box(.7,1.6,38.6,38,10,color)
   box(.7,1.6,38.6,38,10,'#45133465')
   box(.7,.5,38.6,36,10,color)
   const light=b.createLinearGradient(0,0,0,36)
   light.addColorStop(0,'#ffffffa8');light.addColorStop(.3,'#ffffff27')
   light.addColorStop(.7,'#ffffff00');light.addColorStop(1,'#82214240')
   box(.7,.5,38.6,36,10,light)
   b.strokeStyle='#fff8dc99';b.lineWidth=1.3;b.stroke()
   box(5,4,15,3,2,'#ffffffad')
   box(22,4,3,3,2,'#ffffff86')
   box(8,31,24,1.7,1,'#ffffff42')
   const stamps=[
    'M20 27C17 25 10 21 11 16Q13 10 20 15Q27 10 29 16Q30 21 20 27Z',
    'M20 11L23 17L29 18L24 22L25 28L20 25L15 28L16 22L11 18L17 17Z',
    'M20 11Q22 17 29 20Q22 22 20 29Q18 22 11 20Q18 17 20 11',
    'M12 24Q20 12 28 24Q29 29 20 27Q11 29 12 24M11 17a2.6 3.1 0 1 0 5.2 0a2.6 3.1 0 1 0 -5.2 0M17 14a3 3.3 0 1 0 6 0a3 3.3 0 1 0 -6 0M24 17a2.6 3.1 0 1 0 5.2 0a2.6 3.1 0 1 0 -5.2 0',
    'M23 11A9 9 0 1 0 29 23Q16 25 23 11Z'
   ]
   const stamp=new Path2D(stamps[mark])
   b.translate(0,1.4);b.fillStyle='#68284840';b.fill(stamp)
   b.translate(0,-1.4);b.fillStyle='#fffde6bd';b.fill(stamp)
   sprites.set(key,art)
  }
  c.drawImage(sprites.get(key),x,y,d,d)
 }
 function pieceAt(p,cx,cy,d,opacity=1,raised=false){
  c.save();c.globalAlpha*=opacity
  if(raised)for(const [u,v] of p.cells)round(cx+(u-p.w/2)*d+1,cy+(v-p.h/2)*d+7,d-2,d-2,d*.24,'#210b3959')
  for(const [u,v] of p.cells)tile(cx+(u-p.w/2)*d,cy+(v-p.h/2)*d,d,fabrics[theme][p.color],p.color-3)
  c.restore()
 }
 function draw(){
  const [a,b,ink]=fabrics[theme]
  const side=g.side||0,top=-(g.above||0),bottom=480+(g.below||0)
  const room=Math.min(1,Math.max(0,-g.hudY/68))
  const t=g.t,age=t-last,celebrate=age<.85&&flash.length
  c.fillStyle=g.grad(top,bottom,a,b)
  c.fillRect(-side,top,360+2*side,bottom-top)
  for(let i=0;i<54+side/5;i++){
   const x=i*137%(360+2*side)-side,y=top+(i*83+t*6)%(bottom-top)
   circle(x,y,2+i%5,'#ffffff56')
  }
  c.save();c.globalAlpha=.55
  for(let s of [-1,1]){
   g.item('cloud',180+s*(148+Math.sin(t*.5)*9),13-room*59,108)
   g.item('cloud',180+s*110,bottom-6,244)
  }
  c.restore()
  const bounce=celebrate?Math.sin(age*12)*8:Math.sin(t*2)*1.8
  if(room>.5)for(let s of [-1,1]){
   g.item('star',180+s*86,-34+6*Math.sin(t*3+s),24,.19*s)
   g.item('heart',180+s*119,-18+5*Math.sin(t*3-s),16,.25*s)
  }
  // Mimi peeks over the board on tall displays.
  const look=drag?.cx==null?Math.sin(t*1.9)*.055:(drag.cx-180)*.0009
  g.pet(168,24-22*room+bounce,43+76*room,celebrate?'wink':ending?'sad':target?.full.length?'wow':'happy',look)
  const left=12
  round(left,2,106,40,19,'#fffaf3ed','#fffc',2)
  g.item('star',left+21,22,24,.15)
  text(ending?'Son şans':clears+' çizgi',left+69,23,14,ink)
  round(218,3,77,38,18,ink)
  text(chain?'Seri ×'+Math.min(chain,8):'Tur '+(themeRound+1),256,23,14,paper)
  c.save()
  if(!previous)c.globalAlpha=.58
  round(300,3,48,41,18,'#74395255');round(300,0,48,40,18,paper,'#fffe',2)
  c.translate(324,19);c.lineCap=c.lineJoin='round'
  g.path('M-10 -3H2Q11 -3 10 5Q9 11 0 10H-2M-4 -10L-11 -3L-4 4',null,ink,3)
  c.restore()
  round(10,53,340,339,23,'#5d2c5240')
  round(10,46,340,340,22,ink,paper,3)
  round(17,53,326,326,14,'#240e3136')
  for(let i=0;i<64;i++){
   const x=X+i%8*D,y=Y+Math.floor(i/8)*D
   round(x+1,y+1,38,38,9,(i+Math.floor(i/8))%2?'#fff1f92b':'#fff6ed1e')
   round(x+5,y+2,30,2,1,'#14093322')
   if(board[i]){
    const hop=age<.22&&placed.includes(i)?4*Math.sin(age/.22*Math.PI)*Math.exp(-age*6):0
    tile(x,y-hop,D,fabrics[theme][board[i]],board[i]-3)
   }
   if(target?.lit.has(i))round(x+1,y+1,38,38,9,'#fff09477','#fffbc4',2)
  }
  if(target){
   const p=tray[selected]
   for(const i of target.ids){
    const x=X+i%8*D,y=Y+Math.floor(i/8)*D
    round(x+1,y+1,38,38,9,target.ok?'#fffc':'#f65c787a',target.ok?'#fff':'#ff9d93',2)
    if(!target.ok&&board[i]){
     c.save();c.translate(x+20,y+20);g.path('M-7 -7L7 7M-7 7L7 -7',null,paper,4);c.restore()
    }
   }
   if(!drag?.moved&&target.ok)pieceAt(p,X+(target.x+p.w/2)*D,Y+(target.y+p.h/2)*D,D,.88)
  }
  if(age<.54)for(const {i,color} of flash){
   const x=X+(i%8+.5)*D,y=Y+(Math.floor(i/8)+.5)*D
   const k=clamp((age-(i%8+Math.floor(i/8))*.009)/.36,0,1)
   c.save();c.globalAlpha=1-k
   circle(x,y,15+k*16,'#fff5c459','#fffbc9',2)
   const d=40*(1-k*k)
   if(d>1)tile(x-d/2,y-d/2,d,color,1)
   g.item('star',x+Math.cos(i)*k*24,y-k*54,15+k*11,k*3);c.restore()
  }
  const gapY=gap(),base=435+gapY
  if(gapY>39){
   const info=ending?'Yer kalmadı':bonus&&age<1.45?'Tertemiz!  +250':celebrate&&lastLines>1?lastLines+' çizgi birden!':target?.full.length?target.full.length+' çizgi  •  +'+predicted():'Rekor  '+Math.max(g.best||0,g.score)
   const mid=391+gapY/2
   round(97,mid-16,166,32,16,'#fff8f2e8')
   text(info,180,mid+1,14,ink)
  }
  for(let i=0;i<3;i++){
   const p=tray[i],active=i===selected
   const x=home(i)+(active&&t-invalid<.25?3*Math.sin((t-invalid)*60):0)
   round(x-54,base-36,108,79,18,'#74365342')
   round(x-54,base-40,108,79,18,p?paper:'#fff9f368',active?ink:'#fffe',active?3:2)
   if(!p){circle(x,base,5,'#fff9');continue}
   const enter=clamp((t-dealt-i*.044)/.25,0,1)
   const pop=1+(enter-1)**3*1.7+(enter-1)**2*.7
   if(returning?.slot===i){
    const k=1-(1-clamp((t-returning.at)/.18,0,1))**3
    pieceAt(p,returning.x+(x-returning.x)*k,returning.y+(base-returning.y)*k,D+(size(p)-D)*k)
   }else if(pop>.01){
    pieceAt(p,x,base-(active?3:0),size(p)*pop,active&&drag?.moved ? .2 : usable[i]?1:.48)
   }
  }
  if(drag?.tray&&!drag.moved&&t-drag.since>.12){
   const p=tray[selected],k=1-(1-clamp((t-drag.since-.12)/.12,0,1))**3
   const width=p.w*D
   pieceAt(p,clamp(home(selected),width/2,360-width/2),base-(Math.min(106,68+gapY)+(p.h-1)*20)*k,size(p)+(D-size(p))*k,k,true)
  }
  if(drag?.moved){
   const p=tray[selected],ok=target?.ok
   const x=ok?X+(target.x+p.w/2)*D:drag.cx,y=ok?Y+(target.y+p.h/2)*D:drag.cy
   // The shadow marks the exact landing cells. Keep some continuous motion
   // on the lifted piece instead of stepping a whole tile under the finger.
   const dx=ok?clamp((drag.cx-x)*.38,-8,8):0
   const dy=ok?clamp((drag.cy-y)*.38,-8,8)-6:0
   pieceAt(p,x+dx,y+dy,D,ok ? .97 : target ? .4 : .88,true)
  }
 }
 let themeRound=0
 return {draw,down,move,up,cancel,blur:cancel,key,update(){
  if(returning&&g.t-returning.at>.18)returning=null
  if(ending&&g.t>=ending)g.end(clears+' çizgi temizledin!')
  while(chimes.length&&chimes[0].at<=g.t)g.tone(chimes.shift().hz,.24,'sine')
 }}
}

