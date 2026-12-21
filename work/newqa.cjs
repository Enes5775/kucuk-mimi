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


await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="39"]');click('.mp-start')})
for(let j=1;j<=6;j++){
 for(let i=0;i<2;i++){
 const pattern=await page.evaluate(()=>{
   step()
   return [...document.querySelectorAll('.mp-pattern span')].map(x=>x.innerHTML)
 })
 assert.equal(pattern.length,j+2)
 if(j===6&&!i)await snap('balloons')
 await page.evaluate(p=>{
   step(12)
   const shown=[...document.querySelectorAll('.mp-pattern span')].map(x=>x.innerHTML)
   if(shown[0]||!shown.at(-1))throw Error('left to right')
   step(17)
   if(get('.mp-pattern svg'))throw Error('pattern visible')
   const clean=s=>s.replace(/i[0-9]+-/g,'')
   for(let icon of p)[...document.querySelectorAll('.mp-pool button')].find(b=>clean(b.innerHTML)===clean(icon)).click()
   step(5)
 },pattern)
 }
 if(j<6)await page.evaluate(()=>click('.mp-start'))
}
console.log('sequence',await page.evaluate(()=>localStorage.getItem('kucuk-mimi.tier.39.v2')))
await page.evaluate(()=>{
 click('.mp-close');click('[data-id="32"]');click('.arcprimary')
 const el=get('.arena canvas'),r=el.getBoundingClientRect();el.setPointerCapture=()=>{}
 function tap(x,y){for(let type of ['down','up'])el.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:1,clientX:r.left+x*r.width/360,clientY:r.top+(y*2+el.getContext("2d").getTransform().f)*r.height/el.height,bubbles:true}))}
 tap(54,411);tap(130,420);step()
 for(let i=0;i<75;i++){tap(43+i%5*68,i%10<5?342:388);tap(86+i%9*23,126+Math.floor(i/9)*14);step()}
 if(get('.arcbar b').textContent!=='75')throw Error('cake '+get('.arcbar b').textContent)
 tap(212,440);step();click('.finish');step()
 if(!get('.arcbox img'))throw Error('export')
})
console.log('75 decorations, undo and PNG')
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
