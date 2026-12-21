let uid=0;
const heart="M32 56C22 48 5 39 5 22C5 7 23 2 32 15C42 2 59 8 59 22C59 37 44 47 32 56Z";
const icons={
heart:'<path fill="url(#p)" stroke="#d94772" d="'+heart+'"/><path d="M12 22Q13 14 21 14" stroke="white" stroke-width="5" opacity=".85"/>',
home:'<rect x="13" y="23" width="39" height="34" rx="6" fill="url(#y)" stroke="#c77550"/><path d="M39 56V43a7 7 0 0 0-14 0v13" fill="#b56c58" stroke="#a55b46"/><rect x="42" y="9" width="9" height="16" rx="2" fill="#ffb07e" stroke="#c96955"/><path d="M4 26L26 7Q32 2 38 7L60 27Q64 35 54 35L32 17L10 35Q0 36 4 26Z" fill="url(#p)" stroke="#c34863"/><path d="M12 24L29 10" stroke="#ffe3db"/><path d="M32 35Q20 26 27 24Q30 23 32 26Q36 21 40 25Q42 29 32 35" fill="#ff5884"/>',
games:'<path d="M15 15C22 12 23 16 32 16S44 11 51 16C59 21 65 50 57 54Q50 59 40 45H24Q12 59 6 53C-1 45 6 19 15 15Z" fill="url(#v)" stroke="#8251af"/><path d="M10 27Q14 16 21 19" stroke="#ffecff"/><path d="M14 31h13M20.5 24v14" stroke="#664385" stroke-width="6"/><circle cx="42" cy="34" r="4.6" fill="url(#y)" stroke="#ab6881"/><circle cx="50" cy="25" r="4.6" fill="url(#p)" stroke="#a54b81"/>',
wardrobe:'<path d="M24 11a8 8 0 1 1 11 8q-3 1-3 6L6 41Q1 48 12 48H53Q62 48 58 41L32 25" stroke="#567da2" stroke-width="8"/><path d="M24 11a8 8 0 1 1 11 8q-3 1-3 6L6 41Q1 48 12 48H53Q62 48 58 41L32 25" stroke="#79e6e0" stroke-width="5"/><path d="M31 31Q10 15 17 39Q18 42 32 35Q49 46 48 32Q48 21 31 31Z" fill="url(#p)" stroke="#ce516d"/><circle cx="32" cy="33" r="5" fill="url(#y)" stroke="#bd6854"/>',
gifts:'<path d="M32 21C-6 23 15-13 32 21C45-12 69 22 32 21Z" fill="url(#y)" stroke="#cb7541"/><rect x="9" y="23" width="46" height="35" rx="5" fill="url(#p)" stroke="#d54768"/><rect x="5" y="19" width="54" height="13" rx="4" fill="#ff9bad" stroke="#ce5071"/><path d="M26 20h12v37H26Z" fill="url(#y)" stroke="#dc7c42"/><path d="M12 24h8" stroke="white"/>',
eat:'<g transform="rotate(19 32 32)"><path d="M8 29C8 9 55 8 55 28Q55 44 36 58Q31 61 25 57Q9 44 8 29Z" fill="url(#p)" stroke="#ce3957"/><path d="M30 16Q18 2 10 11L21 18L13 24Q24 25 30 20Q36 27 44 25L40 19Q49 20 54 13Q43 8 36 14L35 5L29 5Z" fill="url(#g)" stroke="#4c995c"/><path d="M18 30v2m12-3v2m13 0v2M25 40v2m12-1v2m-6 7v1" stroke="#fff2b9" stroke-width="4"/></g>',
toy:'<circle cx="32" cy="32" r="26" fill="url(#y)" stroke="#cd705e"/><path d="M29 7Q13 19 21 34Q37 31 52 49L56 41Q41 24 21 34Q8 42 17 53L25 57Q21 41 21 34Q17 19 41 8Z" fill="url(#p)"/><path d="M43 9Q35 23 21 34Q30 54 44 55L36 58Q24 55 21 34Q9 34 7 28L9 22Q12 30 21 34Q36 13 33 6Z" fill="#54ccdd"/><circle cx="21" cy="34" r="6" fill="#fff5ed" stroke="#e6877c"/><path d="M13 23Q16 15 25 12" stroke="white" stroke-width="5" opacity=".8"/>',
dance:'<path d="M19 43V17Q19 12 23 11L51 5Q55 5 55 9V44C55 55 34 57 34 47C34 40 41 37 48 38V20L26 25V49C26 61 4 64 4 52Q5 42 19 43Z" fill="url(#v)" stroke="#8054b7"/><path d="M25 16L48 11" stroke="#ffeaff"/>',
mic:'<rect x="20" y="4" width="24" height="37" rx="12" fill="url(#b)" stroke="#4e86b9"/><path d="M12 29a20 20 0 0 0 40 0M32 49v9M23 59h18" stroke="#705888" stroke-width="5"/><path d="M26 19v-4l2-3" stroke="white"/><path d="M38 20h5m-5 7h5" stroke="#4585aa"/>',
sound:'<path d="M7 23H17L32 10V54L17 41H7Z" fill="currentColor" stroke="currentColor"/><path d="M41 22Q50 32 41 42M49 14Q65 32 49 50" stroke="currentColor" stroke-width="6"/>',
mute:'<path d="M7 23H17L32 10V54L17 41H7Z" fill="currentColor" stroke="currentColor"/><path d="M42 24l15 16m0-16L42 40" stroke="currentColor" stroke-width="6"/>',
settings:'<g stroke="currentColor" stroke-width="10"><circle cx="32" cy="32" r="17"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 32 32)" d="M32 8V13"/>').join('')+'</g>',
close:'<path d="M17 17L47 47M17 47L47 17" stroke="currentColor" stroke-width="8"/>',
star:'<path d="M32 4Q35 4 41 20L57 22Q63 23 49 38L51 55Q50 60 32 50Q12 60 13 55L15 38Q1 24 7 22L23 20Q29 4 32 4Z" fill="url(#y)" stroke="#d58c39"/>'
};
export function icon(key){
const id='i'+uid+++'-';
const defs=Object.entries({p:['ffb2bb','ff6083','e72c60'],y:['fffabe','ffda66','ffac40'],v:['f0c7ff','bd8df8','9661dc'],g:['dbfb83','96db61','57bd6f'],b:['cdfcff','80d7ff','649fef']}).map(([n,c])=>'<linearGradient id="'+id+n+'" x2=".2" y2="1">'+c.map((v,i)=>'<stop offset="'+i*.5+'" stop-color="#'+v+'"/>').join('')+'</linearGradient>').join('');
return '<svg viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" fill="none"><defs>'+defs+'</defs>'+(icons[key]||icons.star).replaceAll('url(#','url(#'+id)+'</svg>';
}

// A single, accessible life indicator for canvas and DOM games.
export function lifeMeter(anchor){
 const meter=document.createElement('div')
 meter.className='lives'
 meter.setAttribute('role','img')
 meter.innerHTML=Array.from({length:3},()=>icon('heart')).join('')
 anchor.before(meter)
 let previous
 return count=>{
   if(count===previous)return
   previous=count
   meter.setAttribute('aria-label',count+' can')
   for(let i=0;i<3;i++)meter.children[i].classList.toggle('lost',i>=count)
 }
}
