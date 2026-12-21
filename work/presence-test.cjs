const vm=require('node:vm'),assert=require('node:assert/strict')
const source=require('fs').readFileSync(__dirname+'/presence.js','utf8').replace('export function','function')
let now=100000,storage=new Map()
const sent=[]
function tab(){
 const handlers={},navigator={onLine:true},document={hidden:false}
 const window={addEventListener:(name,fn)=>handlers[name]=fn}
 vm.runInNewContext(source+';startPresence("https://example.invalid","test")',{
  navigator,document,window,Date:{now:()=>now},setTimeout,clearTimeout,crypto,AbortController,
  setInterval:fn=>handlers.tick=fn,
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  fetch:async (url,req)=>sent.push(JSON.parse(req.body))
 })
 return {navigator,document,press:()=>handlers.pointerdown({isTrusted:true}),tick:handlers.tick,play:id=>handlers['mimi:start']({detail:id})}
}
const a=tab(),b=tab()
a.tick();assert.equal(sent.length,0)
a.press();b.press();assert.equal(sent.length,2)
assert.deepEqual(Object.keys(sent[0]),['session_token'])
now+=31000;a.press();b.press();assert.deepEqual(sent[2],sent[0]);assert.deepEqual(sent[3],sent[1])
now+=31000;a.document.hidden=true;a.press();b.navigator.onLine=false;b.press()
assert.equal(sent.length,4)
now+=91000;b.tick();assert.equal(storage.size,1)
b.navigator.onLine=true;b.press();assert.notDeepEqual(sent[4],sent[0]);assert.deepEqual(sent[5],sent[1])
b.play(0);b.play(42);b.play(41);assert.equal(sent.length,7)
assert.deepEqual(sent[6],{player:null,game_id:41})
now+=604800000;b.press();assert.notEqual(sent[8].player,sent[1].player)
console.log('Two tabs, payload, hidden, offline, expiry and fresh session OK')
