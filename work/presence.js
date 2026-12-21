// Included in the hosted build only. No game state, identity or device fields.
export function startPresence(url,key){
 const slot='kucuk-mimi.presence.temp',ttl=90000,interval=30000
 let lastAction=0,lastSent=0,local,queued=false
 function read(){
  try{return JSON.parse(localStorage.getItem(slot))||local}catch{return local}
 }
 function tick(){
  const now=Date.now()
  const prev=read()
  if(prev&&now-prev.time>=ttl){
   try{localStorage.removeItem(slot)}catch{}
   local=null
  }
  if(!lastAction||document.hidden||!navigator.onLine||now-lastAction>=interval||
     now-lastSent<interval||prev&&now-prev.time<interval)return
  const token=prev&&now-prev.time<ttl?prev.token:crypto.randomUUID()
  local={token,time:now}
  lastSent=now
  try{localStorage.setItem(slot,JSON.stringify(local))}catch{}
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),8000)
  fetch(url+'/rest/v1/rpc/mimi_ping',{
   method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
   body:JSON.stringify({session_token:token}),credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',signal:controller.signal
  }).catch(()=>{}).finally(()=>clearTimeout(timeout))
 }
 function check(){
  if(queued)return
  if(!navigator.locks){tick();return}
  queued=true
  navigator.locks.request(slot,tick).catch(()=>{}).finally(()=>{queued=false})
 }
 function action(e){
  if(document.hidden||!e.isTrusted||e.type==='pointermove'&&!e.buttons)return
  const now=Date.now()
  if(now-lastAction<1000)return
  lastAction=now
  if(now-lastSent>=interval)check()
 }
 for(const event of ['pointerdown','pointermove','keydown'])window.addEventListener(event,action,{passive:true,capture:true})
 window.addEventListener('online',check)
 setInterval(check,5000)
}
