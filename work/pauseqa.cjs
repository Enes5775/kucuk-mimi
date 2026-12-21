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
for(const [width,height,id] of [[375,640,11],[375,812,16],[1440,900,9],[812,375,21]]){
 await page.setViewportSize({width,height})
 await page.evaluate(id=>{click('[data-id="'+id+'"]');click(get('.miniPet')?'.mp-start':'.arcprimary');step(4)},id)
 console.log(id,await page.locator('.arena,.mp-area').boundingBox())
 await page.screenshot({path:'size'+id+'.png'})
 await page.locator('#pauseGame').click({timeout:2500})
 await page.evaluate(()=>{step(200);click('#options');click('#carry');step()})
 assert(await page.locator('.arena,.mp-area').count())
 await page.evaluate(()=>{click('#pauseGame');click('#listGames')})
}
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
