process.chdir(__dirname)
const fs=require('fs')
const src=fs.readFileSync('recipe.js','utf8').replace('export function','function')+'\n'+fs.readFileSync('logic.js','utf8').replace(/^import.*\n/,'').replaceAll('export ','').replace('    prepare()\n    return {','    prepare()\n    return {bot(){let best=-1,move;for(let i of b.all)for(let j of b.around(i))if(i<j){flip(i,j);let m=lines();if(m.length){const {open,damage}=impact(new Set(m),m);let score=damage.reduce((v,k)=>v+(kind[k]==="bal"?13:5),0)+(open&&locked?25:0)+m.length+3*m.filter(q=>a[q]===targetType&&hits<bonusGoal).length+rng()*noise;if(score>best){best=score;move=[i,j]}}flip(i,j)}if(move)change(...move)},')
const bad=[]
for(let level=1;level<=100;level++){
 let success=false,seed=77+level
 for(let trial=0;trial<22&&!success;trial++){
 const logic=Function('rng','noise',src+';return logic')(()=>((seed=seed*16807%2147483647)/2147483647),trial*.8)
 let end=false,g={level,campaign:true,t:0,add(){},hint(){},burst(){},tone(){},end(s,ok=true){end=true;success=ok}}
 const m=logic(21,g)
 for(let j=0;j<26&&!end;j++){m.bot();for(let i=0;i<30&&!end;i++){g.t+=.1;m.update(.1)}}
 }
 if(!success)bad.push(level)
}
console.log('unsolved',bad)
