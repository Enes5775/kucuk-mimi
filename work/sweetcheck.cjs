process.chdir(__dirname)
const src=require('fs').readFileSync('logic.js','utf8').replace('export function','function').replace('    prepare()\n    return {','    prepare()\n    return {bot(){let best=-1,move;for(let i of b.all)for(let j of b.around(i))if(i<j){flip(i,j);let m=lines();let score=m.length+3*m.filter(q=>a[q]===targetType&&hits<bonusGoal).length+(rng()*.99);flip(i,j);if(m.length&&score>best){best=score;move=[i,j]}}if(move)change(...move)},')
let seed=5
const logic=Function('rng',src.slice(7)+';return logic')(()=>((seed=seed*16807%2147483647)/2147483647))
let bad=[]
for(let level=1;level<=100;level++){
 let success=false
 for(let trial=0;trial<20&&!success;trial++){
 let end=false,g={level,campaign:true,t:0,add(){},hint(){},burst(){},tone(){},end(s,ok=true){end=true;success=ok}}
 const m=logic(21,g)
 for(let j=0;j<21&&!end;j++){m.bot();for(let i=0;i<300&&!end;i++){g.t+=.02;m.update(.02)}}
 }
 if(!success)bad.push(level)
}
console.log('unsolved',bad)
