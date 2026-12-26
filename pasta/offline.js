'use strict';
// Saves both games on the device. Opening either one is enough; the button shows the state and retries.
const Off=(()=>{
  const APPS=[{n:'Al Dente',p:'/pasta/',pre:'aldente-',min:15},{n:'Quanto basta',p:'/quantobasta/',pre:'quantobasta-',min:14}], other=APPS.find(a=>!location.pathname.startsWith(a.p));
  const wait=ms=>new Promise(r=>setTimeout(r,ms)); let state={k:'check',done:[]}, running=null;
  const can='serviceWorker' in navigator&&'caches' in window;
  async function savedVersions(a){ const out=[]; for(const k of (await caches.keys()).filter(k=>k.startsWith(a.pre))) if((await (await caches.open(k)).keys()).length>=a.min) out.push(k); return out; }
  async function serverVersion(a){ if(!navigator.onLine) return null; try{ const r=await fetch(a.p+'sw.js?t='+Date.now(),{cache:'no-store'}); if(!r.ok) return null; const m=(await r.text()).match(/V='([^']+)'/); return m&&m[1]; }catch(e){ return null; } }
  async function one(a){ const want=await serverVersion(a); let have=await savedVersions(a); if(want===null) return have.length>0; const start=async()=>{ const r=await navigator.serviceWorker.register(a.p+'sw.js',{scope:a.p}); r.update().catch(()=>{}); return r; };
    let reg=await start(); if(have.includes(want)) return true; for(let i=1;i<=240;i++){ await wait(250); have=await savedVersions(a); if(have.includes(want)) return true; if(i%8===0&&!reg.installing&&!reg.waiting) try{ reg=await start(); }catch(e){} } return have.length>0; } // a dropped download is retried every 2 s
  async function save(){ if(running) return running; return running=(async()=>{ if(!can){ set('none',[]); return; } set('busy',[]); const done=[]; await Promise.all(APPS.map(async a=>{ let ok=false; try{ ok=await one(a); }catch(e){ try{ ok=(await savedVersions(a)).length>0; }catch(_){} } if(ok) done.push(a.n); set('busy',done); })); if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); set(done.length===APPS.length?'ok':'part',done); })().finally(()=>{ running=null; }); }
  function set(k,done){ state={k,done:done.slice()}; const e=document.querySelector('#off'); if(e) e.innerHTML=html(); }
  function html(){ const s=state, T={check:['Checking what is saved',''],busy:['Saving both games',`${s.done.length} of ${APPS.length} done. You can keep playing`],ok:['✓ Both games are saved on this phone','They work without internet. Tap to check for updates'],part:['Save both games on this phone',(s.done.length?`Only ${s.done[0]} is saved. `:'')+(navigator.onLine?'Tap to try again':'Connect to the internet, then tap')],none:['This browser cannot save the games','Try Chrome or Brave, not in a private tab']}[s.k];
    return `<button class="btn offb ${s.k}" ${s.k==='busy'||s.k==='check'||s.k==='none'?'disabled':''}>${T[0]}${T[1]?`<small>${T[1]}</small>`:''}</button>${other?`<a class="btn offa" href="${other.p}">Open ${other.n}</a>`:''}`; }
  document.addEventListener('click',e=>{ if(e.target.closest('.offb')) save(); }); addEventListener('online',()=>{ if(state.k!=='ok') save(); });
  return {html,save,get state(){ return state; }};
})();
