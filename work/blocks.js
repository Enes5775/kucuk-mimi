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
 g.hint('Satır veya sütun doldur. Tahtayı boşaltınca renkler değişir!')
 const fits=(p,x,y)=>x>=0&&y>=0&&x+p.w<=8&&y+p.h<=8&&p.cells.every(([dx,dy])=>!board[x+dx+8*(y+dy)])
 function playable(p){
  for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++)if(fits(p,x,y))return true
  return false
 }
 function deal(){
  const offset=random(5)
  tray=plan(board,turn||Number(g.best>0)).map((piece,i)=>({...piece,color:3+(offset+2*i)%5}))
 }
 deal()
 function preview(p,x,y){
  const ids=p.cells.map(([u,v])=>x+u+(y+v)*8)
  const ok=fits(p,x,y)
  const full=ok?lines.filter(row=>row.every(i=>board[i]||ids.includes(i))):[]
  return {x,y,ids,ok,full,lit:new Set(full.flat())}
 }
 function place(){
  const p=tray[selected],{ids,full,lit,x,y}=target
  placed=ids;turn++;last=g.t
  for(const i of ids)board[i]=p.color
  tray[selected]=null;selected=-1
  const n=full.length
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
   g.tone(480+Math.min(chain,8)*37,bonus?.58:.28,'sine',bonus?1540:920)
  }else{
   if(--grace<0)chain=0
   g.tone(320+p.cells.length*22,.13,'sine',610)
  }
  g.add(ids.length+n*n*20*Math.min(8,chain)+(bonus?250:0),X+(x+p.w/2)*D,Y+(y+p.h/2)*D)
  if(!tray.some(Boolean))deal()
  if(!tray.some(p=>p&&playable(p)))ending=g.t+.87
 }
 const gap=()=>Math.min(86,(g.extraY||0)*.73)
 function down(x,y,id,pointer='touch'){
  if(ending)return
  if(y>=388+gap()&&y<=480+gap()){
   const slot=Math.floor(x/120)
   if(!tray[slot])return
   selected=slot
   drag={x,y,tray:true,moved:false,touch:pointer!=='mouse'}
   g.tone(410,.065,'sine',540)
  }else if(selected>=0&&x>=X&&x<X+D*8&&y>=Y&&y<Y+D*8){
   drag={x,y,tray:false}
   move(x,y)
  }else selected=-1
 }
 function move(x,y){
  if(!drag)return
  const p=tray[selected]
  if(drag.tray){
   if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<6)return
   drag.moved=true
   // Keep the bottom row reachable even on short phones.
   const lift=drag.touch?Math.min(107+20*(p.h-1),68+gap()+20*(p.h-1)):0
   y-=lift
   drag.cx=x;drag.cy=y
   if(y>Y+8*D+8||y<Y-22||x<X-17||x>360-X+17){target=null;return}
  }
  const u=Math.max(0,Math.min(8-p.w,Math.round((x-X)/D-p.w/2)))
  const v=Math.max(0,Math.min(8-p.h,Math.round((y-Y)/D-p.h/2)))
  if(target?.x!==u||target?.y!==v)target=preview(p,u,v)
 }
 function cancel(){drag=null;target=null}
 function up(x,y){
  if(!drag)return
  move(x,y)
  if(target&&x>=X-15&&x<=355&&y>=Y-14&&y<=480+gap()){
   if(target.ok)place()
   else{invalid=g.t;g.tone(240,.12,'triangle',150)}
  }
  cancel()
 }
 function tile(x,y,d,color,paw=false){
  const s=d/40
  c.save();c.translate(x,y);c.scale(s,s)
  round(1,1,38,38,9,color)
  round(1,1,38,38,9,'#4a16343b')
  round(1,1,38,33,9,color,'#ffffff63',1.2)
  round(5,4,29,11,6,'#ffffff36')
  round(7,5,12,3,2,'#ffffff9e')
  if(paw){
   const white='#fff9e7c9'
   g.ellipse(20,23,6,4.4,white)
   for(const j of [-1,0,1])circle(20+j*6,13+Math.abs(j)*3,2.4,white)
  }
  c.restore()
 }
 function draw(){
  const [a,b,ink,...colors]=fabrics[theme]
  const side=g.side||0,top=-(g.above||0),bottom=480+(g.below||0)
  c.fillStyle=g.grad(top,bottom,a,b)
  c.fillRect(-side,top,360+2*side,bottom-top)
  for(let i=0;i<58+side/5;i++){
   const x=i*137%(360+2*side)-side,y=top+(i*83+g.t*7)%(bottom-top)
   circle(x,y,2+i%5,'#ffffff48')
  }
  const age=g.t-last
  round(14,5,332,41,20,'#fff9efed','#fff',2)
  g.pet(44,28+Math.sin(g.t*4),43,bonus&&age<1?'wink':'happy',.07*Math.sin(g.t*2))
  text(ending?'Yer kalmadı':bonus&&age<1.5?'Tertemiz!  +250':clears+' çizgi',141,26,16,ink)
  round(226,10,112,31,15,ink)
  text(chain?'Seri ×'+Math.min(chain,8):'Tur '+(themeRound+1),282,26,15,'#fffaf2')
  round(12,51,336,338,20,'#482e583d')
  round(12,48,336,336,19,ink,'#fffcf4',3)
  for(let i=0;i<64;i++){
   const x=X+i%8*D,y=Y+Math.floor(i/8)*D
   round(x+1,y+1,38,38,8,(i+Math.floor(i/8))%2?'#fff6ed1a':'#fff6ed26')
   if(board[i]){
    const hop=age<.22&&placed.includes(i)?3*Math.sin(age/.22*Math.PI):0
    tile(x,y-hop,D,fabrics[theme][board[i]],i%7===0)
   }
   if(target?.lit.has(i))round(x,y,D,D,8,'#fffdb989','#fff',2.5)
  }
  if(target&&!drag?.moved){
   c.save();c.globalAlpha=.73
   for(const i of target.ids)tile(X+i%8*D,Y+Math.floor(i/8)*D,D,target.ok?fabrics[theme][tray[selected].color]:'#ff3d56')
   c.restore()
  }
  if(age<.42)for(const {i,color} of flash){
   const size=40*(1-age/.42)
   const x=X+(i%8+.5)*D,y=Y+(Math.floor(i/8)+.5)*D
   c.save();c.translate(x,y);c.rotate(age*4);c.globalAlpha=size/40
   tile(-size/2,-size/2,size,color);c.restore()
  }
  c.save();c.translate(0,gap())
  for(let i=0;i<3;i++){
   const piece=tray[i],active=i===selected
   const x=60+120*i+(active&&g.t-invalid<.25?3*Math.sin((g.t-invalid)*60):0)
   round(x-54,395,108,79,18,piece?'#ffffffcf':'#ffffff36',active?ink:'#ffffffa6',active?3:1.5)
   if(!piece){circle(x,435,4,'#ffffffac');continue}
   const d=Math.min(24,95/piece.w,68/piece.h)
   c.save()
   if(active&&drag?.moved)c.globalAlpha=.18
   for(const [u,v] of piece.cells)tile(x+(u-piece.w/2)*d,435+(v-piece.h/2)*d,d,colors[piece.color-3])
   c.restore()
  }
  c.restore()
  if(drag?.moved){
   const p=tray[selected]
   const cx=target?X+(target.x+p.w/2)*D:drag.cx
   const cy=target?Y+(target.y+p.h/2)*D:drag.cy
   c.save()
   c.globalAlpha=target?.ok ? .97 : .66
   for(const [u,v] of p.cells){
    const x=cx+(u-p.w/2)*D,y=cy+(v-p.h/2)*D
    round(x+1,y+5,38,38,10,'#36183255')
    tile(x,y,D,target&&!target.ok?'#ee5674':colors[p.color-3])
    round(x+1,y+1,38,38,9,null,'#fff9ea',1.8)
   }
   c.restore()
  }
 }
 let themeRound=0
 return {draw,down,move,up,cancel,blur:cancel,update(){
  if(ending&&g.t>=ending)g.end(clears+' çizgi temizledin!')
 }}
}
