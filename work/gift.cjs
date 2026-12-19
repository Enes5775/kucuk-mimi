const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert')
process.chdir(__dirname)
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--disable-background-networking','--mute-audio']})
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
page.setDefaultTimeout(15000)
const view=async n=>{await page.waitForTimeout(650);await page.screenshot({path:n+'.png'})}
const go=async k=>page.goto(pathToFileURL(path.resolve(k)).href)
const tap=s=>page.locator(s).first().tap()
await go('../outputs/Mimi.html');await view('phone')
for(let [x,y] of [[180,353],[180,463],[342,425],[180,342]]){
 await page.touchscreen.tap(x,y);console.log(x,y,await page.getAttribute('canvas','data-pose'));await page.waitForTimeout(300)
}
await tap('[data-menu=settings]')
await page.fill('[name=name]','Çiçek');await view('settings')
const file=page.waitForEvent('download');await tap('.mmExport');await (await file).saveAs('custom.html')
console.log('download',fs.statSync('custom.html').size)
await page.evaluate(()=>localStorage.clear());await go('custom.html');assert.equal(await page.textContent('#name'),'Çiçek');await tap('[data-menu=games]');await view('list');await tap('[data-pick=berry]');await tap('.mp-start');await view('berry')
await tap('.mp-close');await tap('.toHome')
await page.setViewportSize({width:844,height:390});await view('land');await tap('[data-menu=wardrobe]');await view('landward')
console.log('errors',errors);assert.equal(errors.length,0)
} finally {await browser.close()}
})()
