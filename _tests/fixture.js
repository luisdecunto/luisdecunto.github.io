// A prepared journey: FX({short,won,seen,at,money,...})
window.FX=o=>{ o=Object.assign({short:1,won:[],seen:[0],at:0,money:100,dishes:['Trofie','Agnolotti','Conchigliette','Fileja'],lv:12},o); S=newState(); S.short=o.short; setTrip(); Object.assign(S,{name:'Test',face:1,seed:4242,rival:{n:'Ada'},from:'Lazio',goal:{},visited:{}}); for(const g of GOALS) S.goal[g.k]=1; Object.assign(S.flags,{pie:1,jtut:1,cls:1,oblit:1,home:1}); for(const n of o.dishes) learnDish(byName(n),o.lv); S.badges=o.won.slice(); for(const k of [...o.seen,...o.won,o.at]) S.visited[k]=1; S.money=o.money; S.map='t'+o.at; const e=getMap(S.map,S.seed).entry.n; S.x=e[0]; S.y=e[1]; $('#title').hidden=true; start(); save(); };
window.wait_=ms=>new Promise(r=>setTimeout(r,ms));
// Tap through whatever is said until f() is true. pick: what to do with a question, by its text
window.until=async(f,pick,ms)=>{ const t0=Date.now(); while(Date.now()-t0<(ms||8000)){ if(f()) return true; if(!$('#dlg').hidden){ const o=[...$('#dopts').children]; if(o.length){ const k=pick?pick($('#dtext').innerText,o.map(b=>b.innerText)):0; o[k||0].click(); } else dlgNext&&dlgNext(); } await wait_(15); } return !!f(); };
window.RAIN=0;
