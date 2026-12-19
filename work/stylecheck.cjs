const {chromium}=require('playwright-core'),assert=require('assert');process.chdir(__dirname)
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--mute-audio']})
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true})
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.addInitScript(()=>{const callbacks=[];window.requestAnimationFrame=f=>callbacks.push(f);let t=0;performance.now=()=>t;window.step=(n=1)=>{for(let i=0;i<n;i++){t+=110;callbacks.splice(0).forEach(f=>f(t))}}})
await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Mimi.html')).href)
await p.evaluate(()=>{step(2);document.querySelector('[data-menu=wardrobe]').click();step(4)})
for(let [i,list] of [['one',['crown','sail','pearls','glasses','aqua']],['two',['snow','apron','ruby','none','boots']],['three',['beret','dots','scarf','cherry','lily']],['four',['garland','golden','pearls','none','ballet']]]){
await p.evaluate(list=>{let parts=['hat','outfit','accessory','frames','shoes'];list.forEach((v,i)=>{document.querySelector('[data-group='+parts[i]+']').click();document.querySelector('[data-part='+parts[i]+'][data-value='+v+']').click()});step(1)},list)
await p.waitForTimeout(250);await p.screenshot({path:i+'.png',animations:'disabled'})
}
await p.evaluate(()=>{document.querySelector('.mmClose').click();step(5)})
for(let i=0;i<3;i++){
await p.touchscreen.tap(179,284);await p.evaluate(()=>step(18))
const pose=await p.getAttribute('#stage','data-pose');console.log(i,pose)
if(i===0)assert(!['heart','flower','kiss'].includes(pose))
if(['heart','flower','kiss'].includes(pose)){await p.evaluate(()=>step(6));await p.screenshot({path:'reaction.png'});break}
if(i===2)throw Error('No gift')
}
assert(!errors.length)
}finally{await b.close()}
})()
