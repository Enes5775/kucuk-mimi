const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),http=require('node:http')
process.chdir(__dirname)
const types={html:'text/html; charset=utf-8',js:'application/javascript',webmanifest:'application/manifest+json',png:'image/png'}
const files=new Set(['index.html','sw.js',...fs.readdirSync('../outputs/pwa').map(f=>'pwa/'+f)])
const root='/kucuk-mimi/'
const server=http.createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 const name=path.slice(root.length)||'index.html'
 if(!path.startsWith(root)||!files.has(name))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[name.split('.').at(-1)],'Cache-Control':'no-store'})
 res.end(fs.readFileSync('../outputs/'+name))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+root
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','--disable-gpu','--disable-background-networking','--mute-audio']})
 try{
 const options={viewport:{width:375,height:812},hasTouch:true,isMobile:true}
 const loading=await browser.newPage({...options,javaScriptEnabled:false})
 await loading.goto(url)
 await loading.screenshot({path:'welcome-preview.png'})
 await loading.close()
 const errors=[]
 const context=await browser.newContext(options)
 context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)))
 const page=await context.newPage()
 page.setDefaultTimeout(10000)
 await page.goto(url+'?v=install')
 await page.waitForSelector('#loading',{state:'hidden'})
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
 const assets=await page.evaluate(async()=>{
  const link=document.querySelector('link[rel=manifest]')
  const data=await (await fetch(link.href)).json()
  const cached=await caches.open((await caches.keys())[0])
  return {start:new URL(data.start_url,link.href).href,scope:new URL(data.scope,link.href).href,count:(await cached.keys()).length,
   standalone:data.display,icon:document.querySelector('link[rel=apple-touch-icon]').href}
 })
 assert.equal(assets.start,url);assert.equal(assets.scope,url);assert.equal(assets.standalone,'standalone')
 assert.equal(assets.count,files.size-1)
 const client=await context.newCDPSession(page)
 await client.send('Page.enable')
 const manifest=await client.send('Page.getAppManifest')
 assert(!manifest.errors.some(e=>e.critical),JSON.stringify(manifest.errors))
 console.log('Manifest, start URL, offline cache OK',assets.count)
 await page.tap('[data-menu=settings]')
 await page.waitForFunction(()=>document.querySelector('#offlineStatus')?.textContent==='Çevrimdışı oynamaya hazır')
 await page.fill('input[name=name]','Mini')
 await page.tap('.mmSave')
 await page.waitForSelector('.mmBox',{state:'hidden'})
 await page.close()
 server.close();server.closeAllConnections()
 await context.setOffline(true)
 const test=await context.newPage()
 test.setDefaultTimeout(9000)
 for(const link of [url,url+'?v=offline',url+'index.html']){
  const response=await test.goto(link)
  assert(response.fromServiceWorker())
  await test.waitForSelector('#loading',{state:'hidden'})
  assert.equal(await test.locator('#name').textContent(),'Mini')
 }
 await test.tap('[data-menu=settings]')
 await test.waitForTimeout(350)
 console.log('Offline status:',await test.locator('#offlineStatus').textContent())
 assert.equal(await test.locator('#offlineStatus').textContent(),'Çevrimdışı oynamaya hazır')
 await test.tap('.mmClose')
 await test.tap('[data-menu=games]')
 assert.equal(await test.locator('.ac-card').count(),41)
 await test.tap('[data-id="4"]')
 await test.tap('.arcprimary')
 await test.waitForSelector('.lives')
 await test.tap('#pauseGame');await test.tap('#goRoom')
 assert(await test.evaluate(async url=>(await fetch(url)).ok,assets.icon))
 assert.deepEqual(errors,[])
 console.log('Server stopped, offline restart and save OK, 41 games listed, Nilüfer opened and returned')
 }finally{await browser.close();server.close();server.closeAllConnections()}
})().catch(e=>{console.error(e);process.exitCode=1})
