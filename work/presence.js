// Hosted build only. The game counter is sent separately without a player token.
export function startPresence(url,key){
 const slot='kucuk-mimi.presence.temp',ttl=90000,interval=30000
 let lastAction=0,lastSent=0,local,queued=false
 const weeklySlot='kucuk-mimi.stats.week'
 let weekly
 function visitor(now){
  // Istanbul (UTC+3), weeks begin Monday.
  const week=Math.floor((now+3*3600000+3*86400000)/604800000)
  try{weekly=JSON.parse(localStorage.getItem(weeklySlot))||weekly}catch{}
  if(weekly?.week!==week){
   weekly={week,token:crypto.randomUUID()}
   try{localStorage.setItem(weeklySlot,JSON.stringify(weekly))}catch{}
  }
  return weekly.token
 }
 window.addEventListener('mimi:start',({detail:id})=>{
  if(Number.isInteger(id)&&id>=1&&id<=41&&!document.hidden&&navigator.onLine)
   post('mimi_stat',{player:null,game_id:id})
 })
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
  post('mimi_ping',{session_token:token})
  post('mimi_stat',{player:visitor(now),game_id:null})
 }
 function post(method,data){
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),8000)
  fetch(url+'/rest/v1/rpc/'+method,{
   method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
   body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',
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
