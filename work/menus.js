import {icon} from './icons.js';
import {offlineStatus} from './offline'

const wardrobe = [
  ['bow','Kurdele',['pink','Pembe'],['lilac','Lila'],['red','Kırmızı'],['lemon','Bal'],['aquaBow','Nane'],['blue','Deniz']],
  ['hat','Şapka',['crown','Taç'],['beret','Bere'],['garland','Papatya'],['violet','Menekşe'],['snow','Kar topu'],['peach','Şeftali']],
  ['outfit','Elbise',['mint','Nane yeşili'],['lavender','Lavanta'],['rose','Gül'],['sail','Denizci'],['apron','Önlük'],['dots','Puantiye'],['golden','Gece']],
  ['accessory','Boyun',['pearls','İnci'],['scarf','Atkı'],['ruby','Yakut']],
  ['frames','Gözlük',['glasses','Altın'],['cherry','Kiraz'],['ink','Füme']],
  ['shoes','Ayakkabı',['berry','Çilek'],['aqua','Okyanus'],['ballet','Babet'],['lily','Leylak'],['boots','Bot']]
];
const gallery = {
  flower:'<path d="M36 58Q29 38 31 27 M34 54Q27 37 13 42Q18 55 34 54ZM34 48Q39 32 55 34Q51 47 34 48" fill="#91df82" stroke="#509e65"/>'+
    Array.from({length:6},(_,i)=>`<ellipse cx="30" cy="11" rx="9" ry="10" fill="#ff9fae" stroke="#db557a" transform="rotate(${60*i} 30 23)"/>`).join('')+
    '<circle cx="30" cy="23" r="12" fill="#ffda59" stroke="#ea8e39"/><path d="M24 21Q25 18 28 18" stroke="white" stroke-width="4"/>',
  kiss:'<path d="M25 24Q12 19 9 11Q-1 19 7 24Q2 31 12 34Q11 40 23 41M39 24Q52 19 55 11Q65 19 57 24Q62 31 52 34Q53 40 41 41" fill="#fff" stroke="#b598da"/><path d="M32 53C-9 25 25 10 32 27C41 9 72 26 32 53" fill="#ff7993" stroke="#d64b7c"/><path d="M19 31Q20 27 23 27" stroke="white" stroke-width="4"/>',
  cards:'<g transform="rotate(-17 24 29)"><rect x="8" y="5" width="32" height="44" rx="6" fill="#b398ff" stroke="#7c64b6"/><path d="M14 11L14 31" stroke="#efe8ff"/></g><g transform="rotate(13 39 36)"><rect x="22" y="13" width="33" height="44" rx="6" fill="#fff8ea" stroke="#c77c62"/><path d="M39 45C15 28 35 23 39 31C45 22 60 30 39 45" fill="#ff658b" stroke="#d85278"/></g>',
  bubble:'<circle cx="23" cy="36" r="19" fill="#77deff" stroke="#609cdf"/><circle cx="49" cy="16" r="11" fill="#bea6ff" stroke="#9870d0"/><circle cx="52" cy="45" r="7" fill="#ffb8de" stroke="#ed80af"/><path d="M11 34Q12 27 19 25M44 16L47 12" stroke-width="5" stroke="#fff"/><path d="M28 49Q34 47 36 39" stroke="#cfffe7"/>',
  none:'<circle cx="32" cy="32" r="21" stroke="#bba0b3" stroke-width="5"/><path d="M17 17L47 47" stroke="#bba0b3" stroke-width="5"/>',
  crown:'<path d="M11 50L5 17L21 29L32 9L43 29L59 17L53 50Z" fill="#ffd66f" stroke="#dc8537"/><path d="M13 44H51" stroke="#fff5db"/><circle cx="32" cy="33" r="6" fill="#ff7594" stroke="#d05377"/><g fill="#fffbeb" stroke="#e6a052"><circle cx="6" cy="17" r="4"/><circle cx="32" cy="10" r="5"/><circle cx="58" cy="17" r="4"/></g>',
  beret:'<g transform="rotate(-13 32 32)"><path d="M31 19V11" stroke="#9b3b6a" stroke-width="7"/><path d="M11 40Q0 37 8 25C17 9 47 10 56 25Q64 37 53 40V48H11Z" fill="#d34476" stroke="#9b3b6a"/><path d="M11 40H53" stroke="#9b3b6a"/><path d="M16 27Q20 21 27 21" stroke="#ff99bd" stroke-width="5"/></g>',
  glasses:'<g fill="#e8f4ff" stroke="#e69a34" stroke-width="4"><circle cx="17" cy="33" r="13"/><circle cx="47" cy="33" r="13"/><path d="M30 30Q32 26 34 30"/></g><path d="M13 33L18 28M43 33L48 28" stroke="#fff" stroke-width="5"/>',
  pearls:Array.from({length:10},(_,i)=>`<circle cx="${32+23*Math.sin(i*.45-.45*4.5)}" cy="${27+22*Math.cos(i*.45-.45*4.5)}" r="6" fill="#fff8ec" stroke="#c6a6b4"/>`).join('')+'<circle cx="32" cy="51" r="7" stroke="#e79941" fill="#ffe08b"/>'
};
function illustration(key){
  let art=gallery[key];
  const tint={violet:'#896ae9',cherry:'#ec5d81',ink:'#45314e',snow:'#71bbeb',peach:'#f49590',sail:'#4a71c0',apron:'#ed8262',dots:'#d54466',golden:'#703a8b',berry:'#ec466c',aqua:'#57bbcd',ballet:'#fa9eb7',lily:'#ab80e3',boots:'#ae6945'}[key]
  if(['cherry','ink'].includes(key))art=gallery.glasses.replaceAll('#e69a34',tint)
  if(key==='violet')art=gallery.beret.replace('#d34476',tint)
  if(key==='ruby')art='<path d="M6 10Q32 59 58 10" stroke="#eba442" stroke-width="4"/><path d="M32 54Q8 31 24 30Q29 29 32 34Q45 23 46 36Q47 43 32 54" fill="#ff537e" stroke="#cb355a"/>'
  if(['snow','peach'].includes(key))art='<circle cx="32" cy="11" r="8" fill="white" stroke="#c7aec9"/><path d="M9 44Q10 15 32 15Q54 15 55 44Z" fill="'+tint+'" stroke="#98658c"/><rect x="6" y="39" width="52" height="13" rx="6" fill="white" stroke="#c7abcc"/>'
  if(['berry','aqua','ballet','lily','boots'].includes(key))art='<path d="M7 43V18H29Q30 32 47 32Q58 33 58 45L54 50H12Z" fill="'+tint+'" stroke="#94617c"/><path d="M10 44H55M29 25L22 30M36 30L30 35" stroke="white" stroke-width="4"/>'
  if(['apron','sail','dots','golden'].includes(key))return illustration('mint').replace('#71ddbb',tint).replace('#439f8d','#824f7e')
  if(key==='garland')art='<path d="M5 43Q32 -8 59 43" stroke="#73b184" stroke-width="7"/>'+[0,1,2].map(i=>'<g transform="translate('+(13+19*i)+' '+(i===1?20:35)+')">'+Array.from({length:6},(_,j)=>'<ellipse cy="-8" rx="4" ry="6" transform="rotate('+j*60+')" fill="#fff8ef" stroke="#f4b9a7" stroke-width="1"/>').join('')+'<circle r="6" fill="#ffc549"/></g>').join('')
  if(key==='scarf')art='<path d="M13 15H48Q56 16 52 31L42 35L48 54H33L30 36H12Q6 26 13 15Z" fill="#71d2ed" stroke="#587bb4"/><path d="M14 23H48M35 48H45" stroke="white"/>'
  if(key==='rose')art='<path d="M23 9Q32 15 41 9L51 21L44 25L40 22Q40 31 55 51Q32 62 9 51Q24 31 24 22L20 25L13 21Z" fill="#ff87a8" stroke="#b54e75"/><path d="M25 10L32 18L39 10M14 47Q32 54 50 47" stroke="white" stroke-width="4"/><circle cx="32" cy="34" r="5" fill="#ffcb58" stroke="white"/>'
  const bow={pink:'#ff79aa',lilac:'#b496ff',red:'#ff4a61',lemon:'#ffcb42',aquaBow:'#43d8bc',blue:'#6497ff'}[key];
  if(bow) art=`<g fill="${bow}" stroke="#a24174"><path d="M32 32C2 65 -3 0 32 27C65 0 62 65 32 32Z"/><path d="M28 33L15 49L27 47L32 37L38 48L50 50L36 33Z"/><circle cx="32" cy="30" r="7"/></g><path d="M13 28Q12 21 18 22" stroke="#fff" stroke-width="4"/>`;
  if(key==='mint'||key==='lavender') art=`<path d="M23 9Q32 15 41 9L51 21L44 25L40 22Q40 31 55 51Q32 62 9 51Q24 31 24 22L20 25L13 21Z" fill="${key==='mint'?'#71ddbb':'#c49df2'}" stroke="${key==='mint'?'#439f8d':'#9264c6'}"/><path d="M26 11L32 16L38 11M13 49Q32 57 51 49" stroke="white" stroke-width="4"/><circle cx="32" cy="22" r="3" fill="#ffca57"/>`;
  return art?`<svg viewBox="0 0 64 64" aria-hidden="true" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${art}</svg>`:icon(key);
}
const css=`
@keyframes mmIn{from{opacity:0;transform:translateY(18px) scale(.94)}}
@keyframes mmFade{from{opacity:0}}
.mmVeil{position:absolute;inset:0;pointer-events:auto;display:grid;place-items:center;background:#421b445c;animation:mmFade .14s ease-out;touch-action:manipulation}
.mmBox{width:min(400px,94vw);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden;border:4px solid #fff;background:linear-gradient(155deg,#fff9f2,#fff0f2);border-radius:34px;box-shadow:0 5px 0 #edb2bb,0 15px 34px #61285550;color:#693e64;font-size:17px;font-weight:900;line-height:1.2;animation:mmIn .26s cubic-bezier(.24,1.45,.45,1)}
.mmBox button{color:inherit;font:inherit;display:flex;align-items:center;justify-content:center;transition:transform .15s ease,filter .15s ease;touch-action:manipulation}
.mmBox button:focus-visible,.mmBox input:focus,.mmBox textarea:focus{outline:3px solid #ad60c9;outline-offset:1px}
@media(hover:hover){.mmBox button:hover{transform:translateY(-2px);filter:saturate(1.22)}}
.mmBox button:active{transform:translateY(2px) scale(.96)}
.mmHead{display:flex;align-items:center;gap:9px;padding:12px 14px 9px 18px;flex-shrink:0}
.mmHead h2{font:inherit;font-size:clamp(20px,5vw,24px);margin:0 auto 0 0;text-align:left;letter-spacing:-.5px}
.mmHead>svg{width:36px;height:36px;transform:rotate(-8deg)}
.mmHead .mmClose{width:42px;height:42px;flex-shrink:0;padding:8px;border-radius:50%;background:linear-gradient(#ff98af,#f86590);border:2px solid #fff;color:white;box-shadow:0 3px 0 #df5780,0 4px 8px #cf548345}
.mmMain{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:8px 17px 20px;display:grid;gap:11px;min-height:0}
.mmBox .mmPick{display:flex;gap:13px;background:linear-gradient(100deg,var(--c),color-mix(in srgb,var(--c),#fff 55%));border:2px solid white;border-radius:20px;box-shadow:0 3px 0 color-mix(in srgb,var(--c),#814065 13%),0 5px 9px #88507113;padding:6px 15px 6px 10px;min-height:62px}
.mmPick svg{width:48px;height:48px;filter:drop-shadow(0 3px 1px #8d476128);transition:transform .2s}
.mmPick:hover svg{transform:rotate(-8deg) scale(1.09)}
.mmGames .mmPick:after{content:'';width:8px;height:8px;margin-left:auto;margin-right:4px;border:solid #8f6687;border-width:3px 3px 0 0;transform:rotate(45deg);border-radius:1px}
.mmGifts{grid-template-columns:repeat(2,minmax(0,1fr))}
.mmGifts .mmPick{padding:16px 4px;gap:8px;flex-direction:column;font-size:clamp(13px,4vw,16px)}
.mmGifts svg{width:66px;height:66px}
.mmForm{text-align:left;font-size:15px}
.mmForm label{display:grid;gap:5px}
.mmForm input,.mmForm textarea{font:inherit;font-size:16px;font-weight:750;background:white;border:2px solid #efd5df;border-radius:16px;padding:11px;color:#673952;width:100%;user-select:text;resize:none}
.mmForm textarea{height:6.5em}
.mmForm .mmSave{padding:13px;background:linear-gradient(#fd7ca5,#d63f79);box-shadow:0 4px 0 #bf326a;border-radius:18px;color:white;text-shadow:0 1px 2px #8a3152;font-size:18px}
.mmRack{background:linear-gradient(90deg,transparent 10%,#4b24412e);justify-items:end;padding-right:16px}
.mmRack .mmBox{width:clamp(260px,38vw,364px)}
.mmRack .mmMain{gap:9px;padding:8px 12px 17px}
.mmLine{display:flex;align-items:center;gap:5px;font-size:clamp(12px,1.55vw,15px)}
.mmLine>span{margin-right:auto}
.mmLine button{position:relative;flex:0 1 clamp(38px,5.4vw,56px);aspect-ratio:1;min-width:0;padding:3px;border-radius:15px;background:#fff;border:2px solid #f5dde4;box-shadow:0 2px 0 #eccbd7}
.mmLine button[aria-pressed=true]{background:#ffe1ed;border-color:#fc76a4;box-shadow:0 2px 0 #eb5186}
.mmLine button[aria-pressed=true]:after{content:'✓';position:absolute;bottom:-4px;right:-5px;background:#e7447d;color:white;border-radius:50%;width:17px;font-size:12px;line-height:17px}
@media(orientation:portrait){
.mmRack{padding:0 0 max(10px,env(safe-area-inset-bottom));place-items:end center;background:linear-gradient(0deg,#4b244122,transparent)}
.mmRack .mmBox{width:min(94vw,410px);max-height:min(43dvh,322px);border-radius:26px}
.mmRack .mmHead{padding:5px 10px 4px 14px}
.mmRack .mmMain{padding:4px 15px 12px;gap:8px}
.mmLine{font-size:clamp(12px,4vw,16px);gap:8px}
.mmLine button{flex-basis:min(13vw,6.7dvh,54px);min-width:37px}
}
@media(max-height:540px){.mmBox .mmHead{padding-block:5px}.mmGifts .mmPick{padding:7px}.mmGifts svg{width:42px;height:42px}.mmGames .mmPick{min-height:48px}.mmGames svg{width:33px;height:33px}}

.mmRack .mmMain.closet{padding:6px 10px 14px;gap:10px}
.kinds,.pieces{display:grid;gap:6px;grid-template-columns:repeat(3,minmax(0,1fr))}
.pieces{grid-template-columns:repeat(4,minmax(0,1fr))}
.mmBox .kinds button,.mmBox .pieces button{font-size:13px;min-height:30px;color:#693e64;background:#fff;border:2px solid #f6d5df;border-radius:13px;box-shadow:0 2px #eec4cf}
.mmBox .pieces button{flex-direction:column;font-size:11px;min-height:64px;padding:3px 0;gap:2px}
.mmBox .pieces svg{width:39px;height:39px}
.mmBox .kinds button[aria-pressed=true]{color:white;background:#db5383;border-color:#db5383}
.mmBox .pieces button[aria-pressed=true]{background:#ffe1ed;border-color:#f26b9b}
@media(orientation:portrait){.mmRack .mmBox{height:min(43dvh,322px)}}
@media(max-height:690px){.mmBox .pieces button{min-height:49px}.mmBox .pieces svg{height:27px}.mmBox .kinds button{min-height:26px;font-size:12px}}
@media(prefers-reduced-motion:reduce){.mmBox,.mmVeil{animation:none}.mmBox button,.mmPick svg{transition:none}}
`;

function content(key,state){
  if(key==='settings')return `<form autocomplete="off" class="mmMain mmForm">
    <label>Rakunun adı<input name="name" placeholder="Mimi" maxlength="16"></label>
    <div class="mixers"><label>Dans müziği<output></output><input type="range" min="0" max="100" name="danceVol"></label><label>Rakun sesi<output></output><input type="range" min="0" max="100" name="petVol"></label><label>Oyun efektleri<output></output><input type="range" min="0" max="100" name="fxVol"></label></div>
    <button type="submit" class="mmSave">Kaydet</button>
    <small id="offlineStatus" role="status">${offlineStatus()}</small>
    <button type="submit" class="mmExport" style="min-height:40px;color:#a63c66">Hediye kopyasını indir</button></form>`;
  const tabs=wardrobe.map(([key,label],i)=>'<button data-group="'+key+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')
  return '<div class="mmMain closet"><div class="kinds">'+tabs+'</div>'+wardrobe.map(([part,label,...items],i)=>
    '<div class="pieces" data-panel="'+part+'" '+(i?'hidden':'')+'>'+[['none','Çıkar'],...items].map(([id,title])=>
    '<button data-part="'+part+'" data-value="'+id+'" aria-pressed="'+(state[part]===id)+'">'+illustration(id)+'<span>'+title+'</span></button>').join('')+'</div>').join('')+'</div>'
}

export function menus(host,api){
  let previous;
  const titles={games:'Oyunlar',wardrobe:'Gardırop',settings:'Kişiselleştir'};
  return function open(key){
    if(!titles[key]){
      host.replaceChildren();
      previous?.focus({preventScroll:true});
      previous=null;
      return;
    }
    previous ||= document.activeElement;
    host.innerHTML=`<style>${css}</style><div class="mmVeil ${key==='wardrobe'?'mmRack':''}">
      <section class="mmBox" role="dialog" aria-modal="true" aria-labelledby="mmTitle">
      <div class="mmHead">${icon(key)}<h2 id="mmTitle">${titles[key]}</h2>
      <button class="mmClose" aria-label="Kapat">${icon('close')}</button></div>
      ${content(key,api.state)}</section></div>`;
    const veil=host.querySelector('.mmVeil');
    const close=veil.querySelector('.mmClose');
    const form=veil.querySelector('form');
    if(form){
      for(const k of ['name']) form.elements.namedItem(k).value=api.state[k]||'';
      for(const el of form.querySelectorAll('input[type=range]')){
        el.value=api.state[el.name]
        el.oninput=()=>{el.previousElementSibling.textContent='%'+el.value}
        el.oninput()
      }
      form.onsubmit=e=>{
        e.preventDefault();
        const data=new FormData(form);
        api.sound('tap');
        api.save({name:data.get('name').trim()||'Mimi',danceVol:+data.get('danceVol'),petVol:+data.get('petVol'),fxVol:+data.get('fxVol')});
        if(e.submitter?.classList.contains('mmExport'))api.download();
        api.close();
      };
    }
    veil.onclick=e=>{
      const button=e.target.closest('button');
      if(e.target===veil||button===close){api.sound('tap');api.close();return;}
      if(!button||form)return;
      const {part,value,pick}=button.dataset;
      api.sound('tap');
      if(button.dataset.group){
        veil.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b===button))
        veil.querySelectorAll('[data-panel]').forEach(panel=>panel.hidden=panel.dataset.panel!==button.dataset.group)
        return
      }
      if(part){
        api.dress(part,value);
        for(const item of button.parentNode.querySelectorAll('button'))item.setAttribute('aria-pressed',item===button);
      }else if(key==='games')api.game(pick);
      
    };
    veil.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();api.close();}
      if(e.key!=='Tab')return;
      const items=veil.querySelectorAll('button,input,textarea');
      const last=[...items].filter(b=>b.offsetWidth).at(-1);
      if(e.shiftKey&&e.target===close){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();close.focus();}
    };
    close.focus({preventScroll:true});
  };
}
