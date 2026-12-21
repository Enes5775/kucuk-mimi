process.chdir(__dirname)
const assert=require('node:assert/strict')
function game(name){
 const src=require('esbuild').buildSync({entryPoints:[name+'.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
 return Function('const module={};'+src+';return module.exports')()[name]
}
let seed=714
Math.random=()=>((seed=seed*48271%2147483647)/2147483647)
const sports=game('sports'),orbit=game('orbit')
let points=0,ended=false
const g={level:1,t:0,hint(){},add(n){points+=n},tone(){},burst(){},end(){ended=true}}
function step(sim,n){for(let i=0;i<n;i++){g.t+=.01;sim.update(.01)}}
const match=sports(29,g)
let goals=0
for(let i=0;i<20;i++){
 let x=i%2?304:56,y=i%3?110:216
 match.down(x,y);step(match,Math.round(Math.PI/(5.3+Math.min(g.t/43,1)*1.5)*100))
 const before=points
 match.up(x,y);step(match,150)
 if(points>before)goals++
}
assert(goals>0&&goals<20,'goals '+goals)
points=g.t=0
const pool=sports(31,g)
pool.down(180,354);pool.move(180,436);pool.up(180,436);step(pool,500)
assert(!ended)
points=g.t=0
const space=orbit(g)
step(space,34);space.down();step(space,30);assert.equal(points,4)
console.log('Football goals out of 20',goals,'pool shot simulated; orbit direct hit +4')
