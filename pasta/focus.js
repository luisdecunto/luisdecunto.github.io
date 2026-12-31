'use strict';
// One layer at a time: what is covered cannot be reached, and with a keyboard you are always where the game is
let kbd=false, lastKey='', layerNow=''; addEventListener('keydown',()=>{ kbd=true; },true); addEventListener('pointerdown',()=>{ kbd=false; },true);
// How a button is recognised after its page has been painted again
const keyOf=e=>e&&e.id?'#'+e.id:e&&e.dataset?JSON.stringify(Object.entries(e.dataset).filter(([k])=>k!=='ok')):'';
const mainBtn=()=>$('#panel .kbig')||$('#panel .btn.pri:not(:disabled)');
const onTop=()=>stale?'stale':$('.tripw')?'win':!$('#dlg').hidden?'dlg':!$('#title').hidden?'title':!$('#panel').hidden?'panel':'stage';
function layer(){ const top=onTop(); for(const id of ['stage','panel','dlg','title']) $('#'+id).inert=id!==top; if(top==='win'){ layerNow=top; return; } const box=$('#'+top); if(!box) return;
  if(top==='panel') box.querySelectorAll('button').forEach(b=>{ if(b.matches('.sel,.on')) b.setAttribute('aria-pressed','true'); });
  const a=document.activeElement, here=a&&a!==document.body&&a!==box&&box.contains(a), fresh=top!==layerNow; layerNow=top; if(here&&!fresh) return; if(top==='stage'){ if(a&&a!==document.body) a.blur(); return; }
  if(!kbd){ if(!here) box.focus({preventScroll:true}); return; }
  const L=[...box.querySelectorAll('button:not(:disabled),input,textarea,a[href],summary')], back=!fresh&&lastKey?L.find(e=>keyOf(e)===lastKey):null; const e=back||(top==='dlg'?$('#dopts button'):top==='panel'?mainBtn():L[0])||L.find(e=>!e.matches('.lookc,[data-back]')&&e.tagName==='BUTTON'); (e||box).focus({preventScroll:!e}); }
for(const id of ['panel','dlg','title']){ const e=$('#'+id); e.tabIndex=-1; e.setAttribute('role',id==='title'?'region':'dialog'); new MutationObserver(layer).observe(e,{attributes:true,attributeFilter:['hidden'],childList:true}); }
new MutationObserver(layer).observe($('#dopts'),{childList:true}); new MutationObserver(layer).observe($('#app'),{childList:true}); $('#dtext').setAttribute('aria-live','polite'); $('#toast').setAttribute('role','status'); $('#dlg').setAttribute('aria-labelledby','dname'); $('#goal').tabIndex=0; $('#world').setAttribute('role','img'); $('#world').setAttribute('aria-label','The town, seen from above');
$('#panel').addEventListener('focusin',e=>{ if(e.target!==$('#panel')) lastKey=keyOf(e.target); });
// The world is out of reach while somebody talks, but a tap next to the words still goes on
// except on the small signs in the corner: those do what they say, and the talk waits
const signAt=e=>[...$(!$('#title').hidden?'#title':!$('#panel').hidden?'#panel':'#stage').querySelectorAll('.lookc,.lng button')].find(b=>{ const r=b.getBoundingClientRect(); return r.width&&e.clientX>r.left-6&&e.clientX<r.right+6&&e.clientY>r.top-8&&e.clientY<r.bottom+8; });
let signHit=null;
$('#app').addEventListener('pointerdown',e=>{ signHit=null; if(e.target!==$('#app')||$('#dlg').hidden) return; signHit=signAt(e)||'next'; });
$('#app').addEventListener('click',e=>{ const b=signHit; signHit=null; if(!b||e.target!==$('#app')) return; if(b==='next'){ if(!$('#dlg').hidden&&dlgNext) dlgNext(); return; } if(b.id==='wset'){ if(S&&$('#panel').hidden&&!$('#dlg').hidden) quickSettings(); } else b.click(); });
// Enter and Space do the one thing to do, exactly once. Pots that need a hand on them get it for as long as the key is down
let held=null; const HAND='#lad,#whk,#cut', press=(b,t)=>b.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:99}));
addEventListener('keydown',e=>{ if(!['Enter',' '].includes(e.key)||e.target.matches('input,textarea')) return; const top=onTop(); if(e.repeat){ if(top==='panel'&&$('#panel .kbig')) e.preventDefault(); return; }
  if(top==='stage'){ if(e.target.id==='goal'){ e.preventDefault(); e.stopImmediatePropagation(); e.target.click(); } return; }
  if(top==='panel'){ const k=$('#panel .kbig'), own=e.target.matches('button,a,summary')&&!e.target.matches('.kbig'); if(k&&!own){ e.preventDefault(); e.stopImmediatePropagation(); if(k.matches(HAND)){ held=k; press(k,'pointerdown'); } else k.click(); return; } if(e.target.matches('button,a,summary')) return; const b=mainBtn(); e.preventDefault(); e.stopImmediatePropagation(); if(b) b.click(); return; }
  if(top==='dlg'&&!e.target.matches('button')){ e.preventDefault(); e.stopImmediatePropagation(); if(dlgNext) dlgNext(); } },true);
addEventListener('keyup',e=>{ if(held&&['Enter',' '].includes(e.key)){ press(held,'pointerup'); held=null; e.preventDefault(); } },true);
addEventListener('keydown',e=>{ const top=onTop(); if(e.key==='Escape'&&top==='panel'){ const b=$('#panel [data-back]'); if(b){ e.preventDefault(); e.stopImmediatePropagation(); b.click(); } } else if(top!=='stage'&&top!=='win'&&/^Arrow/.test(e.key)&&!e.target.matches('input,textarea')) e.stopImmediatePropagation(); },true);
layer();
