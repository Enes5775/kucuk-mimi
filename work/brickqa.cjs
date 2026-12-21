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

await page.evaluate(()=>{step();click('[data-menu=games]')})
await page.evaluate(()=>{click('[data-id="24"]');step()})
const shot=path=>page.screenshot({path:path+'.png'})
await shot('brintro')
await page.evaluate(()=>{click('.arcprimary');step(3)})
await shot('brstart')
const touch=await page.context().newCDPSession(page)
async function finger(type,x,y){
 await touch.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x,y}]})
 await page.evaluate(()=>step())
}
await finger('Start',102,340)
await finger('Move',156,390)
await finger('End')
await page.evaluate(()=>step(10))
await shot('brlive')
for(let i=0;i<4&&await page.locator('.arena').count();i++){
 await page.evaluate(()=>step(160))
 if(await page.locator('.arena').count()){
  await finger('Start',35,515);await finger('End')
 }
}
console.log(await page.locator('#arcade').innerText())
await page.setViewportSize({width:320,height:568})
await page.evaluate(()=>{click('.sweetbox .mgroup:last-child button');for(let i=0;i<9;i++)click('.sweetbox .mgroup button:last-child');step()})
await shot('brmap')
await page.evaluate(()=>{click('.sugarMap button:last-child');step()})
assert((await page.locator('.lv').innerText()).includes('100 / 100'))
await page.evaluate(()=>{click('.arcprimary');step()})
await shot('brhard')
await page.keyboard.press('Space')
await page.evaluate(()=>step(15))
assert.deepEqual(errors,[])
console.log('brick UI OK')
}finally{await browser.close()}
})()
