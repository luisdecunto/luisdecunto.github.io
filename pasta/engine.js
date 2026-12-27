'use strict';
if (typeof module!=='undefined') Object.assign(globalThis, require('./data.js'));
// ---------- RNG ----------
function rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
const R = { f:Math.random };
const ri=(a,b)=>a+Math.floor(R.f()*(b-a+1)), chance=p=>R.f()*100<p, pickR=(a,f)=>a[Math.floor((f||R.f)()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- Monsters ----------
const xpFor = l => Math.floor(.8*l*l*l);
function makeMon(sp,lv,o){ o=o||{};
  const m={sp,lv,xp:xpFor(lv),iv:[0,0,0,0].map(()=>o.iv!==undefined?o.iv:ri(0,15)),plus:[0,0,0,0],mv:[],st:null,gold:!!o.gold};
  m.mv=bestMoves(m); m.hp=stat(m,0); return m; }
function known(m){ return SP[m.sp].learn.filter(x=>x[0]<=m.lv).map(x=>x[1]); }
function bestMoves(m){ const k=known(m); if(k.length<=4) return k.slice();
  const s=SP[m.sp], sc=id=>{const v=M[id]; let x=v.p*(s.types.includes(v.t)?1.3:1)/(1+v.cd*.35); if(v.multi)x*=3; if(!v.p)x=48; return x;};
  const basic=k.filter(i=>M[i].cd===0&&s.types.includes(M[i].t)).sort((a,b)=>sc(b)-sc(a))[0]||k[0];
  return [basic,...k.filter(i=>i!==basic).sort((a,b)=>sc(b)-sc(a)).slice(0,3)]; }
function stat(m,i){ const b=SP[m.sp].b[i], c=(2*b+m.iv[i]*1.2+(m.gold?12:0))*m.lv/100;
  return Math.floor(i===0?c+m.lv+10:c+5)+(m.plus[i]||0)*3; }
const xpYield=(m,tr)=>Math.floor(SP[m.sp].xp*m.lv/6.2*(tr?1.5:1));
function heal(m){ m.hp=stat(m,0); m.st=null; }
// gain xp; returns {levels, learned}
function gainXp(m,x){ const out={from:m.lv,learned:[]}; if(m.lv>=100) return out; m.xp+=x;
  while(m.lv<100&&m.xp>=xpFor(m.lv+1)){ const o=stat(m,0); m.lv++; if(m.hp>0) m.hp+=stat(m,0)-o;
    for(const [l,id] of SP[m.sp].learn) if(l===m.lv&&!m.mv.includes(id)){ out.learned.push(id); if(m.mv.length<4) m.mv.push(id); } }
  return out; }
function canEvolve(m){ const e=SP[m.sp].evo; return e&&m.lv>=e[0]?e[1]:null; }
function evolve(m,to){ const o=stat(m,0); m.sp=to; m.hp=m.hp>0?m.hp+stat(m,0)-o:0; const k=known(m); m.mv=m.mv.filter(x=>k.includes(x));
  for(const id of k.slice().reverse()) if(m.mv.length<4&&!m.mv.includes(id)) m.mv.push(id); }
if (typeof module!=='undefined') module.exports={rng,R,ri,chance,pickR,clamp,xpFor,makeMon,known,bestMoves,stat,heal,gainXp,canEvolve,evolve};
