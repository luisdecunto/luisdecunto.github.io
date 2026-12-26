'use strict';
if (typeof module!=='undefined') Object.assign(globalThis, require('./data.js'));
const R={f:Math.random};
const ri=(a,b)=>a+Math.floor(R.f()*(b-a+1)), pickR=a=>a[Math.floor(R.f()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DIRS=[[0,1],[0,-1],[-1,0],[1,0]];
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=ri(0,i); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const isP=k=>!!PASTA[k], cardName=k=>isP(k)?PASTA[k][0]:ING[k][0];
let uid=1; const card=(k,dop)=>({k,dop:dop?1:0,u:uid++});
// ---------- A walk (one run) ----------
const HEARTS=3, MAXC=5, STEPS=5; // table, road, table, road, chef
function newRun(p,level){ const P=PANTRY[p], pan=[]; for(const k in P.c) for(let i=0;i<P.c[k];i++) pan.push(card(k)); const run={p,level:level||0,reg:0,step:0,tables:0,hearts:HEARTS,money:6,pan,rec:P.rec.slice(),mast:{},comp:[],dishes:0,pages:[],loop:0,opts:null,table:null,phase:'map',best:0}; makeOpts(run); return run; }
const target=run=>{ const t=run.tables; return 5*Math.round(TUNE.base*Math.pow(TUNE.grow,t)*(1+t*TUNE.lin)*(1+.08*run.level)/5); };
const TUNE={base:80,grow:1.03,lin:.07,chef:1.12,big:1.28};
function makeOpts(run){ const G=REGIONS[run.reg], s=run.step; run.phase='map';
  if(s===4) run.opts=[{t:'chef'}]; else if(s%2===0){ const g=shuffle([0,1,2]); run.opts=[{t:'table',g:g[0]},{t:'table',g:g[1],big:1}]; }
  else { const o=shuffle(['road','game']); run.opts=s===1?[{t:'market'},{t:o[0]}]:[{t:o[0]},{t:R.f()<.6?'market':o[1]}]; for(const q of run.opts){ if(q.t==='road'){ const ok=EVENTS.map((e,i)=>i).filter(i=>(!EVENTS[i].reg||run.reg>=EVENTS[i].reg-1)&&!(run.seenE||[]).includes(i)&&!(EVENTS[i].o.some(z=>typeof z[2].comp==='string'&&run.comp.includes(z[2].comp)))); q.e=ok.length?pickR(ok):ri(3,EVENTS.length-1); } if(q.t==='game') q.k=pickR([0,2,4,5,7,8,'q']); if(q.t==='market') q.shop=makeShop(run); } } }
function advance(run){ if(++run.step>=STEPS){ run.step=0; if(++run.reg>=REGIONS.length){ run.reg=0; run.loop++; } } makeOpts(run); }
const has=(run,c)=>run.comp.includes(c);
const tableTarget=(run,opt)=>{ const chef=opt.t==='chef', rule=chef?REGIONS[run.reg].chef.rule:null, Q=rule?RULES[rule]:{}; let t=target(run)*(chef?TUNE.chef*(Q.plates===3?.8:Q.plates===5?1.25:rule==="proper"?.9:1):opt.big?TUNE.big:1); t=5*Math.round(t/5); return t; };
function startTable(run,opt){ const chef=opt.t==='chef', G=REGIONS[run.reg], rule=chef?G.chef.rule:null, Q=rule?RULES[rule]:{}; let plates=Q.plates||4, swaps=Q.swaps!==undefined?Q.swaps:3, hand=Q.hand||8; for(const c of run.comp){ plates+=COMP[c].plates||0; swaps+=COMP[c].swaps||0; hand+=COMP[c].hand||0; }
  const t=tableTarget(run,opt);
  run.table={chef,big:!!opt.big,g:opt.g,rule,target:t,pts:0,plates,swaps,size:hand,max:Q.max||6,swapped:0,served:0,used:{},hand:[],deck:shuffle(run.pan.map(c=>({k:c.k,dop:c.dop,u:c.u}))),disc:[]}; run.phase='table'; draw(run); return run.table; }
function draw(run){ const T=run.table; while(T.hand.length<T.size){ if(!T.deck.length){ if(!T.disc.length) break; T.deck=shuffle(T.disc); T.disc=[]; } T.hand.push(T.deck.pop()); }
  if(!T.hand.some(c=>isP(c.k))){ let i=T.deck.findIndex(c=>isP(c.k)), src=T.deck; if(i<0){ src=T.disc; i=src.findIndex(c=>isP(c.k)); } if(i>=0){ const c=src.splice(i,1)[0]; src.unshift(T.hand.pop()); T.hand.push(c); } } sortHand(T.hand); }
const ORD=[...Object.keys(PASTA),...Object.keys(ING)]; const sortHand=h=>h.sort((a,b)=>ORD.indexOf(a.k)-ORD.indexOf(b.k)||b.dop-a.dop);
const mastery=(run,id)=>(run.mast[id]||0)*(has(run,'engine')?2:1);
// What would these cards be worth? Returns {r, p, use, pts, parts:[label, text]} or null without pasta.
function evalDish(run,cards,real){ const T=run.table, ps=cards.filter(c=>isP(c.k)); if(!ps.length) return null; const ing=cards.filter(c=>!isP(c.k)); let best=null;
  for(const id of run.rec){ const m=matchRec(RID[id],ps,ing); if(!m) continue; const s=score(run,RID[id],m,real); if(!best||s.pts>best.pts) best=s; }
  return best||score(run,null,{p:ps[0],use:ing},real); }
function matchRec(r,ps,ing){ const pool=ing.slice().sort((a,b)=>b.dop-a.dop), use=[]; let miss=0; for(const k of r.ing){ const i=pool.findIndex(c=>c.k===k); if(i>=0) use.push(pool.splice(i,1)[0]); else miss++; } const jars=pool.filter(c=>c.k==='jar'); if(miss>jars.length) return null; use.push(...jars.slice(0,miss)); const ok=ps.filter(c=>r.sh.includes(c.k)).sort((a,b)=>b.dop-a.dop); return {p:ok[0]||ps.slice().sort((a,b)=>b.dop-a.dop)[0],use,right:!!ok.length}; }
function score(run,r,m,real){ const T=run.table, parts=[]; let add=0, x; if(r){ const l=mastery(run,r.id); x=r.v; parts.push(['Recipe',r.v]); if(l){ const b=Math.round(r.v*.1*l); x+=b; parts.push(['Practice','+'+b]); } if(m.right){ const b=Math.round(x*(has(run,'sfoglina')?1:.5)); x+=b; parts.push(['Right shape','+'+b]); } }
  else { x=8+m.use.length*3; parts.push(['Improvised',x]); }
  const all=[m.p,...m.use], dop=all.filter(c=>c.dop).length; if(dop){ x+=dop*10; parts.push([`${dop} DOP`,'+'+dop*10]); }
  const ks=r?r.ing:m.use.map(c=>c.k), ctx={r,has:k=>ks.includes(k),n:l=>ks.filter(k=>l.includes(k)).length,swaps:T.swaps,swapped:T.swapped,first:T.served===0,last:T.plates===1,tenth:(run.dishes+1)%10===0}; const mul=[];
  for(const c of run.comp){ const [f,k]=COMP[c].t(ctx); if(f){ x+=f; parts.push([COMP[c].n,'+'+f]); } if(k!==1) mul.push([COMP[c].n,k]); } if(real&&has(run,'lottery')&&R.f()<.2) mul.push(['Lottery Player',3]);
  for(const [n,k] of mul){ x*=k; parts.push([n,'×'+k]); }
  const rep=r&&T.used[r.id]; if(rep){ if(T.rule==='norepeat'||T.rule==='nonna') { if(!has(run,'fiat')){ x=0; parts.push(['Again','0']); } } else if(!has(run,'fiat')){ x*=.5; parts.push(['Again','×0.5']); } }
  const hr=(k,n)=>{ x*=k; parts.push([n||RULES[T.rule].n,'×'+k]); }; if(T.rule==='generous'&&(!r||r.ing.length<3)) hr(.5); if(T.rule==='proper'&&!m.right) hr(.5); if(T.rule==='hot') hr(HOT.some(ctx.has)?1.25:.75);
  return {r,p:m.p,use:m.use,right:m.right,rep:!!rep,pts:Math.round(x),parts}; }
// Everything you can cook from the hand right now, best first
function options(run){ const T=run.table, ps=T.hand.filter(c=>isP(c.k)), ing=T.hand.filter(c=>!isP(c.k)), out=[]; if(ps.length) for(const id of run.rec){ const r=RID[id]; if(r.ing.length+1>T.max) continue; const m=matchRec(r,ps,ing); if(m) out.push(score(run,r,m)); } return out.sort((a,b)=>b.pts-a.pts); }
// One ingredient away, and the cards worth keeping
function almost(run){ const T=run.table, left=[...T.deck,...T.disc], out=[]; for(const id of run.rec){ const r=RID[id]; if(r.ing.length+1>T.max) continue; const pool=T.hand.filter(c=>!isP(c.k)), keep=[]; const miss=[]; for(const k of r.ing){ const i=pool.findIndex(c=>c.k===k); if(i>=0) keep.push(pool.splice(i,1)[0]); else miss.push(k); } if(miss.length!==1) continue; const n=left.filter(c=>c.k===miss[0]||c.k==='jar').length; if(!n) continue; const p=T.hand.filter(c=>isP(c.k)).sort((a,b)=>r.sh.includes(b.k)-r.sh.includes(a.k))[0]; if(p) keep.push(p); out.push({r,miss:miss[0],n,keep,rep:!!T.used[id]}); } return out.sort((a,b)=>a.rep-b.rep||b.r.v*Math.min(3,b.n)-a.r.v*Math.min(3,a.n)); }
function serve(run,cards){ const T=run.table, d=evalDish(run,cards,true); if(!d||T.plates<1) return null; T.pts+=d.pts; T.plates--; T.served++; run.dishes++; run.best=Math.max(run.best,d.pts); if(d.r){ T.used[d.r.id]=(T.used[d.r.id]||0)+1; run.mast[d.r.id]=(run.mast[d.r.id]||0)+1; } drop(T,cards); if(T.pts<T.target&&T.plates>0) draw(run); return d; }
function drop(T,cards){ const u=new Set(cards.map(c=>c.u)); T.disc.push(...T.hand.filter(c=>u.has(c.u))); T.hand=T.hand.filter(c=>!u.has(c.u)); }
function swap(run,cards){ const T=run.table; if(T.swaps<1||!cards.length) return false; T.swaps--; T.swapped++; const out=T.hand.filter(c=>cards.some(d=>d.u===c.u)); T.hand=T.hand.filter(c=>!out.includes(c)); draw(run); T.disc.push(...out); draw(run); return true; }
const tableState=T=>T.pts>=T.target?'won':T.plates<1?'lost':'on';
// End of a table: pay, then offer rewards
function finish(run){ const T=run.table, won=T.pts>=T.target, out={won,chef:T.chef,money:0}; run.tables++; if(won){ out.money=(T.chef?10:T.big?8:5)+T.plates*2; run.money+=out.money; if(T.chef){ const p=REGIONS[run.reg].chef.page; if(!run.pages.includes(p)) run.pages.push(p); } } else run.hearts--; run.table=null;
  if(run.hearts<1){ run.phase='over'; return out; } if(won){ run.rew=makeRewards(run,T); run.phase='reward'; } else advance(run); return out; }
function newRecipes(run){ const G=REGIONS[run.reg].rec.filter(id=>!run.rec.includes(id)); if(G.length) return G; return REC.filter(r=>!run.rec.includes(r.id)&&REGIONS.slice(0,run.loop?9:run.reg+1).some(g=>g.rec.includes(r.id))).map(r=>r.id); }
function newComps(run,n){ const near=Object.keys(COMP).filter(c=>!run.comp.includes(c)); const g=REGIONS[run.reg].n; return shuffle(near).sort((a,b)=>(COMP[b].reg===g)-(COMP[a].reg===g)).filter((c,i)=>i<1||R.f()<2).slice(0,n); }
function makeRewards(run,T){ const L=[]; const rec=shuffle(newRecipes(run)); const cs=newComps(run,3); if(T.chef){ for(const c of cs.slice(0,2)) L.push({t:'comp',c}); if(rec[0]) L.push({t:'rec',r:rec[0]}); else if(cs[2]) L.push({t:'comp',c:cs[2]}); return L; }
  if(rec[0]) L.push({t:'rec',r:rec[0]}); if(rec[1]&&T.big) L.push({t:'rec',r:rec[1]}); if(T.big&&cs[0]||!rec[0]&&cs[0]) L.push({t:'comp',c:cs[0]}); L.push({t:'dop',n:T.big?4:3}); if(L.length<3) L.push({t:'jar',n:1}); return L.slice(0,4); }
function learn(run,id){ if(run.rec.includes(id)) return; run.rec.push(id); const r=RID[id], cnt=k=>run.pan.filter(c=>c.k===k).length; for(const k of r.ing) while(cnt(k)<3) run.pan.push(card(k)); if(!r.sh.some(s=>cnt(s)>1)){ run.pan.push(card(r.sh[0]),card(r.sh[0])); const sp=run.pan.filter(c=>isP(c.k)&&!run.rec.some(q=>RID[q].sh.includes(c.k)&&q!==id&&run.rec.indexOf(q)>=0&&cnt(c.k)<=2)); const most=['penne','spaghetti'].find(k=>cnt(k)>2); if(most) run.pan.splice(run.pan.findIndex(c=>c.k===most),1); } }
const learnAdds=(run,id)=>{ const c=run.pan.slice(), n=JSON.parse(JSON.stringify({rec:run.rec,pan:run.pan})); learn(n,id); const o={}; for(const x of n.pan) o[x.k]=(o[x.k]||0)+1; for(const x of c) o[x.k]=(o[x.k]||0)-1; return Object.entries(o).filter(([,v])=>v>0); };
// How often does each card kind appear in recipes you know
const useOf=(run,k)=>isP(k)?run.rec.filter(id=>RID[id].sh.includes(k)).length:k==='jar'?99:run.rec.filter(id=>RID[id].ing.includes(k)).length;
function stampDop(run,n){ const L=[]; for(let i=0;i<n;i++){ const c=shuffle(run.pan.filter(c=>!c.dop&&c.k!=='jar')).sort((a,b)=>Math.min(3,useOf(run,b.k))-Math.min(3,useOf(run,a.k)))[0]; if(c){ c.dop=1; L.push(c.k); } } return L; }
function applyReward(run,q){ let txt=''; if(q.t==='rec'){ learn(run,q.r); } if(q.t==='comp') run.comp.push(q.c); if(q.t==='dop') txt=stampDop(run,q.n).map(cardName).join(', '); if(q.t==='jar') run.pan.push(card('jar')); return txt; }
function makeShop(run){ const need=shuffle(Object.keys(ING).filter(k=>k!=='jar'&&useOf(run,k)>0)).slice(0,3), rec=shuffle(newRecipes(run))[0], cs=newComps(run,2), L=need.map(k=>({t:'ing',k,dop:R.f()<.35?1:0,p:0})); L.forEach(q=>q.p=q.dop?4:2); if(rec) L.push({t:'rec',r:rec,p:8}); for(const c of cs) L.push({t:'comp',c,p:11}); L.push({t:'dop',n:3,p:6}); L.push({t:'rm',p:3}); return L; }
if (typeof module!=='undefined') module.exports={tableTarget,R,ri,pickR,clamp,DIRS,shuffle,isP,cardName,card,newRun,target,TUNE,makeOpts,advance,startTable,evalDish,options,almost,serve,swap,tableState,finish,applyReward,stampDop,learn,learnAdds,useOf,has,mastery,HEARTS,MAXC,STEPS,newComps,newRecipes,makeShop,drop};
