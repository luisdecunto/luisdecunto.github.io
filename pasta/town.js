'use strict';
// Builds the twenty cities and the rooms inside them. The seed decides the streets, the city decides the character
Object.assign(T,{PAVE:12,CANAL:13,RAIL:14,STEP:15,RUG:16,OBJ:17,PIAZZA:18}); [T.CANAL,T.RAIL,T.OBJ].forEach(k=>SOLID.add(k));
const SIZES=[[24,30],[30,38],[34,44],[40,54],[46,68]];
const KINDS={rist:'Ristorante',tratt:'Trattoria',shop:'Bottega',bar:'Bar',hall:'Comune',church:'Chiesa',site:'',inn:'Locanda',station:'Stazione',house:'',home:'Casa',metro:'Metro',league:'Teatro Massimo'};
// How big each landmark is, in tiles, and how far it rises above them
const LMS={theatre:[7,3],romanesque:[5,3],palace:[7,3],arch:[4,2],dome:[5,3],mole:[5,3],castle:[7,3],gate:[4,2],stripes:[6,3],lanterna:[3,3],brickdome:[6,3],duomo:[9,4],bosco:[5,3],velasca:[4,3],fountain:[3,2],marco:[7,3],campanile:[3,3],rialto:[5,2],whitecastle:[6,3],petronio:[7,3],fiore:[8,4],twotowers:[5,3],mangia:[6,3],consoli:[6,3],tower:[4,3],colosseum:[9,4],pantheon:[6,3],sanpietro:[9,4],angelo:[6,3],obelisk:[2,2],column:[2,2],cannelle:[6,2],collemaggio:[7,3],foundry:[5,3],angioino:[7,3],vesuvio:[8,3],theatro:[6,3],trulli:[6,3],cave:[5,3],rock:[6,3],cliff:[6,3],nuraghe:[6,3],normanni:[8,3],cathedral:[8,3],cataldo:[4,3]};
function genTown(i,seed){ for(let k=0;k<400;k++){ const m=tryTown(i,hash(seed,500+i*53+k),Math.floor(k/12)*5); if(m) return m; } throw Error('town '+i); }
function tryTown(i,sd,more){ const C=CITY[i],r=rng(sd),ri_=(a,b)=>a+Math.floor(r()*(b-a+1)),[W,H0]=SIZES[C.sz]; let H=H0+Math.min(20,more||0); const m=mkMap('t'+i,W,H,T.GRASS,C.ground); m.town=i; m.name=C.n; m.sub=C.reg; m.signs=[];
  const sea=C.sea?4:0,L=C.sea<0?sea:1,Rr=C.sea>0?W-1-sea:W-2,mid=Math.floor((L+Rr)/2),maze=C.lay==='maze'||C.lay==='hill'||C.lay==='port'||C.lay==='sassi',canal=C.lay==='canal';
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(x<L||x>Rr) put(m,x,y,C.sea&&(C.sea<0?x<L:x>Rr)?T.WATER:T.TREE); else if(y<1||y>H-2) put(m,x,y,T.TREE);
  const pave=C.sz>0||maze?T.PAVE:T.PATH;
  // the list of what must stand somewhere
  const must=[['site',C.site],['church',C.church],['hall',C.hall]].map(([k,q])=>({k,lm:q[1],n:q[0]})); C.more.forEach(q=>must.push({k:'mark',lm:q[1],n:q[0]}));
  for(const k of ['station','rist','tratt','shop','bar','inn']) must.push({k}); if(i===0) must.push({k:'home'}); if(i===19) must.push({k:'league',lm:'theatro',n:'Teatro Massimo'}); if(C.sz>=2) must.push({k:'bar'}); if(C.sz>=3) must.push({k:'tratt'},{k:'shop'}); if(C.metro) for(let q=0;q<3;q++) must.push({k:'metro'});
  for(let k=must.length-1;k>0;k--){ const j=Math.floor(r()*(k+1)); [must[k],must[j]]=[must[j],must[k]]; } { const s=must.findIndex(q=>q.k==='station'); must.unshift(must.splice(s,1)[0]); }
  // rows of buildings, each with a street below it. Every door opens onto that street
  const rows=[]; let y=3; const nr=Math.floor((H-7)/5); const pz=Math.floor(nr/2), cols=[]; if(!maze) for(let x=L+ri_(7,9);x<Rr-5;x+=ri_(9,12)) cols.push(x); const S_=new Set(cols.flatMap(x=>C.sz>2?[x,x+1]:[x]));
  for(let k=0;k<nr&&y+4<H-2;k++){ rows.push({y,h:3,sq:k===pz}); y+=C.sz&&!maze||canal?5:maze&&r()<.4?4:5; } const end=y; H=Math.min(H,end+(C.river?6:4)); m.h=H; m.t=m.t.slice(0,W*H); for(let x=0;x<W;x++) for(const yy of [H-1]) put(m,x,yy,x<L&&C.sea<0||x>Rr&&C.sea>0?T.WATER:T.TREE);
  for(let yy=2;yy<end;yy++) for(let x=L;x<=Rr;x++) put(m,x,yy,pave);
  for(let yy=0;yy<3;yy++) for(const x of [mid,mid+1]) put(m,x,yy,pave); for(let yy=end;yy<H;yy++) for(const x of [mid,mid+1]) put(m,x,yy,pave);
  const add=(q,x,yy,w)=>{ const b={x,y:yy,w,h:q.lm?LMS[q.lm][1]:3,k:q.k,lm:q.lm,n:q.n,s:Math.floor(r()*1e6)}; b.y=yy+3-b.h; for(let a=0;a<w;a++) for(let c=0;c<b.h;c++) put(m,x+a,b.y+c,T.BLD); m.blds.push(b); if(q.k!=='mark'){ const dx=x+Math.floor(w/2); put(m,dx,yy+2,T.DOOR); b.dx=dx; const n=m.blds.filter(z=>z.k===q.k).length-1; b.id=q.k+(n?':'+n:''); m.doors[dx+','+(yy+2)]=b.id; } if(q.lm&&q.n&&q.k!=='league') m.signs.push({x:x+Math.floor(w/2),y:yy+2,n:q.n,low:1}); return b; };
  { const best=C.campo?must.find(q=>q.k==='hall'):must.filter(q=>q.lm&&LMS[q.lm][0]>=5).sort((a,b)=>(b.n===(C.more[0]||[])[0])-(a.n===(C.more[0]||[])[0])||(b.k==='church')-(a.k==='church'))[0], R=rows[pz-1]; if(best&&R){ const w=LMS[best.lm][0]; must.splice(must.indexOf(best),1); add(best,clamp(mid-Math.floor(w/2)+1,L,Rr-w),R.y,w); } }
  const occ=(x,yy)=>[T.BLD,T.DOOR].includes(at(m,x,yy));
  rows.forEach((R,k)=>{ let x=L; const Q=rows.length-k; if(R.sq){ // the square: open, with the best things around it
      const w=[8,10,12,14,16][C.sz], x0=Math.max(L,mid-Math.floor(w/2)); for(let yy=R.y-1;yy<R.y+4;yy++) for(let a=0;a<w;a++) if(x0+a<=Rr) put(m,x0+a,yy,T.PIAZZA); R.sq=[x0,x0+w]; const f=must.findIndex(q=>q.lm&&(LMS[q.lm][0]<=3)); if(f>=0){ const q=must.splice(f,1)[0]; add(q,x0+Math.floor(w/2)-1,R.y-1+(LMS[q.lm][1]===3?0:0),LMS[q.lm][0]); } }
    while(x<=Rr-2){ if(R.sq&&x>=R.sq[0]-1&&x<R.sq[1]+1){ x=R.sq[1]+1; continue; } if(S_.has(x)||occ(x,R.y+2)){ x++; continue; } const lim=R.sq&&x<R.sq[0]?R.sq[0]-1:Rr+1; let room=0; while(x+room<lim&&!S_.has(x+room)&&!occ(x+room,R.y+2)) room++; if(room<3){ x+=Math.max(1,room); continue; }
      const left=rows.slice(k).length, need=must.length/Math.max(1,left), cand=must.filter(q=>(q.lm?LMS[q.lm][0]:4)<=room&&!(q.lm&&LMS[q.lm][1]>3&&k===0)); let q=null; if(k===0&&must[0]&&must[0].k==='station') q=must[0]; else if(cand.length&&r()<need/(W/5.5)*1.1) q=cand[Math.floor(r()*Math.min(4,cand.length))]; if(q&&!((q.lm?LMS[q.lm][0]:4)<=room)) q=null;
      if(q){ must.splice(must.indexOf(q),1); const w=q.lm?LMS[q.lm][0]:q.k==='metro'?3:q.k==='station'?Math.min(room,6):Math.min(room,ri_(4,5)); add(q,x,R.y,w); x+=w; } else if(r()<(C.sz<2?.2:.07)){ const w=Math.min(room,ri_(2,3)); for(let a=0;a<w;a++) for(let c=0;c<3;c++) put(m,x+a,R.y+c,r()<.35?T.TREE:r()<.4?T.FLOWER:T.GRASS); x+=w; } else { const w=Math.min(room,ri_(3,C.sz>2?4:5)); add({k:'house'},x,R.y,w); x+=w; }
      if(maze?r()<.55:r()<.22||canal&&r()<.5) x+=1; } });
  if(must.length) return null;
  // water: canals below the rows in Venezia, a river elsewhere
  if(canal) rows.forEach((R,k)=>{ if(R.sq||k===rows.length-1) return; const yy=R.y+4; for(let x=L;x<=Rr;x++) if(at(m,x,yy)===pave) put(m,x,yy,T.CANAL); let n=0; for(let x=L;x<=Rr;x++) if(at(m,x,yy+1)===pave&&at(m,x,yy)===T.CANAL&&(x===mid||r()<.4)){ put(m,x,yy,T.BRIDGE); n++; x+=2; } if(!n) for(let x=L;x<=Rr;x++) if(walkable(m,x,yy+1)){ put(m,x,yy,T.BRIDGE); break; } });
  if(C.river){ const R=rows[Math.max(1,pz-2)]||rows[0], yy=end; for(let x=1;x<W-1;x++) for(const q of [yy,yy+1]) if(q<H-1) put(m,x,q,x===mid||x===mid+1?T.BRIDGE:T.WATER); }
  if(C.walls) for(let x=1;x<W-1;x++) for(const q of [1,H-2]) if(x!==mid&&x!==mid+1&&at(m,x,q)!==T.WATER) put(m,x,q,T.WALL);
  if(C.sea) for(let yy=2;yy<end;yy++){ const x=C.sea<0?L:Rr; if(at(m,x,yy)===T.GRASS) put(m,x,yy,pave); }
  // everything reachable?
  const p=bfs(m,mid,1), okAt=(x,yy)=>p[yy*W+x]>=0; if(!okAt(mid,H-1)&&!okAt(mid,H-2)) return null; for(const k in m.doors){ const [x,yy]=k.split(',').map(Number); if(!okAt(x,yy+1)) return null; }
  if(C.sz<2||C.ground==='alp') for(let q=0;q<W*H;q++) if(m.t[q]===T.GRASS&&r()<.12) m.t[q]=T.FLOWER;
  // people in the street
  const free=(x,yy)=>walkable(m,x,yy)&&okAt(x,yy)&&at(m,x,yy)!==T.BRIDGE&&![-1,0,1].some(q=>m.doors[(x+q)+','+(yy-1)])&&x!==mid&&x!==mid+1&&m.npcs.every(n=>Math.abs(n.x-x)+Math.abs(n.y-yy)>3), fits_=()=>{ const q=bfs(m,mid,1); return Object.keys(m.doors).every(k=>{ const [x,yy]=k.split(',').map(Number); return q[(yy+1)*W+x]>=0; })&&(q[(H-1)*W+mid]>=0||q[(H-2)*W+mid]>=0)&&m.npcs.every(n=>DIRS.some(([a,b])=>q[(n.y+b)*W+n.x+a]>=0)); };
  const place=(n,near)=>{ for(let t=0;t<400;t++){ const x=near?near[0]+ri_(-5,5):ri_(L,Rr),yy=near?near[1]+ri_(-3,3):ri_(3,end-1); if(yy<3||yy>=end||x<L||x>Rr||!free(x,yy)) continue; m.npcs.push(Object.assign(n,{x,y:yy,dir:0})); if(fits_()) return true; m.npcs.pop(); } return false; };
  const sqr=rows.find(R=>R.sq); if(!place({id:'t'+i+'g',look:C.who,game:i},[mid,sqr.y+2])) return null; C.npc.forEach((s,k)=>place({id:`t${i}n${k}`,look:['nonno','woman','kid'][k%3],say:s})); for(let k=0;k<C.sz*2;k++) place({id:`t${i}w${k}`,look:pickR(['Tourist','woman','nonno','Student','Waiter','kid','boss','Bar Regular'],r),walker:1});
  if(C.q) C.q.forEach((n,k)=>{ const R=rows[Math.min(rows.length-1,Math.floor((k+.35)*rows.length/C.q.length))]; m.quarters=(m.quarters||[]).concat({n,y:R.y-1}); });
  m.endY=end; m.entry={n:[mid,2],s:[mid,H-2]}; if(!walkable(m,...m.entry.s)) return null; m.cityMid=mid; return m; }
// ---------- Rooms ----------
// Letters: # wall, . floor, c counter, t table, s stove, b bed, h shelf, p pew, a altar, v candles, l lectern, k desk, o board, g glass case, r train, R rug, P person, Q second person, f fridge, w wardrobe, W window, y piano, T telephone
const ROOMS={
 ost:[["#########","#sfh..Wh#","#...P...#","#.......#","#t.t.t.t#","#.......#","####.####"]],
 bar:[["#########","#hhhhhhh#","#...P...#","#ccccccc#","#.......#","#t.t...t#","#.....Q.#","#t.....t#","####.####"],["##########","#WhhhhhW##","#ccc.P..##","#..ccccc##","#........#","#t..t..Qt#","#........#","#####.####"]],
 tratt:[["###########","#W.h.W.h.W#","#t..t..t..#","#....P....#","#t..t..t..#","#.........#","#t.....tss#","#.......ss#","#####.#####"],["##########","#h.W..W.h#","#..t..t..#","#.P......#","#..t..t..#","#........#","#sst..t..#","#####.####"]],
 rist:[["###########","#sssssssss#","#....P....#","#sss...sss#","#.........#","#t..RRR..t#","#...RRR...#","#t..RRR..t#","#.........#","#####.#####"],["#############","#ss.sssss.ss#","#.....P.....#","#.sss...sss.#","#...........#","#t.t.....t.t#","#....RRR....#","#t.t.RRR.t.t#","######.######"],["#########","#sssssss#","#s..P..s#","#.......#","#ccc.ccc#","#.......#","#t.t.t.t#","#.......#","####.####"]],
 shop:[["#########","#hhhhhhh#","#..P....#","#ccccc..#","#......h#","#hh..hhh#","#......h#","####.####"],["##########","#hhhhhhhh#","#h......h#","#h.ccc..h#","#...P...h#","#h......h#","#hh.hh.hh#","#........#","#####.####"]],
 market:[["###############","#cc.cc.cc.cc.c#","#.............#","#cc.cc.P..cc.c#","#.............#","#cc.cc.cc.cc.c#","#......Q......#","#cc.cc...cc.cc#","#.............#","#######.#######"]],
 hall:[["###########","#o.o.P.o.o#","#...kkk...#","#.........#","#.k.....k.#","#...RRR...#","#...RRR...#","#p.......p#","#####.#####"]],
 church:[["#########","#vv.a.vv#","#...P...#","#.......#","#pp...pp#","#...R...#","#pp.R.pp#","#...R...#","#pp.R.pp#","#...R...#","####.####"],["###########","#v.v.a.v.v#","#W...P...W#","#.........#","#ppp.R.ppp#","#W...R...W#","#ppp.R.ppp#","#....R....#","#ppp.R.ppp#","#v...R...v#","#####.#####"]],
 site:[["###########","#g..o.o..g#","#....P....#","#g.......g#","#....g....#","#g.......g#","#.........#","#####.#####"]],
 inn:[["##########","#b.w#b.w##","#...#...##","##.###.###","#........#","#kk.P....#","#......RR#","#h.....RR#","####.#####"]],
 station:[["#############","rrrrrrrrrrrrr","=============","#...........#","#p.p.....p.p#","#...........#","#kkk.o.o....#","#.P.........#","######.######"]],
 house:[["########","#sfh.W.#","#....P.#","#.tt...#","#.tt..h#","#......#","###.####"],["#######","#W.bbW#","#..bb.#","#P....#","#t...s#","#t...f#","###.###"],["#########","#h.y..Ww#","#..P....#","#.RR..tt#","#.RR..tt#","#s......#","####.####"],["#######","#hWhWh#","#.....#","#.RP..#","#.tt.T#","#.....#","###.###"]],
 home:[["#########","#sf.hh.W#","#...P...#","#..ttt..#","#..ttt..#","#h.....b#","#......b#","####.####"]] };
const bldOf=(tm,id)=>tm.blds.find(b=>b.id===id), roomKind=(i,id)=>{ const k=id.split(':')[0]; return k==='shop'&&CITY[i].sz>=2&&!id.includes(':')?'market':k; };
function genRoom(id,seed){ const [,ti,...rest]=id.split('/'), i=+ti, did=rest.join('/'), C=CITY[i], k=roomKind(i,did), tm=getMap('t'+i,seed), b=bldOf(tm,did)||tm.blds[0], L=ROOMS[k]||ROOMS.house, P=L[b.s%L.length], W=P[0].length, H=P.length, m=mkMap(id,W,H,T.FLOOR,'room'); m.room=k; m.city=i; m.door=did; m.objs=[]; m.name=roomName(i,did); m.hue=b.s; let ex=0;
  P.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c==='#'||c==='W') put(m,x,y,T.WALL); else if(c==='.'||c==='P'||c==='Q') 0; else if(c==='R') put(m,x,y,T.RUG); else if(c==='r'||c==='=') put(m,x,y,T.RAIL); else put(m,x,y,T.OBJ); if(!'#.PQR'.includes(c)) m.objs.push({x,y,c}); if(c==='P') m.npcs.push({id:'P',x,y,dir:0,host:1,look:HOSTS[k](i,b)}); if(c==='Q') m.npcs.push({id:'Q',x,y,dir:2,second:1,look:'nonno'}); if(y===H-1&&c==='.') ex=x; }));
  m.entry={s:[ex,H-2],n:[ex,H-2]}; m.south=zoneDid(did)?zoneIdOf(i):'t'+i; m.exitDoor=did; if(k==='house'&&typeof S!=='undefined'&&S&&houseKind(i,did)==='school'&&m.npcs[0]) m.npcs[0].look='kid'; if(k==='ost') m.npcs[0].look=Z_ost(i,did.slice(4))[4]; return m; }
const HOSTS={ost:()=>'nonna',bar:()=>'Waiter',tratt:()=>'woman',rist:()=>'chef',shop:()=>'Vineyard Heir',market:()=>'Fisherman',hall:()=>'boss',church:()=>'priest',site:()=>'Archaeologist',inn:()=>'nonna',station:()=>'capo',home:()=>'nonna',house:(i,b)=>['nonna','nonno','woman','Student','kid','Umarell'][b.s%6]};
const roomName=(i,did)=>{ const C=CITY[i],k=did.split(':')[0]; return k==='ost'?'Osteria, '+did.slice(4):k==='castle'?'Castello, '+did.slice(7):k==='mis'?(i===3?'Villa, Bellagio':MISN[i]||''):k==='rist'?HOUSES[C.reg]?HOUSES[C.reg].n:(SIENA_H.n):k==='tratt'?C.eat:k==='shop'?did.includes(':')?'Bottega':C.shop:k==='hall'?C.hall[0]:k==='church'?C.church[0]:k==='site'?C.site[0]:k==='inn'?C.inn[0]:k==='station'?`Stazione di ${C.n}`:k==='bar'?'Bar':k==='home'?"Nonna's house":'A house'; };
const SIENA_H={n:'Osteria della Lupa',t:[3.6,3,2,1.6,1.2,4.2],b:'Three ingredients. The third is patience.'};
if(typeof HOUSES!=='undefined') HOUSES.Toscana=SIENA_H; LOOKS.priest={h:'#b9b4aa',s:'#33383a',tie:1}; LOOKS.capo={h:'#5a4a42',s:'#3f5f7c',cap:1};
