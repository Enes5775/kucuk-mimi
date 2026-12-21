process.chdir(__dirname)
const src=require('fs').readFileSync('fish.js','utf8').replace('export function','function').replace('return {draw,update','return {read:()=>({x,y,pearl,swimmers,size,health,region,boost}),draw,update')
let next=738
Math.random=()=>((next=next*16807%2147483647)/2147483647)
let end=false,g={above:0,below:0,extraY:0,hudY:0,side:0,t:0,hint(){},end(){end=true},burst(){},add(){},tone(){}}
const game=Function(src+';return fish')()(g)
let highest=0
for(let i=0;i<18000&&!end;i++){
 const {x,y,pearl,region,size,swimmers}=game.read()
 if(region>highest){highest=region;console.log('region',highest+1,g.t.toFixed(1))}
 if(highest===6)break
 const dist=f=>Math.hypot(f.x-x,f.y-y)
 const f=pearl||swimmers.filter(f=>f.amount<size&&f.x>0&&f.x<360).sort((a,b)=>dist(a)-dist(b))[0]
 if(f)game.move(f.x,f.y)
 g.t+=1/60;game.update(1/60)
}
console.log('last',game.read().size,end)
