const {chromium}=require('playwright-core'),assert=require('assert');process.chdir(__dirname)
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--mute-audio']})
try{
const p=await b.newPage({viewport:{width:420,height:580},offline:true})
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.addInitScript(()=>{
window.players=[];window.buffers=[]
const create=AudioContext.prototype.createMediaElementSource
AudioContext.prototype.createMediaElementSource=function(m){let n=create.call(this,m),a=this.createAnalyser();n.connect(a);players.push({m,a});return n}
const start=AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>0)buffers.push(Math.max(...this.buffer.getChannelData(0)));return start.apply(this,args)}
window.report=()=>[document.querySelector('canvas').dataset.pose,buffers,players.map(({m,a})=>{let v=new Float32Array(2048);a.getFloatTimeDomainData(v);return [m.paused,m.currentTime,Math.max(...v)]})]
})
await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Mimi.html')).href)
const tap=k=>p.locator('[data-action='+k+']').click()
await tap('eat')
await p.waitForFunction(()=>buffers.length>=3&&report()[0]==='idle')
console.log('eat',await p.evaluate(()=>report()))
await tap('dance');await p.waitForFunction(()=>players[1]?.m.currentTime>34);console.log('dance',await p.evaluate(()=>report()))
await p.waitForTimeout(2900);await p.screenshot({path:'spin.png'})
await tap('toy');await p.waitForTimeout(500);console.log('toy',await p.evaluate(()=>report()))
await p.locator('#sound').click();console.log('mute',await p.evaluate(()=>report()))
await p.locator('[data-menu=settings]').click()
await p.waitForTimeout(400);await p.screenshot({path:'mixers.png'})
await p.locator('[name=petVol]').fill('23')
await p.locator('.mmSave').click()
assert.equal(await p.evaluate(()=>JSON.parse(localStorage['mimi.v1']).petVol),23)
assert(!errors.length)
}finally{await b.close()}
})()
