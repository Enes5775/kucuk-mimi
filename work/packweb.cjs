const fs=require('fs'),crypto=require('crypto')
module.exports=function pack(html){
 const out='../outputs/'
 const apple=[
  ['portrait','mini-portrait'],['landscape','mini-landscape']
 ].map(([mode,image])=>'<link rel="apple-touch-startup-image" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: '+mode+')" href="./pwa/'+image+'.png">').join('')
 const head='<link rel="manifest" href="./pwa/manifest.webmanifest">'+
  '<link rel="apple-touch-icon" sizes="180x180" href="./pwa/mimi-180.png">'+
  '<link rel="icon" type="image/png" sizes="192x192" href="./pwa/mimi-192.png">'+apple
 const cover=fs.readFileSync('pwa/mini-portrait.png','base64')
 html=html.replace('content=Mimi>', 'content="Küçük Mimi"><meta name="theme-color" content="#ffedf0"><meta name="apple-mobile-web-app-status-bar-style" content="default">')
  .replace('<div id="loading"></div>','<div id="loading" role="status"><img alt="Küçük Mimi yükleniyor" src="data:image/png;base64,'+cover+'"></div>')
 fs.mkdirSync(out+'pwa',{recursive:true})
 fs.writeFileSync(out+'Mimi.html',html)
 if(fs.existsSync('presence.json')){
  const {url,key}=JSON.parse(fs.readFileSync('presence.json','utf8'))
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))throw Error('Expected public Supabase URL and publishable key')
  const presence=fs.readFileSync('presence.js','utf8').replace('export function','function')
  html=html.replace('</body>',()=>'<script type="module">'+presence+'\nif(location.origin==="https://enes5775.github.io")startPresence('+JSON.stringify(url)+','+JSON.stringify(key)+')</script></body>')
 }
 fs.writeFileSync(out+'index.html',html.replace('<title>',head+'<title>'))
 const files=['index.html']
 for(const name of fs.readdirSync('pwa').sort()){
  if(!/^[a-z0-9-]+\.(png|webmanifest)$/.test(name))continue
  const file='pwa/'+name
  fs.copyFileSync(file,out+file)
  files.push(file)
 }
 const worker=fs.readFileSync('worker.js','utf8')
 const hash=crypto.createHash('sha256').update(worker)
 for(const file of files)hash.update(file).update(fs.readFileSync(out+file))
 const revision=hash.digest('hex').slice(0,16)
 fs.writeFileSync(out+'sw.js',worker.replace('__REVISION__',revision).replace('__ASSETS__',JSON.stringify(files)))
 console.log('Küçük Mimi',revision,files.length,'offline assets')
}
