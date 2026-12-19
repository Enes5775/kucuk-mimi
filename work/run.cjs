const {chromium}=require('playwright-core'),fs=require('fs'),build=require('esbuild').buildSync;
process.chdir(__dirname);
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--disable-background-networking']});
try{
const page=await browser.newPage({viewport:{width:1170,height:720}});
page.on('console',m=>console.log(m.text().slice(0,320)));page.on('pageerror',console.error);
if(process.argv[2]=='scene'){
const code=build({absWorkingDir:__dirname,entryPoints:['preview.js'],bundle:true,write:false}).outputFiles[0].text;
await page.setContent('<style>body{margin:0}</style>');
await page.addScriptTag({content:code});
for(const [act,d] of [['idle',.4],['heart',2.65],['flower',3.1],['eat',1.3]]){
await page.evaluate(([a,d])=>draw(a,d),[act,d]);await page.screenshot({path:act+'.png'})}
}else if(process.argv[2]=='bake'){
const code=build({absWorkingDir:__dirname,entryPoints:['bake.js'],bundle:true,write:false}).outputFiles[0].text;
await page.addScriptTag({content:code});const sz=await page.evaluate(()=>packed.length);
console.log('bytes',sz);
fs.writeFileSync('scene.json','');for(let i=0;i<sz;i+=1500000)fs.appendFileSync('scene.json',await page.evaluate(i=>packed.substring(i,i+1500000),i));
}else{
await page.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Mimi.html')).href);
await page.waitForTimeout(1100);
for(let key of process.argv.slice(2)){
if(key.includes('x')&&/^\d+x/.test(key)){const [width,height]=key.split('x').map(Number);await page.setViewportSize({width,height})}
else if(key.startsWith('+'))await page.waitForTimeout(+key.slice(1));
else if(key.startsWith('@'))await page.locator(key.slice(1)).first().click({timeout:5000});
else if(key=='esc')await page.keyboard.press('Escape');
else {await page.waitForTimeout(620);await page.screenshot({path:key+'.png'})}
}
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
