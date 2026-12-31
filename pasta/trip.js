'use strict';
// How long is the journey? The long way: twenty regions. The short trip: nine stops on one line, a kinder jury and more time at the stove
const LONG=[...Array(20).keys()], TRIP8=[1,2,3,5,7,8,11,14,19];
const needL=()=>S&&S.short?TRIP8:LONG, needN=()=>needL().length, inTrip=i=>i>19||needL().includes(i), doneN=()=>needL().filter(hasWon).length, allDone=()=>doneN()>=needN();
// Where a city stands on the way: 0 is the first one
const stepOf=i=>{ const k=needL().indexOf(i); return k<0?i:k; }, meAt=()=>needL()[Math.min(needN()-1,doneN())], NUMW=n=>({2:'two',3:'three',8:'eight',9:'nine',20:'twenty'})[n]||n, NUMC=n=>NUMW(n)[0].toUpperCase()+NUMW(n).slice(1);
let NSIG=3; function setTrip(){ NSIG=S&&S.short?2:3; setToscana(); }
// How much wider the green is on the short trip
const wideBy=()=>S&&S.short?1.45:1;
// The other journey has other lines. A biglietto that is worth nothing now is paid back, and the platforms are built again
function afterTrip(){ const k=S.tkt; if(k&&(!openT(k.to)||!linksOf(k.from).includes(k.to))){ if(k.p) S.money+=k.p; S.tkt=null; } if(S.short&&!S.badges.length&&!S.visited[1]&&!S.tkt&&!S.flags.tk1){ S.flags.tk1=1; S.tkt={from:0,to:1,k:'slow',at:nextDep(0,1,'slow')}; setTimeout(()=>toast('Between the pages of the notebook: a biglietto to Torino'),900); } if(/^(t8|in\/8\/)/.test(S.map)) enter('t8','n',0); else if(map.room==='station') enter(S.map,[S.x,S.y]); }
async function tripPage(){ const s=S.short, c=await over(()=>choose(s?`You are on the short trip: ${doneN()} of 9 stops.`:`You are going the long way: ${doneN()} of 20 regions.`,[s?['Go the long way from here','Twenty regions. Everything you have won counts, and the juries are stricter']:['Make it a short trip','Nine stops, from Torino to Palermo. Kinder juries, more time at the stove, two signatures, a shorter Disfida'],'Leave it as it is'],'The journey')); if(c) return; S.short=s?0:1; setTrip(); afterTrip(); goalDirty=1; save(); hud(); toast(S.short?`Nine stops. You have ${doneN()} of them`:`Twenty regions. You have ${doneN()} of them`); }
// The short Disfida starts at the quarter-final. The first two did not turn up
function skipRounds(T){ for(let r=0;r<2;r++){ const m=T.res[r].find(m=>m.a==='me'||m.b==='me'); m.w='me'; m.s=sizeOf(r); playOthers(T,r); nextRound(T,r); T.r=r+1; } T.bye=1; }
// ---------- The short trip is one railway line with nine stops. Every stop paints its own part of the map, and the people from there get on the train ----------
// Aosta is where Nonna lives, and where the line begins
const HOME8=[7.32,45.74], LINE8=[[7.68,45.07],[8.93,44.41],[9.19,45.46],[12.33,45.44],[11.34,44.49],[11.25,43.77],[12.5,41.9],[14.27,40.85],[13.36,38.12]], BEND=[[15.2,40.05],[16.04,39.36],[15.64,38.22],[15.02,38.12]];
// the nine parts, the stop first, and a colour for each
const AREA9=[[1,0],[2],[3,4],[5,6],[7,10],[8,9],[11,12,18],[14,13,15],[19,17,16]], HUE9=['#c0826a','#8b9fb0','#d6b26a','#74a29c','#c98f86','#9fa86a','#96809f','#cf8056','#d9b557'];
const areaOf=i=>AREA9.findIndex(a=>a.includes(i)), hueOf=i=>{ const a=areaOf(i); return mix(HUE9[a],'#ffffff',[0,.24,.4][AREA9[a].indexOf(i)]); };
// Is this region on the map yet? On the short trip a stop brings its neighbours with it
const painted=i=>hasWon(i)||!!S.short&&hasWon(AREA9[areaOf(i)][0]);
const SIDE=[[0,1],[-1,1],[0,-1],[1,0],[1,0],[-1,0],[-1,0],[1,0],[0,1]];
// The two journeys, small: 0 one line with nine stops, 1 all of it, 2 both
function tripMap(g,w,h,long){ const k=Math.min(w/9.6,h/11.1), X=q=>w/2+(q[0]-12.55)*.745*k, Y=q=>(47.25-q[1])*k+h/2-5.55*k, dk=Look.on(), bg=dk?'#1c2021':'#f4f1ea', ink=dk?'#e6e2d8':'#4a4f51', red=dk?'#dc8a7a':'#b5574a'; g.lineJoin=g.lineCap='round';
  for(let i=0;i<20;i++){ const O=OUTL[CHAP[i][0]]; g.beginPath(); O.forEach((q,j)=>{ const n=O[(j+1)%O.length], mx=(X(q)+X(n))/2, my=(Y(q)+Y(n))/2; if(!j) g.moveTo(mx,my); else g.quadraticCurveTo(X(q),Y(q),mx,my); }); g.closePath(); g.fillStyle=long?(dk?mix(hueOf(i),'#1c2021',.22):hueOf(i)):dk?'#3d4547':'#ddd7ca'; g.fill(); g.strokeStyle=bg; g.lineWidth=1.2; g.stroke(); }
  if(long===1) return; const L=[HOME8,...LINE8.slice(0,8),...BEND,LINE8[8]]; g.beginPath(); L.forEach((q,j)=>j?g.lineTo(X(q),Y(q)):g.moveTo(X(q),Y(q))); g.strokeStyle=ink; g.lineWidth=1.8; g.stroke(); for(const q of LINE8) el(g,X(q),Y(q),3.4,3.4,0,red); }
// The map. fresh: the city just won; p from 0 to 1: how far its colour has spread
function drawMap(g,w,h,fresh,p){ const dk=Look.on(), here=idxOf(regHere()), k=Math.min(w/9.6,h/11.1), X=q=>w/2+(q[0]-12.55)*.745*k, Y=q=>(47.25-q[1])*k+h/2-5.55*k, bg=dk?'#1c2021':'#f4f1ea', ink=dk?'#e6e2d8':'#4a4f51', blank=dk?'#343b3d':'#e2ddd1', now=fresh===undefined?[]:S.short?AREA9[areaOf(fresh)]:[fresh], at_=q=>LINE8[TRIP8.indexOf(q)]; g.lineJoin='round';
  const shape=i=>{ const O=OUTL[CHAP[i][0]]; g.beginPath(); O.forEach((q,j)=>{ const n=O[(j+1)%O.length],mx=(X(q)+X(n))/2,my=(Y(q)+Y(n))/2; if(!j) g.moveTo(mx,my); else g.quadraticCurveTo(X(q),Y(q),mx,my); }); g.closePath(); };
  for(let i=0;i<20;i++){ const nw=now.includes(i), met=S.short&&(S.met||[]).includes(CHAP[i][0]), hu=dk?mix(hueOf(i),'#1c2021',.22):hueOf(i), base=met?mix(hu,blank,.72):blank; shape(i); g.fillStyle=painted(i)&&!nw?hu:base; g.fill(); if(nw){ const c=S.short||!at_(i)?at_(AREA9[areaOf(i)][0])||midOf(i):at_(i); g.save(); shape(i); g.clip(); el(g,X(c),Y(c),p*k*5.2,p*k*5.2,0,hu); g.restore(); shape(i); } g.strokeStyle=bg; g.lineWidth=1.8; g.stroke(); }
  if(S.short){ const P=LINE8.map(q=>[X(q),Y(q)]), Q=[[X(HOME8),Y(HOME8)],...P.slice(0,8),...BEND.map(q=>[X(q),Y(q)]),P[8]]; for(const [c,q] of [[bg,5],[ink,1.7]]){ g.strokeStyle=c; g.lineWidth=q; g.beginPath(); Q.forEach((q,n)=>g[n?'lineTo':'moveTo'](...q)); g.stroke(); } { const [a,b]=Q[0], me=here===0; poly(g,ink,a-6,b,a,b-6.5,a+6,b); px(g,ink,a-4,b-.5,8,5.5); if(me) px(g,'#b5574a',a-1.6,b+1,3.2,4); } P.forEach((q,n)=>{ const c=TRIP8[n], d=hasWon(c), me=c===here; el(g,q[0],q[1],me?6.6:4.8,me?6.6:4.8,0,ink); el(g,q[0],q[1],me?4.4:3,me?4.4:3,0,me?'#b5574a':d?ink:bg); const [a,b]=SIDE[n]; g.font=NB?`400 ${Math.max(12.5,k*.41)}px Penna,Mano,cursive`:`${me?700:500} ${Math.max(11,k*.36)}px system-ui,sans-serif`; g.textAlign=a<0?'right':a>0?'left':'center'; const tx=q[0]+a*11, ty=q[1]+(b?b*15+4:4); g.lineWidth=3.6; g.strokeStyle=bg; g.strokeText(CITY[c].n,tx,ty); g.fillStyle=me?(dk?'#e39a8b':'#b5574a'):d?ink:dk?'#8d9593':'#8d8f88'; g.fillText(CITY[c].n,tx,ty); }); }
  else { const c=midOf(here<20?here:0); if(here<20){ el(g,X(c),Y(c),6,6,0,ink); el(g,X(c),Y(c),4,4,0,'#b5574a'); } } }
// which leg, region, who, what they say. Then they open the bag
const ABOARD=[
 [0,"Valle d'Aosta",'A man with a wheel of cheese on the seat',"I'm only going as far as Ivrea. It has got its own biglietto. (He means the cheese.) You look like somebody's grandchild. Eat something."],
 [2,'Trentino-Alto Adige','A girl with skis',"Milano, then Verona, and then up. Could you hold these? And this? And now eat, it's getting cold."],
 [3,'Friuli-Venezia Giulia','A man in a good coat',"This train goes on to Trieste. Most people get off in Venezia. That's all right. More seats."],
 [4,'Marche','A woman with very good shoes',"Ancona. I change in Bologna, and after that the sea is on the left. Nobody ever asks about us, so I'll just tell you."],
 [5,'Umbria','A quiet woman',"We haven't got the sea, and the fast train hardly ever stops. So we cook."],
 [6,'Abruzzo','Two brothers',"The mountains you can see over there are ours. The ones behind them, too."],
 [6,'Sardegna','A man with a folded cloth',"Thirty years at the factory in Torino. Every summer I take this train, and then the boat. (He opens the cloth. He says nothing else for a while.)"],
 [7,'Molise','A man with his biglietto in his hand',"Campobasso. You don't believe me either. Look. It's printed on it."],
 [7,'Puglia','A student with a cardboard box',"My grandmother sends this box up. I've eaten half, and now I'm carrying the other half back down. Help me."],
 [8,'Basilicata','A woman with a suitcase and string',"We've got about thirty kilometres of sea on this side. The train is through it before you've opened the bag. So I open it early."],
 [8,'Calabria','A family of six',"Are you travelling alone? ALONE? Move over, children. Somebody here is travelling alone."] ];
const metN=()=>(S.met||[]).filter(r=>ABOARD.some(q=>q[1]===r)).length;
// Up to two people on each new leg. Whoever was missed on an earlier one is still on board
async function company(t){ if(!S.short) return; const k=stepOf(t), M=S.met=S.met||[], L=ABOARD.filter(q=>q[0]<=k&&!M.includes(q[1])&&!hasWon(idxOf(q[1]))).slice(0,Math.max(0,2-(S.go?M.length-S.go.m:0))); for(const [,r,who,line] of L){ M.push(r); await say(who,line); const D=localBase(r).filter(s=>!S.caught[s.id]); if(D.length) await lunch(pickR(D).id,freshLv()); toast(`${r}, met on the train. ${metN()} of ${ABOARD.length}`); save(); } }
// ---------- After a win: what you take with you, and then the map ----------
async function afterWin(i,money){ const C=CITY[i], K=CHEFS[i], reg=regOf(i), k=techsOf(reg)[0], fresh=k&&!(S.tech||{})[k]; if(fresh) (S.tech=S.tech||{})[k]=1; let sp; try{ sp=byName(K.dish); }catch(e){} if(sp!==undefined&&!S.caught[sp]) learnDish(sp,freshLv()); const w1=K.dish.split(' ')[0].toLowerCase(), pic=sp!==undefined?sp:w1==='pasta'?byName('Anelletti al forno'):(SP.filter(s=>s.reg===reg&&s.n.toLowerCase().startsWith(w1)).pop()||SP.find(s=>s.n.toLowerCase().includes(w1))||{}).id, L=shuffle_(localBase(reg).filter(s=>!S.caught[s.id])).slice(0,3); L.forEach(s=>learnDish(s.id,freshLv())); season(); save();
  NB++; openPanel(ISX(i)?XNAME[reg]:`Page ${stepOf(i)+1} of ${needN()}`,`<div class="won">${pic!==undefined?spr(pic,0,'big'):''}<h2>${esc(K.dish)}</h2><small>${esc(K.who)}, ${esc(C.n)}</small></div>${RECIPES[reg]?`<div class="recipe">${esc(RECIPES[reg])}</div>`:''}<div class="take">${L.map(s=>`<div>${spr(s.id)}<span>${esc(s.n)}</span></div>`).join('')}</div>${fresh?`<div class="mor">${ic('hot')}<div><b>${esc(TECH[k].n)}</b><small>A technique: ${effIc(TECH[k].e)}</small></div></div>`:''}<div class="stick"><button class="btn pri" data-go>Go on</button></div>`,'',money); await panelPick('[data-go]'); NB--; closePanel(); await stay(i); await pacco(); if(typeof legends_==='function') legends_(); }
