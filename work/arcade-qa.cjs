// Run against the packed HTML with a deterministic browser animation clock.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert')
process.chdir(__dirname)
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--disable-background-networking','--mute-audio']})
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true})
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
await page.addInitScript(()=>{
const pending=new Map();let index=0,at=0
window.requestAnimationFrame=fn=>{pending.set(++index,fn);return index}
window.cancelAnimationFrame=id=>pending.delete(id)
window.step=(n=1)=>{for(let i=0;i<n;i++){
 at=Math.max(at,performance.now())+180
 const batch=[...pending.values()];pending.clear()
 for(const fn of batch)fn(at)
}}
})
await page.goto(pathToFileURL(path.resolve('../outputs/Mimi.html')).href)
if(process.argv.includes('--expert'))await page.evaluate(()=>{for(let i=1;i<=41;i++)localStorage.setItem('kucuk-mimi.tier.'+i+([21,22,39].includes(i)?'.v2':''),i===21?100:i===22?'50':i===39?'6':'5')})
await page.evaluate(()=>{
step()
window.query=s=>document.querySelector(s)
window.click=s=>{let el=query(s);if(!el)throw Error('Missing '+s);el.click()}
window.starts=[]
window.addEventListener('mimi:start',event=>window.starts.push(event.detail))
click('[data-menu=games]')
if(document.querySelectorAll('.ac-card').length!==41)throw Error('count')
window.atlas=document.createElement('canvas');atlas.width=1080;atlas.height=1680
window.idx=0;window.snap=()=>{
 const c=atlas.getContext('2d');c.drawImage(query('.arena canvas'),idx%6*180,Math.floor(idx/6)*240,180,240);idx++
}
})
const legacy=[16,33,37,38,39]
for(let id=1;id<=41;id++){
const result=await page.evaluate(id=>{
const check=(cond,why)=>{if(!cond)throw Error('Game '+id+': '+why)}
window.starts.length=0
click('[data-id="'+id+'"]')
check(!window.starts.length,'preview counted as play')
if(query('.miniPet')){
 click('.mp-start');check(window.starts.join(',')===String(id),'legacy start count');step(2);check(query('.mp-area'),'legacy play');click('.mp-close');return 'legacy'
}
check(query('.arcbox p')?.textContent.length>18,'instructions')
click('.arcprimary')
check(window.starts.join(',')===String(id),'start count')
step(6)
const el=query('.arena canvas'),r=el.getBoundingClientRect();el.setPointerCapture=()=>{}
check(r.width>220&&r.height>290&&r.bottom<=innerHeight+1,'size '+r.width+'x'+r.height)
const input=(x,y,dx=x,dy=y)=>{
 const send=(type,X,Y)=>el.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:1,clientX:r.left+X*r.width/360,clientY:r.top+(Y*2+el.getContext("2d").getTransform().f)*r.height/el.height,buttons:type==='up'?0:1,pointerType:'mouse',bubbles:true}))
 send('down',x,y);send('move',dx,dy);send('up',dx,dy)
}
if(id===32){input(58,420);input(55,420);input(160,138);input(177,365);input(215,143)}
else if(id===34){input(39,430);input(60,270);step(1);input(135,270);input(30,431);input(245,425)}
else if(id===35){input(180,66);input(110,360);input(123,93);input(200,365);input(237,97)}
else if(id===36){input(40,397);step(2);input(250,453)}
else if(id===31)input(180,354,180,462)
else if(id===9){window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));step(12)}else if(id===8||id===13)step(10);else input(145,185,199,255)
step(1)
snap()
if(id>=32&&id<=36){
 click('.finish');step(1)
 if(id!==34)check(query('.arcbox img')?.src.startsWith('data:image/png'),'export')
}else{
 if(id===41||id===40||id<=13||[19,21,22,23,24].includes(id)){
check(!query('.arcbar .lv')||id===22||id===21||id===24,'unexpected level')
if([4,23,24].includes(id)){if(id===23||id===24)step(270);check(query('.arena')||id!==23,'tower ended early')}
if(query('.arena')){click('.toList');return 'survival'}
}else for(let i=0;i<800&&query('.arena');i++)step()
}
check(query('h3'),'did not reach result')
const result=query('.arcbox').innerText.replace(/\s+/g,' ')
click('.arcprimary');step()
check(query('.arena'),'replay failed')
click('.toList')
check(query('#lobby'),'catalog')
return result
},id)
console.log(id,result)
}
const atlas=await page.evaluate(()=>{
click('[data-id="1"]');click('.arcprimary');click('.toHome')
if(!query('#game').hidden||query('#lobby')||document.body.classList.contains('overlay'))throw Error('home')
return window.atlas.toDataURL().split(',')[1]
})
fs.writeFileSync(process.argv.includes('--expert')?'expert.png':'atlas.png',Buffer.from(atlas,'base64'))
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
