const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
process.chdir(__dirname)
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--mute-audio']})
try{
const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true,offline:true})
page.setDefaultTimeout(5500)
const errors=[]
if(process.argv.includes('--trace')){
 page.on('pageerror',console.error)
 page.on('console',m=>console.log(m.text().slice(0,110)))
 await page.addInitScript(()=>{for(let t of ['pointerdown','click','pointercancel','pointerup','close'])window.addEventListener(t,e=>console.log(t,e.target.id||e.target.className,document.querySelector('dialog')?.open),true)})
}
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL(path.resolve('../outputs/Mimi.html')).href)
const tap=s=>page.tap(s)
async function rotate(){
 for(const [width,height] of [[812,375],[375,812]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(130)
 }
}
await tap('[data-menu=games]')
await tap('[data-id="40"]')
await rotate()
await tap('.arcprimary')
await page.waitForSelector('.arena canvas')
await page.screenshot({path:'blocks-start.png'})
const point=async(x,y)=>page.locator('.arena canvas').evaluate((el,[x,y])=>{
 const m=el.getContext('2d').getTransform(),r=el.getBoundingClientRect()
 return {x:r.left+(m.e+2*x)*r.width/el.width,y:r.top+(m.f+2*y)*r.height/el.height}
},[x,y])
const touch=async(x,y)=>{const p=await point(x,y);await page.touchscreen.tap(p.x,p.y)}
const client=await page.context().newCDPSession(page)
const send=async(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[await point(x,y)]:[]})
await send('touchStart',60,435)
await send('touchMove',100,394)
await rotate()
await send('touchEnd')
assert.equal(await page.locator('.points b').textContent(),'0')
await tap('#pauseGame')
await rotate()
await tap('#carry')
await touch(60,435);await touch(100,356)
assert.equal(await page.locator('.points b').textContent(),'4')
await send('touchStart',180,435);await send('touchMove',260,394);await send('touchEnd')
assert.equal(await page.locator('.points b').textContent(),'278')
await page.screenshot({path:'blocks-clear.png'})
await tap('#pauseGame');await tap('#listGames')
await tap('[data-id="40"]')
assert.match(await page.locator('.arcbox small').innerText(),/278/)
await tap('.arcprimary');await rotate();await touch(60,435);await touch(100,356)
assert.equal(await page.locator('.points b').textContent(),'4')
await tap('#pauseGame');await tap('#goRoom')
assert.deepEqual(errors,[])
console.log('Touch start, interrupted drag, rotate, pause/resume, tap, drag, +250, record and replay OK')
}finally{await browser.close()}
})()
