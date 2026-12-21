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
for(const [width,height] of [[320,568],[375,812],[812,375],[1366,768]]){
 await page.setViewportSize({width,height})
 for(let id=1;id<=41;id++){
   const issues=await page.evaluate(id=>{
     click('[data-id="'+id+'"]');click(get('.miniPet')?'.mp-start':'.arcprimary');step(3)
     const errors=[]
     const canvas=get('.arena canvas')
     if(canvas){
       const r=canvas.getBoundingClientRect()
       if(Math.abs(r.width-innerWidth)>1||Math.abs(r.height-innerHeight)>1||Math.abs(r.width*canvas.height/(r.height*canvas.width)-1)>.002)errors.push('viewport')
       if(get('.hint').offsetHeight)errors.push('hint still present')
     }
     const items=Array.from(document.querySelectorAll('#pauseGame,.arcbar>*,.mp-row>*')).map(e=>e.getBoundingClientRect()).filter(r=>r.width)
     for(const [i,r] of items.entries()){
       if(r.left<-.5||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight)errors.push('outside')
       if(items.slice(i+1).some(s=>s.left<r.right&&s.right>r.left&&s.top<r.bottom&&s.bottom>r.top))errors.push('overlap')
     }
     if([1,2,3,4,5,6,7,8,10,11,12,13,23,24,37,38,39].includes(id)&&document.querySelectorAll('.lives svg').length!==3)errors.push('hearts')
     return errors
   },id)
   if(issues.length)throw Error([id,width,height,...issues].join(' '))
   await page.evaluate(()=>{click('#pauseGame');click('#listGames')})
 }
 console.log(width,height,'41 games OK')
}
await page.setViewportSize({width:375,height:812})
await page.evaluate(()=>{click('[data-id="4"]');click('.arcprimary');step(2)})
for(const [width,height] of [[812,375],[375,812]]){
 await page.setViewportSize({width,height})
 await page.waitForFunction(()=>{const el=get('.arena canvas');return el&&Math.abs(el.width*innerHeight/(el.height*innerWidth)-1)<.002},null,{polling:40,timeout:3000})
 await page.evaluate(()=>step(2))
 assert.equal(await page.locator('.lives svg').count(),3)
}
console.log('Orientation changes OK')
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
