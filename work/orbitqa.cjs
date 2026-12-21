const fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const src=fs.readFileSync('orbit.js','utf8').replace('export function orbit','function orbit').replace('return {draw,update,down:send','return {state:()=>({a,goal,drift,arrival,discs,spin,delivered,lives,travel,cool,speed,blocked,danger:obstructed(crossing),distance:chord(outer,a-goal-drift*arrival)}),draw,update,down:send')
const orbit=Function(src+';return orbit')()
let seed=443
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(let hz of [30,60,120]){
 let ended=false,points=0
 const g={tone(){},burst(){},end(){ended=true},add(n){points+=n}}
 const sim=orbit(g)
 function shootWhen(pred){
  for(let f=0;f<12*hz;f++){
   const state=sim.state()
   if(!state.cool&&!state.travel&&pred(state)){
    sim.down();sim.up()
    for(let j=0;j<hz*.17;j++)sim.update(1/hz)
    return sim.state()
   }
   sim.update(1/hz)
  }
  throw Error('No opening: '+JSON.stringify(sim.state()))
 }
 for(let i=1;i<=30;i++){
  const state=shootWhen(s=>s.distance<26&&!s.danger)
  assert.equal(state.delivered,i);assert.equal(state.lives,3)
  if(i===2)assert.equal(state.discs,1)
  if(i===14)assert.equal(state.discs,4)
 }
 assert.equal(sim.state().speed,5.15)
 for(let i=2;i>=0;i--){
  const state=shootWhen(s=>s.danger)
  assert.equal(state.lives,i)
 }
 assert(ended)
 console.log(hz,'Hz, 30 deliveries and 3 blocked shots OK')
}
