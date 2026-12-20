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








await page.evaluate(()=>{localStorage.setItem('kucuk-mimi.tier.21.v2','100');step();click('[data-menu=games]');click('[data-id="21"]');step()})
await snap('map100')
await page.evaluate(()=>{click('.arcbox button.arcsecondary');step();click('.arcprimary');step(7)})
assert(!await page.locator('.arcbar .lv').count())
await page.evaluate(()=>{click('.toList');click('[data-id="21"]');click('.arcprimary');step(8)})
assert((await page.locator('.arcbar .lv').innerText()).includes('100 / 100'))
await snap('level100')
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
