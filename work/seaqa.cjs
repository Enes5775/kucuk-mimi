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






await page.evaluate(()=>{step();click('[data-menu=games]');click('[data-id="11"]');click('.arcprimary');step(4)})
assert.equal(await page.locator('.arcbar span').innerText(),'0 meyve')
await page.evaluate(()=>{click('.toList');click('[data-id="13"]');click('.arcprimary');step(1)})
await snap('seastart')
const art=fs.readFileSync('art.js','utf8').replace('export function art','function art')
const fish=fs.readFileSync('fish.js','utf8').replace('export function fish','function fish').replace('return {draw,update','return {animal,draw,update')
const b64=await page.evaluate(({art,fish})=>{
const canvas=document.createElement('canvas');canvas.width=560;canvas.height=360
const c=canvas.getContext('2d');c.fillStyle='#41bad4';c.fillRect(0,0,560,360)
const g={c,...Function(art+';return art')()(c),hint(){}}
const sim=Function(fish+';return fish')()(g)
for(let k=0;k<13;k++){c.save();c.translate(56+k%5*112,60+Math.floor(k/5)*120);c.scale(1.38,1.38);sim.animal(k,.21,true);c.restore()}
return canvas.toDataURL().split(',')[1]
},{art,fish})
fs.writeFileSync('species.png',Buffer.from(b64,'base64'))
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
