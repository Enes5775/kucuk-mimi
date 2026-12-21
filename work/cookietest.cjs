const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert')
process.chdir(__dirname)
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--disable-background-networking','--mute-audio']})
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
await page.addInitScript(()=>{
const q=new Map();let ix=0,at=0
window.requestAnimationFrame=fn=>{q.set(++ix,fn);return ix}
window.cancelAnimationFrame=id=>q.delete(id)
window.step=(n=1)=>{for(let i=0;i<n;i++){
 at=Math.max(at,performance.now())+180
 const batch=[...q.values()];q.clear()
 for(const fn of batch)fn(at)
}}
window.get=s=>document.querySelector(s)
window.click=s=>{if(!get(s))throw Error('missing '+s);get(s).click()}
})
await page.goto(pathToFileURL(path.resolve('../outputs/Mimi.html')).href)
const snap=async id=>{await page.waitForTimeout(400);await page.screenshot({path:id+'.png',animations:'disabled'})}




const boards=Function(fs.readFileSync('cookies.js','utf8').split('export function')[0]+';return trays')()
await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="22"]')})
assert.equal(boards.length,50)
for(const [index,board] of boards.entries()){
const result=await page.evaluate(paths=>{
click('.arcprimary');step()
const el=get('.arena canvas'),r=el.getBoundingClientRect(),n=Math.sqrt(paths.flat().length),d=324/n
el.setPointerCapture=()=>{}
function send(type,i){el.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:1,clientX:r.left+(18+(i%n+.5)*d)*r.width/360,clientY:r.top+((80+(Math.floor(i/n)+.5)*d)*2+el.getContext("2d").getTransform().f)*r.height/el.height,buttons:type==='up'?0:1,pointerType:'touch',bubbles:true}))}
for(let path of paths){send('down',path[0]);path.slice(1).forEach(i=>send('move',i));send('up',path.at(-1))}
step(6)
return [get('h3')?.innerText,localStorage.getItem('kucuk-mimi.tier.22.v2')]
},board)
assert.equal(+result[1],Math.min(50,index+2));assert(result[0])
}
console.log('All 50 trays solved via touch in packed HTML')
for(const completed of [false,true]){
 await page.evaluate(done=>{
   localStorage.setItem('kucuk-mimi.tier.22.v2','20')
   if(done)localStorage.setItem('kucuk-mimi.score.22.v2.20','181')
   else localStorage.removeItem('kucuk-mimi.score.22.v2.20')
 },completed)
 await page.reload()
 const result=await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="22"]');return get('.arcbox .lv').textContent})
 assert.equal(result,'Seviye '+(completed?21:20)+' / 50')
}
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
