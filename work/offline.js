let status=''
function report(message){
 status=message
 const label=document.querySelector('#offlineStatus')
 if(label)label.textContent=message
}
export function offlineStatus(){return status}
export async function prepareOffline(){
 if(!document.querySelector('link[rel="manifest"]')||location.protocol==='file:')return
 if(!('serviceWorker' in navigator)){
  report('Bu tarayıcıda çevrimdışı oyun desteklenmiyor.')
  return
 }
 report('Çevrimdışı oyun hazırlanıyor…')
 try{
  const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  if(!registration.active&&registration.installing){
   const installing=registration.installing
   installing.addEventListener('statechange',()=>{
    if(installing.state==='redundant'&&!registration.active)report('Çevrimdışı oyun kurulamadı. İnternete bağlıyken tekrar aç.')
   })
  }
  await navigator.serviceWorker.ready
  report('Çevrimdışı oynamaya hazır')
 }catch{
  report('Çevrimdışı oyun kurulamadı. İnternete bağlıyken tekrar aç.')
 }
}
