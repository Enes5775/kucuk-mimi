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
await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="16"]');click('.mp-start')})
for(let level=1;level<=5;level++){
 if(level===2){
  await page.reload()
  await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="16"]');click('.mp-start')})
 }
 const boxes=await page.evaluate(()=>{
 step();return [...document.querySelectorAll('[data-face]')].map(n=>{let b=n.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})
 })
 console.log(level,boxes.length,boxes[0],boxes.at(-1))
 assert.equal(boxes.length,[6,10,12,16,20][level-1]);assert(boxes.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=390&&y+h<=844&&w>=40&&h>=40))
 await page.evaluate(()=>{
 const cards=[...document.querySelectorAll('[data-face]')]
 const pairs=[...new Set(cards.map(x=>x.dataset.face))]
 for(let face of pairs.slice(0,-1)){for(const el of cards.filter(el=>el.dataset.face===face))el.click();step(3)}
 })
 if(level===2||level===5)await snap('cards'+level)
 if(level===5){
 await page.setViewportSize({width:740,height:360});await snap('land5')
 await page.setViewportSize({width:390,height:844})
 }
 await page.evaluate(()=>{for(const el of document.querySelectorAll('[data-face]:not(.paired)'))el.click();step(7)})
 assert.equal(await page.evaluate(()=>localStorage['mimi.tier.16']),String(Math.min(5,level+1)))
 if(level===1)await snap('stepUp')
 await page.evaluate(()=>click('.mp-start'))
}
await page.evaluate(()=>{click('.mp-close');click('[data-id="2"]');click('.arcprimary');step(260)})
console.log('next cloud level',await page.evaluate(()=>localStorage['mimi.tier.2']))
assert.equal(await page.evaluate(()=>localStorage['mimi.tier.2']),'2')
await page.evaluate(()=>{click('.arcprimary');step(14)})
await snap('cloud2')
await page.evaluate(()=>{click('.toList');click('[data-id="15"]');click('.arcprimary');step(360)})
assert.equal(await page.evaluate(()=>localStorage.getItem('mimi.tier.15')),null)
await page.evaluate(()=>{click('.return');click('[data-id="1"]');click('.arcprimary');click('.toHome')})
assert.equal(await page.evaluate(()=>localStorage.getItem('mimi.tier.1')),null)
console.log('PASS five memory levels, saved state, arcade replay, puzzle timeout, early exits')
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
