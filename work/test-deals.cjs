const assert=require('node:assert/strict'),fs=require('fs')
process.chdir(__dirname)
const {plan,lines}=Function(fs.readFileSync('blocks.js','utf8').replace('export function blocks','function blocks')+';return {plan,lines}')()
let seed=4123
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let crowded=0,instant=0,multi=0
const begin=performance.now()
for(let t=0;t<500;t++){
 const board=Array.from({length:64},()=>Math.random()<(t%2?.66:.31)?1:0)
 for(const line of lines)if(line.every(i=>board[i]))board[line[0]]=0
 const bag=plan(board,t*3)
 assert.equal(bag.length,3)
 const moves=bag.flatMap(p=>p.spots.filter(o=>o.ids.every(i=>!board[i])))
 assert(moves.length>0)
 if(board.filter(Boolean).length>=34){
  crowded++
  const clears=Math.max(...moves.map(o=>lines.filter(l=>l.every(i=>board[i]||o.ids.includes(i))).length))
  if(clears)instant++
  if(clears>=2)multi++
 }
}
assert(crowded>200&&instant>crowded*.85&&multi>crowded*.3)
console.log({crowded,instant,multi,msPerTray:(performance.now()-begin)/500})
