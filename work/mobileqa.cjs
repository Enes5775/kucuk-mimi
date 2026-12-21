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


await page.setViewportSize({width:375,height:812})
await page.evaluate(()=>{click('[data-id="21"]');click('.arcprimary');step(5)})
const rect=await page.locator('.arena').boundingBox()
console.log('portrait',rect)
assert(Math.abs(rect.height-812)<1&&Math.abs(rect.y)<1)
const ratio=await page.locator('.arena canvas').evaluate(el=>{
 const box=el.getBoundingClientRect(),offset=el.getContext('2d').getTransform().f
 return offset>0&&el.height-offset>960&&Math.abs(box.width/box.height-el.width/el.height)<.001
})
assert(ratio)
const denied=await page.evaluate(()=>{
 const board=get('.arena canvas')
 return ['selectstart','contextmenu','dragstart'].every(t=>!board.dispatchEvent(new Event(t,{cancelable:true,bubbles:true})))&&getComputedStyle(board).webkitUserSelect==='none'
})
assert(denied)
const client=await page.context().newCDPSession(page)
await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:182,y:315}]})
await page.waitForTimeout(900)
await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
assert.equal(await page.evaluate(()=>getSelection().toString()),'')
await page.tap('#pauseGame')
await page.tap('#goRoom')
await page.tap('[data-menu=settings]')
const editable=await page.evaluate(()=>{
 const input=get('input[name=name]');input.focus();input.select()
 return input.selectionEnd>0&&getComputedStyle(input).webkitUserSelect==='text'&&input.dispatchEvent(new Event('contextmenu',{bubbles:true,cancelable:true}))
})
assert(editable)
assert.deepEqual(errors,[])
console.log('Long press, context guard and editable settings OK')
}finally{await browser.close()}})()
