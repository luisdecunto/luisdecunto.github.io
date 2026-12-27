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
// ---------- Cooking ----------
function cookState(sp,c){ const [t,w]=SP[sp].cook; return c<t?'raw':c<t+w?'dente':'over'; }
const COOK = { raw:{n:'Raw',a:.9,d:1.15}, dente:{n:'Al dente',a:1.3,d:1}, over:{n:'Overcooked',a:.8,d:.75} };
// ---------- Battle ----------
function fresh(){ return {cook:0,b:{a:0,d:0,s:0},cd:{},stuck:0,sleep:0}; }
const bm=n=>n>=0?(2+n)/2:2/(2-n);
class Battle{
  constructor(pt,et,o){ o=o||{}; this.side=[{team:pt,i:pt.findIndex(m=>m.hp>0),v:fresh()},{team:et,i:0,v:fresh()}];
    this.o=o; this.wild=!!o.wild; this.hard=!!o.hard; this.phase='choose'; this.result=null; this.ev=[]; this.part=new Set([this.side[0].i]); this.runs=0; this.turnN=0; this.pots=o.pots||0; this.xpGot={}; }
  act(s){ const S=this.side[s]; return S.team[S.i]; }
  nm(s){ const m=this.act(s); return (s?'Their ':'')+(m.nick||SP[m.sp].n); }
  snap(s){ const m=this.act(s),v=this.side[s].v; return {sp:m.sp,gold:m.gold,lv:m.lv,hp:m.hp,max:stat(m,0),cook:v.cook,st:m.st,name:m.nick||SP[m.sp].n}; }
  say(s){ this.ev.push({t:'msg',s}); }
  up(s,k,x){ this.ev.push(Object.assign({t:k||'upd',side:s,snap:this.snap(s)},x||{})); }
  speed(s){ const m=this.act(s),v=this.side[s].v; return stat(m,3)*bm(v.b.s)*(m.st==='stuck'?.5:1); }
  usable(s){ const v=this.side[s].v,m=this.act(s); const u=m.mv.filter(id=>!(v.cd[id]>0)); return u.length?u:['flop']; }
  dmg(s,id,rnd){ const mvv=M[id],a=this.act(s),d=this.act(1-s),av=this.side[s].v,dv=this.side[1-s].v;
    const at=SP[a.sp],dt=SP[d.sp]; let e=eff(mvv.t,dt.types);
    const A=stat(a,1)*bm(av.b.a)*COOK[cookState(a.sp,av.cook)].a*(a.st==='burn'?.8:1), D=stat(d,2)*bm(dv.b.d)*COOK[cookState(d.sp,dv.cook)].d;
    let x=((2*a.lv/5+2)*mvv.p*A/D)/50+2;
    if(at.types.includes(mvv.t)) x*=1.3*(at.trait==='rigata'?1.15:1);
    if(e>1&&dt.trait==='ripiena') x*=.75;
    x*=e; let crit=false;
    if(rnd){ crit=chance(at.trait==='torta'?15:5); if(crit)x*=1.5; x*=.88+R.f()*.12; } else x*=.94*(mvv.multi?3.2:1);
    if(this.o.atk&&s===1) x*=this.o.atk;
    return {x:Math.max(1,Math.floor(x)),e,crit}; }
  setSt(s,st,src){ const m=this.act(s); if(m.hp<=0||m.st) return false;
    if(SP[m.sp].trait==='fresca'){ if(src) this.say(`${this.nm(s)} is too fresh for that.`); return false; }
    m.st=st; if(st==='sleep') this.side[s].v.sleep=ri(1,3); if(st==='stuck') this.side[s].v.stuck=ri(3,4);
    this.up(s,'status'); this.say(`${this.nm(s)} is ${STATUS[st].n.toLowerCase()}.`); return true; }
  hurt(s,n){ const m=this.act(s); m.hp=Math.max(0,m.hp-n); }
  useMove(s,id){ const m=this.act(s),v=this.side[s].v,o=1-s,mvv=M[id]; if(m.hp<=0) return;
    if(m.st==='sleep'){ if(v.sleep===undefined||v.sleep<=0){ m.st=null; this.up(s); this.say(`${this.nm(s)} is remembered, just in time.`); } else { v.sleep--; this.say(`${this.nm(s)} is forgotten on the stove.`); return; } }
    if(m.st==='stuck'&&chance(20)){ this.say(`${this.nm(s)} is stuck to the pan.`); return; }
    if(mvv.cd) v.cd[id]=mvv.cd+1;
    this.say(`${this.nm(s)}: ${mvv.n}.`);
    const fx=mvv.fx, d=this.act(o), foeTarget=mvv.p>0||fx.foe||fx.st;
    if(foeTarget&&d.hp<=0) return;
    if(foeTarget){ if(!chance(mvv.a)){ this.up(s,'miss',{type:mvv.t}); this.say('Nobody noticed.'); return; }
      if(SP[d.sp].trait==='liscia'&&chance(10)){ this.up(s,'miss',{type:mvv.t}); this.say(`${this.nm(o)} loses nobody.`); return; } }
    if(mvv.p>0){ const n=fx.multi?pickR([2,2,3,3,4,5]):1; let tot=0,r,h=0;
      for(let k=0;k<n&&d.hp>0;k++){ r=this.dmg(s,id,true); const before=d.hp; this.hurt(o,r.x); tot+=before-d.hp; h++; this.up(o,'hit',{type:mvv.t,crit:r.crit,e:r.e,dmg:r.x}); if(r.crit) this.say('Perfect timing.'); }
      if(n>1) this.say(`${h} times.`);
      if(r.e>1) this.say("It covers the other flavour completely."); else if(r.e<1) this.say('The other flavour is stronger.');
      if(fx.drain&&tot){ m.hp=Math.min(stat(m,0),m.hp+Math.ceil(tot*fx.drain)); this.up(s,'heal'); }
      if(fx.recoil&&tot){ this.hurt(s,Math.max(1,Math.floor(tot*fx.recoil))); this.up(s); this.say(`${this.nm(s)} is getting heavy.`); }
      if(d.hp>0&&SP[m.sp].trait==='lunga'&&!d.st&&chance(15)) this.setSt(o,'stuck');
    } else this.up(s,'buff',{type:mvv.t});
    const alive=d.hp>0;
    if(alive&&fx.st&&chance(fx.ch)) { if(!this.setSt(o,fx.st,!mvv.p)&&!mvv.p&&d.st) this.say('Nothing changes.'); }
    if(alive&&fx.cook){ this.side[o].v.cook+=fx.cook; this.up(o); this.say(`${this.nm(o)} is cooking faster.`); }
    if(alive&&fx.foe&&(!fx.ch||chance(fx.ch))) this.boost(o,fx.foe);
    if(fx.self) this.boost(s,fx.self);
    if(fx.selfcook){ v.cook+=fx.selfcook; this.up(s); }
    if(fx.rinse){ v.cook=0; m.st=null; this.up(s); this.say(`${this.nm(s)} is raw again.`); }
    if(fx.heal){ m.hp=Math.min(stat(m,0),m.hp+Math.floor(stat(m,0)*fx.heal)); this.up(s,'heal'); this.say(`${this.nm(s)} wins the guests back.`); }
  }
  boost(s,b){ const v=this.side[s].v; for(const k in b){ const o=v.b[k]; v.b[k]=clamp(o+b[k],-4,4); const N={a:'flavour',d:'body',s:'speed'}[k];
      this.say(v.b[k]===o?`${this.nm(s)}'s ${N} won't change.`:`${this.nm(s)}'s ${N} ${b[k]>0?'rose':'fell'}${Math.abs(b[k])>1?' sharply':''}.`); } }
  faint(s){ const m=this.act(s); if(m.hp>0) return false; m.st=null; this.up(s,'faint'); this.say(`${this.nm(s)} is finished. Nobody wants more.`); return true; }
  aiMove(s){ const us=this.usable(s),d=this.act(1-s),m=this.act(s),v=this.side[s].v; let best=null,bs=-1;
    for(const id of us){ const w=M[id],fx=w.fx; let sc;
      if(w.p){ const r=this.dmg(s,id,false); sc=Math.min(1.1,r.x/d.hp)*100*w.a/100; if(fx.st&&!d.st) sc+=6; }
      else { sc=8; const hp=m.hp/stat(m,0); if(fx.heal&&!fx.rinse) sc=hp<.45?75:2; if(fx.rinse) sc=cookState(m.sp,v.cook)==='over'?60:4;
        if(fx.st) sc=d.st||SP[d.sp].trait==='fresca'?0:38; if(fx.self) sc=(v.b.a+v.b.d<2&&hp>.6)?30:3; if(fx.selfcook) sc=cookState(m.sp,v.cook)==='raw'?26:0; if(fx.foe) sc=this.side[1-s].v.b.a>-1?20:3; }
      sc*=(this.wild?.4+R.f()*.6:this.hard?.92+R.f()*.08:.75+R.f()*.25);
      if(sc>bs){bs=sc;best=id;} }
    return best; }
  aiSwitch(s){ // hard mode: swap out badly overcooked or badly matched pasta
    if(this.wild||!this.hard||this.act(s).st==='stuck'||!chance(45)) return -1; const S=this.side[s],m=this.act(s),d=this.act(1-s);
    const bad=cookState(m.sp,S.v.cook)==='over'||SP[d.sp].types.some(t=>eff(t,SP[m.sp].types)>1)&&!m.mv.some(i=>M[i].p&&eff(M[i].t,SP[d.sp].types)>1);
    if(!bad||m.hp<stat(m,0)*.3) return -1; let b=-1,bs=0;
    S.team.forEach((x,i)=>{ if(i===S.i||x.hp<=0) return; const sc=Math.max(...x.mv.map(k=>M[k].p?eff(M[k].t,SP[d.sp].types):0))/Math.max(...SP[d.sp].types.map(t=>eff(t,SP[x.sp].types))); if(sc>bs){bs=sc;b=i;} });
    return bs>1?b:-1; }
  swap(s,i){ const S=this.side[s]; S.i=i; S.v=fresh(); const m=this.act(s); if(m.st==='sleep') S.v.sleep=ri(1,2); if(m.st==='stuck') m.st=null; if(s===0) this.part.add(i); this.up(s,'enter');
    this.say(s?`${this.o.who||'They'} ${this.o.who?'puts':'put'} ${SP[m.sp].n} on the table.`:`You put ${m.nick||SP[m.sp].n} on the table.`); }
  // a: {k:'move',id} | {k:'switch',i} | {k:'item',...,fn} | {k:'catch',v} | {k:'run'}
  turn(a){ this.ev=[]; if(this.phase!=='choose') return this.ev; this.turnN++;
    if(a.k==='run'){ if(!this.wild){ this.say("You can't leave the table now."); this.turnN--; return this.ev; }
      this.runs++; if(this.speed(0)*(1+this.runs*.4)>=this.speed(1)*.8||chance(35+this.runs*20)){ this.say('You say thank you and walk on.'); this.end('run'); return this.ev; } this.say("They insist that you stay."); }
    if(a.k==='switch'){ if(this.act(0).st==='stuck'&&this.act(0).hp>0){ this.say(`${this.nm(0)} is stuck to the pan and can't be taken off.`); this.turnN--; return this.ev; } this.swap(0,a.i); }
    if(a.k==='item') a.fn(this);
    if(a.k==='catch'){ if(this.tryCatch(a.v)) return this.ev; }
    let em=null; const sw=this.aiSwitch(1), e=this.act(1);
    if(sw>=0) this.swap(1,sw);
    else if(this.pots>0&&e.hp<stat(e,0)*.3){ this.pots--; e.hp=Math.min(stat(e,0),e.hp+Math.floor(stat(e,0)*.6)); e.st=null; this.up(1,'heal'); this.say(`${this.o.who} brings out a parmigiana.`); }
    else em=this.aiMove(1);
    const order=[]; if(a.k==='move') order.push([0,a.id]); if(em) order.push([1,em]);
    if(order.length===2){ const p0=M[a.id].fx.prio||0,p1=M[em].fx.prio||0,s0=this.speed(0),s1=this.speed(1); if(p1>p0||(p0===p1&&(s1>s0||(s1===s0&&chance(50))))) order.reverse(); }
    for(const [s,id] of order){ if(this.act(s).hp>0) this.useMove(s,id); if(this.act(0).hp<=0||this.act(1).hp<=0) break; }
    this.endTurn(); return this.ev; }
  endTurn(){
    for(const s of [0,1]){ const m=this.act(s),v=this.side[s].v; if(m.hp<=0) continue; const mx=stat(m,0);
      for(const k in v.cd) if(v.cd[k]>0) v.cd[k]--;
      if(m.st==='burn'){ this.hurt(s,Math.max(1,Math.floor(mx/14))); this.up(s); this.say(`${this.nm(s)} is burning.`); }
      if(m.hp>0&&SP[m.sp].trait==='cava'&&m.hp<mx){ m.hp=Math.min(mx,m.hp+Math.max(1,Math.floor(mx/18))); this.up(s,'heal'); }
      if(m.st==='stuck'&&--v.stuck<=0){ m.st=null; this.say(`${this.nm(s)} came unstuck.`); }
      const b=cookState(m.sp,v.cook); v.cook+=m.st==='soggy'?2:1; const n=cookState(m.sp,v.cook); this.up(s);
      if(m.hp>0&&b!==n) this.say(n==='dente'?`${this.nm(s)} is al dente.`:`${this.nm(s)} is overcooked.`); }
    this.resolve(); }
  resolve(){ const ef=this.faint(1), pf=this.faint(0);
    if(ef) this.award();
    const pl=this.side[0].team.some(m=>m.hp>0), el=this.side[1].team.some(m=>m.hp>0);
    if(!pl){ this.end('lose'); return; }
    if(!el){ this.end('win'); return; }
    if(ef){ const S=this.side[1]; let n=S.team.findIndex(m=>m.hp>0);
      if(this.hard){ let bs=-1; S.team.forEach((x,i)=>{ if(x.hp<=0) return; const sc=Math.max(...x.mv.map(k=>M[k].p?eff(M[k].t,SP[this.act(0).sp].types):0)); if(sc>bs){bs=sc;n=i;} }); }
      this.swap(1,n); this.part=new Set([this.side[0].i]); }
    if(pf) this.phase='force'; }
  force(i){ this.ev=[]; this.swap(0,i); this.phase='choose'; return this.ev; }
  award(){ const x=Math.floor(xpYield(this.act(1),!this.wild)*(this.o.xp||1)), T=this.side[0].team;
    T.forEach((m,i)=>{ if(m.hp<=0||m.lv>=100) return; const fl=this.act(1).lv, k=clamp(Math.pow((2*fl+10)/(fl+m.lv+10),3.2),.2,1.7), g=Math.max(1,Math.floor(x*k*(this.part.has(i)?1:.6))), r=gainXp(m,g), n=m.nick||SP[m.sp].n;
      if(this.part.has(i)) this.say(`${n}: +${g} practice.`);
      if(m.lv>r.from){ if(i===this.side[0].i) this.up(0,'level'); this.say(`You cook ${n} better now. Level ${m.lv}.`); }
      for(const id of r.learned) this.say(`A new step for ${n}: ${M[id].n}.`+(m.mv.includes(id)?'':' (choose it in Menu)')); }); }
  catchRate(v){ const m=this.act(1),s=SP[m.sp],mx=stat(m,0); let r=(s.legend?10:s.stage===0?48:s.stage===1?34:24)*v*(1.5-1.1*m.hp/mx);
    if(m.st) r*=m.st==='sleep'?1.6:1.3; if(cookState(m.sp,this.side[1].v.cook)==='dente') r*=1.5; return clamp(r,2,100); }
  tryCatch(v){ const p=this.catchRate(v)/100, q=Math.pow(p,1/3); let n=0; while(n<3&&R.f()<q) n++;
    this.ev.push({t:'fork',n}); if(n===3){ this.say(`You understand it now. You can cook ${SP[this.act(1).sp].n}.`); this.end('caught'); return true; }
    this.say(['Not quite. What is in it?','You almost have it.','Very close. A herb, perhaps.'][n]); return false; }
  end(r){ this.phase='over'; this.result=r; }
}
if (typeof module!=='undefined') module.exports={rng,R,ri,chance,pickR,clamp,xpFor,makeMon,known,bestMoves,stat,heal,gainXp,canEvolve,evolve,cookState,COOK,Battle};
