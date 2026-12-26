'use strict';
// ---------- Boot ----------
addEventListener('resize',()=>{ if(!S||!S.run||S.home||busy||!$('#dlg').hidden) return; if(S.run.phase==='map') mapView(); else if(S.run.phase==='region'&&$('#region')) regionView(); });
(async()=>{ S=load(); for(const u of [S.run,S.other]) if(u){ let m=0; for(const c of [...u.pan,...(u.table?[...u.table.hand,...u.table.deck,...u.table.disc]:[])]) m=Math.max(m,c.u); uid=Math.max(uid,m+1); if(!u.menu) u.menu=suggestMenu(u); } S.home=!S.run||!S.run.table; show();
  if('serviceWorker' in navigator&&navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(!MG&&!busy) location.reload(); }); Off.save(); })();
