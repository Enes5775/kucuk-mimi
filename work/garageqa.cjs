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
await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="9"]');click('.arcprimary')})




const key='kucuk-mimi.road.garage.1'
const step=n=>page.evaluate(n=>window.step(n),n)
const data=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
const touch=async pts=>{
const b=await page.locator('.arena canvas').boundingBox()
const offset=await page.locator(".arena canvas").evaluate(el=>el.getContext("2d").getTransform().f/2)
return pts.map(([x,y],id)=>({x:b.x+x*b.width/360,y:b.y+(y+offset)*b.width/360,id}))
}
const tap=async(x,y)=>{const [p]=await touch([[x,y]]);await page.touchscreen.tap(p.x,p.y);await step(1)}
await step(2);await snap('road0')
await tap(180,438)
await page.keyboard.down('ArrowRight')
await step(15);await snap('road14')
await step(30);await page.keyboard.up('ArrowRight')
let money=(await data()).wallet
assert(money>=10)
await page.evaluate(()=>click('.arcprimary'));await step(2);await tap(280,179)
assert.equal((await data()).wallet,money-10)
await page.reload()
await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="9"]');click('.arcprimary');step()})
assert.deepEqual((await data()).levels,[1,0,0,0,0,0])
await tap(180,438)
const cdp=await page.context().newCDPSession(page)
const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const pts=await touch([[298,431],[305,351]])
await send('touchStart',pts.slice(0,1));await step(4)
await send('touchStart',pts);await step(1);await snap('road6')
await send('touchEnd',[]);await step(2)
console.log('earned, bought, reloaded, two touch points',await data())
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
