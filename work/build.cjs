const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8')
const js=require('esbuild').buildSync({absWorkingDir:__dirname,entryPoints:['main.js'],bundle:true,write:false,minify:true,legalComments:'none'}).outputFiles[0].text;
const fonts=['latin-ext','latin'].map(lang=>'@font-face{font-family:Nunito;font-weight:200 1000;font-display:swap;src:url(data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource-variable/nunito/files/nunito-'+lang+'-wght-normal.woff2').toString('base64')+') format("woff2");'+(lang==='latin-ext'?'unicode-range:U+0100-024F,U+1E00-1EFF':'')+'}').join('')
const html='<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name=apple-mobile-web-app-capable content=yes><meta name=mobile-web-app-capable content=yes><meta name=apple-mobile-web-app-title content=Mimi><title>Küçük Mimi</title><style>'+fonts+read('style.css')+read('arcade.css')+'</style><body><canvas id="stage" aria-label="Rakun odası"></canvas><div id="fx"></div><div id="hud"></div><div id="menus"></div><div id="game" hidden></div><div id="loading"></div><!-- '+read('node_modules/three/LICENSE')+'\n'+read('node_modules/@fontsource-variable/nunito/LICENSE')+' --><script>'+js+'</script></body></html>';
require('./packweb.cjs')(html)
