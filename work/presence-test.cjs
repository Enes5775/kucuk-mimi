const vm=require('node:vm'),assert=require('node:assert/strict')
const source=require('fs').readFileSync(__dirname+'/presence.js','utf8').replace('export function','function')
let now=100000,storage=null
const sent=[]
function tab(){
 const handlers={},navigator={onLine:true},document={hidden:false}
 const window={addEventListener:(name,fn)=>handlers[name]=fn}
 vm.runInNewContext(source+';startPresence("https://example.invalid","test")',{
  navigator,document,window,Date:{now:()=>now},setTimeout,clearTimeout,crypto,AbortController,
  setInterval:fn=>handlers.tick=fn,
  localStorage:{getItem:()=>storage,setItem:(k,v)=>storage=v,removeItem:()=>storage=null},
  fetch:async (url,req)=>sent.push(JSON.parse(req.body))
 })
 return {navigator,document,press:()=>handlers.pointerdown({isTrusted:true}),tick:handlers.tick}
}
const a=tab(),b=tab()
a.tick();assert.equal(sent.length,0)
a.press();b.press();assert.equal(sent.length,1)
assert.deepEqual(Object.keys(sent[0]),['session_token'])
now+=31000;a.press();b.press();assert.deepEqual(sent[1],sent[0])
now+=31000;a.document.hidden=true;a.press();b.navigator.onLine=false;b.press()
assert.equal(sent.length,2)
now+=91000;b.tick();assert.equal(storage,null)
b.navigator.onLine=true;b.press();assert.notDeepEqual(sent[2],sent[1])
assert.equal(sent.length,3)
console.log('Two tabs, payload, hidden, offline, expiry and fresh session OK')
