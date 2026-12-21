const fs=require('fs'),assert=require('assert')
const source=fs.readFileSync(__dirname+'/bricks.js','utf8').replaceAll('export function','function').replace('return {draw,update','return {read:()=>({balls,tiles,floor,level,fire,shield,wide}),draw,update')
const {stage,bricks}=new Function(source+';return {stage,bricks}')()
const seen=new Set(),times=[]
for(let level=1;level<=101;level++){
 let won=null
 const g={t:0,level:level===101?1:level,campaign:level<=100,extraY:level%2?110:0,hudY:level%2?-98:0,
  hint(){},burst(){},add(){},tone(){},end(msg,ok=true){won=ok}}
 const game=bricks(g)
 if(g.campaign)seen.add(JSON.stringify(stage(level).tiles.map(t=>[t.x,t.y])))
 for(let i=0;i<60*300&&won===null;i++){
  const {balls,tiles,floor,level:wave}=game.read()
  if(!g.campaign&&wave===2){won=true;break}
  if(!balls.length){
   const b=tiles.find(b=>b.key==='triple')||tiles[0]
   game.down(b.x+14,b.y+9);game.up(b.x+14,b.y+9)
  }else{
   const lowest=balls.reduce((a,b)=>a.y>b.y?a:b)
   const target=tiles.reduce((a,b)=>a.y>b.y?a:b)
   game.move(lowest.x+Math.max(-22,Math.min(22,(lowest.x-target.x-14)*.12)),floor)
  }
  g.t+=1/60;game.update(1/60)
 }
 if(!won)console.log('failed',level,g.t,game.read().tiles.length)
 assert(won)
 times.push(Math.round(g.t))
}
assert.equal(seen.size,100)
console.log('100 levels + endless wave OK. Seconds min/mean/max',Math.min(...times),times.reduce((a,b)=>a+b)/101,Math.max(...times))
