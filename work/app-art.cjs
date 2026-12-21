// Regenerate the app artwork with the same character renderer used by the games.
const fs=require('node:fs'),{chromium}=require('playwright-core')
process.chdir(__dirname)
fs.mkdirSync('pwa',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']})
 try{
 const page=await browser.newPage({offline:true})
 const source=require('esbuild').buildSync({entryPoints:['art.js'],format:'iife',globalName:'MimiArt',bundle:true,write:false}).outputFiles[0].text
 await page.addScriptTag({content:source})
 const images=await page.evaluate(async font=>{
 const face=new FontFace('Nunito','url(data:font/woff2;base64,'+font+')',{weight:'200 1000'})
 document.fonts.add(await face.load())
 const results={}
 for(const [name,w,h,mask] of [
  ['mimi-180',180,180],['mimi-192',192,192],['mimi-512',512,512],['mimi-mask',512,512,true],
  ['mini-portrait',1125,2436],['mini-landscape',2436,1125]
 ]){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d'),{pet,item,grad,ellipse,path}=MimiArt.art(c)
 const splash=w!==h
 const r=Math.min(w,h)/100
 c.scale(r,r);c.translate(w/(2*r),h/(2*r))
 c.fillStyle=splash?'#ffedf0':grad(-50,50,'#ffdbab','#ff98ab','#e9689d')
 c.fillRect(-w/r,-h/r,w*2/r,h*2/r)
 const sparkle=(x,y,s)=>{
   c.save();c.translate(x,y);c.scale(s,s)
   path('M0 -1 Q.13 -.16 .85 0 Q.13 .16 0 1 Q-.13 .16 -.85 0 Q-.13 -.16 0 -1Z','#fffbe4')
   c.restore()
 }
 if(!splash){
   for(let [x,y,s] of [[-38,-31,4],[36,-33,3],[0,-41,3.5],[-43,-19,1.8],[10,-38,1.2],[43,2,3]])sparkle(x,y,s)
   if(mask)c.scale(.76,.76)
   pet(0,13,94,'happy',-.065)
   item('heart',0,41,36,-.08)
   for(const side of [-1,1]){
    ellipse(side*15,40,6.4,7.4,'#644353',side*.5,'#482f40',1.5)
    ellipse(side*15,40,3.1,3.5,'#ffadb5',side*.5)
   }
 }else{
   c.fillStyle='#ffd4d8';c.beginPath();c.arc(0,-9,23,0,Math.PI*2);c.fill()
   ellipse(0,10,15,2.2,'#df8b9a55')
   pet(0,-9,40,'happy',-.055)
   item('heart',0,1,12,-.08)
   item('star',-23,-21,7,-.3);item('star',24,-5,5,.32)
   c.font='1000 9px Nunito';c.textAlign='center';c.fillStyle='#693952';c.fillText('Küçük Mimi',0,26)
   for(let i=-1;i<=1;i++){c.fillStyle=i?'#f5a3b7':'#dc4e83';c.beginPath();c.arc(i*3.5,33,1,0,Math.PI*2);c.fill()}
 }
 results[name]=canvas.toDataURL().split(',')[1]
 }
 return results
 },fs.readFileSync('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2','base64'))
 for(const [name,b] of Object.entries(images))fs.writeFileSync('pwa/'+name+'.png',Buffer.from(b,'base64'))
 }finally{await browser.close()}
})()
