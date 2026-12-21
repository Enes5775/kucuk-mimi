const names=['Köşe reçelleri','Buzlu tepsi','Çizgi roketleri','Bal petekleri','Sürpriz paketler','Kilitli kavanozlar','Pati yardımı','Çift kat bal','Zincir patlaması','Mimi’nin ziyafeti']
const tips=['Reçelin üstünde veya yanında eşleştir','Mavi buzu iki kez kır','Okun üstünde eşleştir, çizgiyi temizle','Balı yalnız üstünde eşleştirerek kır','Paketin üstünde eşleştir, çevresi patlasın','Önce anahtarlı tatlıyı patlat','Dörtlü yap, Mimi bir hedefi daha vursun','Çift katlı bal iki doğrudan vuruş ister','Paketler artık diğer paketleri de tetikler','Kilitleri aç, tüm katları temizle']
export function recipe(level){
 const ch=Math.floor((level-1)/10),i=(level-1)%10
 let moves=[5,10,10,15,10,10,15,10,15,20][i]
 if(ch>0&&i===0)moves=12
 if(ch>2)moves+=ch>6?5:3
 const quota=Math.floor(moves*(1.8+level*.014+(i===9?.4:0)))
 const hp=Array(36).fill(0),kind=Array(36).fill(''),power=Array(36).fill('')
 const corners=[0,5,35,30],rim=[1,4,11,29,34,31,24,6,2,3,17,23,33,32,18,12]
 const spots=[7,10,28,25,8,16,27,19,13,9,22,26]
 const shift=(list,k)=>list.slice(k%list.length).concat(list.slice(0,k%list.length))
 const targets=shift(corners,level).slice(0,Math.min(4,1+i+ch))
 const extra=Math.min(12,Math.floor(ch*.7)+Math.floor(i*.52)+(i===9?2:0))
 for(let j=0;j<extra;j++)targets.push(shift(j%3===2?spots:rim,level*3)[j])
 targets.forEach((p,j)=>{
   const honey=ch>=3&&(j===1||j%5===4)
   kind[p]=honey?'bal':ch>=1&&(j%3===0||ch>=7&&j%2===0)?'buz':'reçel'
   hp[p]=kind[p]==='buz'||honey&&ch>=7?2:1
 })
 const lock=ch>=5?targets[0]:-1
 const put=(arr,type)=>{const q=shift(arr,level).find(p=>!hp[p]&&!power[p]);if(q!==undefined)power[q]=type}
 if(lock>=0)put([14,15,20,21],'key')
 if(ch>=2){put(spots,'row');put(spots.slice().reverse(),'col')}
 if(ch>=4)put([15,20,14,21],'box')
 if(ch>=8){put(spots,'box');put([14,15,20,21],'row')}
 if(ch>=9){put(spots,'col');put([14,15,20,21],'key')}
 const total=hp.reduce((a,b)=>a+b,0)
 return {ch,moves,quota,hp,kind,power,lock,locks:ch>=9?[lock,targets[2]]:lock>=0?[lock]:[],total,name:names[ch],tip:ch===9?'İki anahtarı da patlat, köşeleri aç':tips[ch]}
}
