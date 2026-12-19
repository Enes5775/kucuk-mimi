const {chromium}=require('playwright-core'),assert=require('assert'),fs=require('fs')
process.chdir(__dirname)
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--mute-audio']})
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true})
p.on('pageerror',console.error)
await p.addInitScript(()=>{
window.calls=0
Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{
calls++;let ctx=new AudioContext(),out=ctx.createMediaStreamDestination(),o=ctx.createOscillator()
o.connect(out);o.start();window.track=out.stream.getAudioTracks()[0];return out.stream
}})
})
await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Mimi.html')).href)
const tap=s=>p.locator(s).tap({timeout:12000})
await p.waitForTimeout(700)
assert.equal(await p.locator('[data-menu=gifts]').count(),0)
await p.touchscreen.tap(176,272)
await p.waitForTimeout(500);await p.touchscreen.tap(176,272);await p.waitForTimeout(500);await p.touchscreen.tap(176,272);await p.waitForFunction(()=>['heart','flower','kiss'].includes(document.querySelector('canvas').dataset.pose))
console.log('heart auto')
await tap('[data-menu=settings]');assert.equal(await p.locator('form input:not([type=range]),form textarea').count(),1)
await tap('.mmClose')
await tap('[data-menu=wardrobe]')
for(let [g,k] of [['hat','garland'],['outfit','rose'],['accessory','scarf']]){await tap('[data-group='+g+']');await tap('[data-value='+k+']')}
await p.waitForTimeout(500);await p.screenshot({path:'looks.png'})
await tap('.mmClose')
for(let i=0;i<2;i++){
await tap('[data-action=mic]');await p.waitForTimeout(650)
await tap('[data-action=mic]');await p.waitForTimeout(550)
console.log(await p.evaluate(()=>[calls,track.enabled,track.readyState]))
assert(await p.evaluate(()=>calls===1&&!track.enabled))
}
await tap('#sound');assert(await p.evaluate(()=>track.readyState==='ended'))
await p.screenshot({path:'after.png'})
}finally{await b.close()}
})()
