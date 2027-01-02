'use strict';
// Which game this is. The settings of one do not touch the other
const APP=location.pathname.startsWith('/quantobasta')?{p:'/quantobasta/',pre:'quantobasta-',min:19}:{p:'/pasta/',pre:'aldente-',min:72};
// Light or dark. As the phone, until somebody taps the sun or the moon
const Look=(()=>{ const K=APP.pre+'look', get=()=>{ try{ return localStorage.getItem(K)||localStorage.getItem('italy-look')||'auto'; }catch(e){ return 'auto'; } }, mq=matchMedia('(prefers-color-scheme: dark)');
  const on=()=>{ const v=get(); return v==='dark'||v==='auto'&&mq.matches; }, apply=()=>{ document.documentElement.classList.toggle('dark',on()); const m=document.querySelector('meta[name=theme-color]'); if(m) m.content=on()?'#1c2021':'#f4f1ea'; };
  const next=()=>{ try{ localStorage.setItem(K,on()?'light':'dark'); }catch(e){} apply(); }, sign=()=>`<svg class="skyi" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${on()?'<g stroke="currentColor"><circle cx="12" cy="12" r="4.1" fill="currentColor"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M5.8 18.2l1.4-1.4M16.8 7.2l1.4-1.4"/></g>':'<path d="M19.3 14.6A8 8 0 0 1 9.4 4.7a8 8 0 1 0 9.9 9.9z" fill="currentColor" stroke="currentColor"/>'}</svg>`; const redo=()=>{ apply(); document.querySelectorAll('.lookb').forEach(x=>x.innerHTML=x.classList.contains('lookc')?sign():inner()); dispatchEvent(new Event('look')); }; mq.addEventListener&&mq.addEventListener('change',redo); setTimeout(redo,0); apply();
  document.addEventListener('click',e=>{ const b=e.target.closest('.lookb'); if(b){ e.stopPropagation(); next(); redo(); } },true);
  const inner=()=>`${sign()} ${on()?'Light':'Dark'} colours`, html=()=>`<button class="btn lookb">${inner()}</button>`, icon=()=>`<button class="lookb lookc" aria-label="Light or dark">${sign()}</button>`; return {html,icon,on,apply}; })();
// Links to Wikipedia. On a plane they are kept for later.
const Wiki=(()=>{ const K=APP.pre+'read', get=()=>{ try{ return JSON.parse(localStorage.getItem(K)||localStorage.getItem('italy-read'))||{}; }catch(e){ return {}; } }, put=o=>{ try{ localStorage.setItem(K,JSON.stringify(o)); }catch(e){} }, U=p=>{ const t=typeof WIKI_IT!=='undefined'&&Lang.it&&WIKI_IT[p]; return `https://${t?'it':'en'}.wikipedia.org/wiki/`+encodeURI(t||p).replace(/'/g,'%27'); };
  const link=(p,l)=>`<a class="wk" href="${U(p)}" target="_blank" rel="noopener" data-w="${p.replace(/"/g,'')}" data-l="${l.replace(/"/g,'')}">Read more on Wikipedia<small>${navigator.onLine?l:'No internet now. Tap to keep it for later'}</small></a>`;
  document.addEventListener('click',e=>{ const a=e.target.closest('.wk'); if(!a) return; e.stopPropagation(); if(a.dataset.w){ const o=get(); if(navigator.onLine){ if(o[a.dataset.w]){ delete o[a.dataset.w]; put(o); } } else { e.preventDefault(); o[a.dataset.w]=a.dataset.l; put(o); const s=a.querySelector('small'); if(s) s.textContent='Kept for when you land'; } } },true);
  const list=()=>{ const o=get(), L=Object.entries(o); return `<p>${navigator.onLine?'Tap to read. They leave the list once you have opened them.':'You are offline. They will be here when you land.'}</p>`+L.map(([p,l])=>`<a class="wk" href="${U(p)}" target="_blank" rel="noopener" data-w="${p}" data-l="${l}">${l}<small>en.wikipedia.org</small></a>`).join(''); };
  return {link,list,count:()=>Object.keys(get()).length}; })();
// The phone's own Back button: one step back in the game. Only a second press in a row leaves it
(()=>{ let on=false, armed=0; const push=()=>{ try{ history.pushState({g:1},''); on=true; }catch(e){} }; addEventListener('pointerdown',()=>{ if(!on) push(); },true);
  addEventListener('popstate',()=>{ on=false; const vis=q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent!==null&&!e.disabled), b=vis('[data-shut]')||vis('#panel [data-back]')||(!vis('#dlg')&&!vis('#panel')&&vis('.scene .back')); if(b){ push(); b.click(); return; } const t=document.querySelector('#title'), home=t?!t.hidden:!!document.querySelector('.title'); if((home&&!vis('#panel')&&!vis('#dlg'))||Date.now()-armed<2600){ history.back(); return; } armed=Date.now(); push(); if(typeof toast==='function') toast('Everything is saved. Press Back again to leave'); }); })();
const Off=(()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms)); let state={k:'check'}, running=null;
  const can='serviceWorker' in navigator&&'caches' in window;
  async function savedVersions(a){ const out=[]; for(const k of (await caches.keys()).filter(k=>k.startsWith(a.pre))) if((await (await caches.open(k)).keys()).length>=a.min) out.push(k); return out; }
  async function serverVersion(a){ if(!navigator.onLine) return null; try{ const r=await fetch(a.p+'sw.js?t='+Date.now(),{cache:'no-store'}); if(!r.ok) return null; const m=(await r.text()).match(/V='([^']+)'/); return m&&m[1]; }catch(e){ return null; } }
  async function one(a){ const want=await serverVersion(a); let have=await savedVersions(a); if(want===null) return have.length>0; const start=async()=>{ const r=await navigator.serviceWorker.register(a.p+'sw.js',{scope:a.p}); r.update().catch(()=>{}); return r; };
    let reg=await start(); if(have.includes(want)) return true; for(let i=1;i<=240;i++){ await wait(250); have=await savedVersions(a); if(have.includes(want)) return true; if(i%8===0&&!reg.installing&&!reg.waiting) try{ reg=await start(); }catch(e){} } return have.length>0; } // a dropped download is retried every 2 s
  async function save(){ if(running) return running; return running=(async()=>{ if(!can){ set('none'); return; } set('busy'); let ok=false; try{ ok=await one(APP); }catch(e){ try{ ok=(await savedVersions(APP)).length>0; }catch(_){} } if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); set(ok?'ok':'part'); })().finally(()=>{ running=null; }); }
  function set(k){ state={k}; const l=document.querySelector('#offl'); if(l) l.innerHTML=line(); }
  // One line on the first page
  function line(){ return {check:'',busy:'Saving for offline…',ok:'✓ Works offline',part:'<button class="lk offb">Not offline yet. Tap to try again</button>',none:''}[state.k]; }
  document.addEventListener('click',e=>{ if(e.target.closest('.offb')) save(); }); addEventListener('online',()=>{ if(state.k!=='ok') save(); });
  return {line,save,get state(){ return state; }};
})();
