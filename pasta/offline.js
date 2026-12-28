'use strict';
// Saves both games on the device. Opening either one is enough; the button shows the state and retries.
// Light, dark, or whatever the phone does. One setting for both games.
const Look=(()=>{ const K='italy-look', get=()=>{ try{ return localStorage.getItem(K)||'auto'; }catch(e){ return 'auto'; } }, mq=matchMedia('(prefers-color-scheme: dark)');
  const on=()=>{ const v=get(); return v==='dark'||v==='auto'&&mq.matches; }, apply=()=>{ document.documentElement.classList.toggle('dark',on()); };
  const next=()=>{ try{ localStorage.setItem(K,{auto:'dark',dark:'light',light:'auto'}[get()]); }catch(e){} apply(); }; mq.addEventListener&&mq.addEventListener('change',apply); apply();
  const label=()=>({auto:'As your phone',dark:'Dark',light:'Light'})[get()];
  document.addEventListener('click',e=>{ const b=e.target.closest('.lookb'); if(b){ e.stopPropagation(); next(); document.querySelectorAll('.lookb').forEach(x=>x.innerHTML=inner()); } },true);
  const inner=()=>`${on()?'☾':'☀'} Colours: ${label()}`, html=()=>`<button class="btn lookb">${inner()}</button>`; return {html,on,apply}; })();
// Links to Wikipedia. On a plane they are kept for later. One list for both games.
const Wiki=(()=>{ const K='italy-read', get=()=>{ try{ return JSON.parse(localStorage.getItem(K))||{}; }catch(e){ return {}; } }, put=o=>{ try{ localStorage.setItem(K,JSON.stringify(o)); }catch(e){} }, U=p=>'https://en.wikipedia.org/wiki/'+encodeURI(p).replace(/'/g,'%27');
  const link=(p,l)=>`<a class="wk" href="${U(p)}" target="_blank" rel="noopener" data-w="${p.replace(/"/g,'')}" data-l="${l.replace(/"/g,'')}">Read more on Wikipedia<small>${navigator.onLine?l:'No internet now. Tap to keep it for later'}</small></a>`;
  document.addEventListener('click',e=>{ const a=e.target.closest('.wk'); if(!a) return; e.stopPropagation(); if(a.dataset.w){ const o=get(); if(navigator.onLine){ if(o[a.dataset.w]){ delete o[a.dataset.w]; put(o); } } else { e.preventDefault(); o[a.dataset.w]=a.dataset.l; put(o); const s=a.querySelector('small'); if(s) s.textContent='Kept for when you land'; } } },true);
  const list=()=>{ const o=get(), L=Object.entries(o); return `<p>${navigator.onLine?'Tap to read. They leave the list once you have opened them.':'You are offline. They will be here when you land.'}</p>`+L.map(([p,l])=>`<a class="wk" href="${U(p)}" target="_blank" rel="noopener" data-w="${p}" data-l="${l}">${l}<small>en.wikipedia.org</small></a>`).join(''); };
  return {link,list,count:()=>Object.keys(get()).length}; })();
// The phone's own Back button: one step back in the game. Only a second press in a row leaves it
(()=>{ let on=false, armed=0; const push=()=>{ try{ history.pushState({g:1},''); on=true; }catch(e){} }; addEventListener('pointerdown',()=>{ if(!on) push(); },true);
  addEventListener('popstate',()=>{ on=false; const vis=q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent!==null&&!e.disabled), b=vis('#panel [data-back]')||(!vis('#dlg')&&!vis('#panel')&&vis('.scene .back')); if(b){ push(); b.click(); return; } const t=document.querySelector('#title'), home=t?!t.hidden:!!document.querySelector('.title'); if((home&&!vis('#panel')&&!vis('#dlg'))||Date.now()-armed<2600){ history.back(); return; } armed=Date.now(); push(); if(typeof toast==='function') toast('Everything is saved. Press Back again to leave'); }); })();
const Off=(()=>{
  const APPS=[{n:'Al Dente',p:'/pasta/',pre:'aldente-',min:43},{n:'Quanto basta',p:'/quantobasta/',pre:'quantobasta-',min:19}], other=APPS.find(a=>!location.pathname.startsWith(a.p));
  const wait=ms=>new Promise(r=>setTimeout(r,ms)); let state={k:'check',done:[]}, running=null;
  const can='serviceWorker' in navigator&&'caches' in window;
  async function savedVersions(a){ const out=[]; for(const k of (await caches.keys()).filter(k=>k.startsWith(a.pre))) if((await (await caches.open(k)).keys()).length>=a.min) out.push(k); return out; }
  async function serverVersion(a){ if(!navigator.onLine) return null; try{ const r=await fetch(a.p+'sw.js?t='+Date.now(),{cache:'no-store'}); if(!r.ok) return null; const m=(await r.text()).match(/V='([^']+)'/); return m&&m[1]; }catch(e){ return null; } }
  async function one(a){ const want=await serverVersion(a); let have=await savedVersions(a); if(want===null) return have.length>0; const start=async()=>{ const r=await navigator.serviceWorker.register(a.p+'sw.js',{scope:a.p}); r.update().catch(()=>{}); return r; };
    let reg=await start(); if(have.includes(want)) return true; for(let i=1;i<=240;i++){ await wait(250); have=await savedVersions(a); if(have.includes(want)) return true; if(i%8===0&&!reg.installing&&!reg.waiting) try{ reg=await start(); }catch(e){} } return have.length>0; } // a dropped download is retried every 2 s
  async function save(){ if(running) return running; return running=(async()=>{ if(!can){ set('none',[]); return; } set('busy',[]); const done=[]; await Promise.all(APPS.map(async a=>{ let ok=false; try{ ok=await one(a); }catch(e){ try{ ok=(await savedVersions(a)).length>0; }catch(_){} } if(ok) done.push(a.n); set('busy',done); })); if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); set(done.length===APPS.length?'ok':'part',done); })().finally(()=>{ running=null; }); }
  function set(k,done){ state={k,done:done.slice()}; const e=document.querySelector('#off'), l=document.querySelector('#offl'); if(e) e.innerHTML=html(); if(l) l.innerHTML=line(); }
  // The same in a few words, for the first page
  function line(){ return {check:'',busy:'Saving for offline…',ok:'✓ Works offline',part:'<button class="lk offb">Not saved for offline yet. Try again</button>',none:''}[state.k]; }
  function html(){ const s=state, T={check:['Checking what is saved',''],busy:['Saving both games',`${s.done.length} of ${APPS.length} done. You can keep playing`],ok:['✓ Both games are saved on this phone','They work without internet. Tap to check for updates'],part:['Save both games on this phone',(s.done.length?`Only ${s.done[0]} is saved. `:'')+(navigator.onLine?'Tap to try again':'Connect to the internet, then tap')],none:['This browser cannot save the games','Try Chrome or Brave, not in a private tab']}[s.k];
    return `<button class="btn offb ${s.k}" ${s.k==='busy'||s.k==='check'||s.k==='none'?'disabled':''}>${T[0]}${T[1]?`<small>${T[1]}</small>`:''}</button>${other?`<a class="btn offa" href="${other.p}">Open ${other.n}</a>`:''}${Look.html()}`; }
  document.addEventListener('click',e=>{ if(e.target.closest('.offb')) save(); }); addEventListener('online',()=>{ if(state.k!=='ok') save(); });
  return {html,line,save,get state(){ return state; }};
})();
