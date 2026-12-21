process.chdir(__dirname)
const fs=require('fs'),assert=require('assert')
let src=fs.readFileSync('sports.js','utf8').replace("function slice(g){","function slice(g){").replace("status:()=>frost","read:()=>fruit,status:()=>frost")
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {sports}=Function('const module={};'+code+';return module.exports')()
let end=0,bombs=0
const g={above:0,below:0,extraY:0,hudY:0,side:0,t:0,hint(){},add(){},tone(){},burst(){},end(){end++}}
const game=sports(11,g)
for(let i=0;i<9000&&!end;i++){
 g.t+=.02;game.update(.02)
 for(const f of game.read()){
 if(f.cut||f.y>310)continue
 if(!f.bomb&&game.read().some(o=>o.bomb&&!o.cut&&Math.hypot(o.x-f.x,o.y-f.y)<40))continue
 if(f.bomb){if(!f.seen)bombs++;f.seen=true;if(g.t<120)continue}
 game.down(f.x-4,f.y);game.up(f.x+4,f.y)
 }
}
console.log(g.t,game.status(),bombs,end)
assert(g.t>120&&end===1&&bombs>10)
