'use strict';
if (typeof module!=='undefined') Object.assign(globalThis, require('./data.js'), require('./engine.js'));
// tiles
const T={GRASS:0,TREE:1,PATH:2,WHEAT:3,WATER:4,FLOWER:5,FLOOR:6,WALL:7,BLD:8,DOOR:9,BRIDGE:10,STOVE:11};
const SOLID=new Set([T.TREE,T.WATER,T.WALL,T.BLD,T.DOOR,T.STOVE]);
function mkMap(id,w,h,fill,biome){ return {id,w,h,t:new Uint8Array(w*h).fill(fill),biome,npcs:[],items:[],doors:{},blds:[],name:''}; }
const at=(m,x,y)=>x<0||y<0||x>=m.w||y>=m.h?T.TREE:m.t[y*m.w+x];
const put=(m,x,y,v)=>{ if(x>=0&&y>=0&&x<m.w&&y<m.h) m.t[y*m.w+x]=v; };
const npcAt=(m,x,y)=>m.npcs.find(n=>n.x===x&&n.y===y&&!n.gone);
function walkable(m,x,y){ return x>=0&&y>=0&&x<m.w&&y<m.h&&!SOLID.has(at(m,x,y))&&!npcAt(m,x,y); }
const DIRS=[[0,1],[0,-1],[-1,0],[1,0]]; // down up left right
function bfs(m,sx,sy,goal,max){ const W=m.w,prev=new Int32Array(W*m.h).fill(-1),q=[sy*W+sx]; prev[q[0]]=q[0];
  for(let i=0;i<q.length;i++){ const c=q[i],x=c%W,y=(c-x)/W; if(goal&&goal(x,y)){ const p=[]; let k=c; while(prev[k]!==k){ p.push([k%W,Math.floor(k/W)]); k=prev[k]; } return p.reverse(); }
    for(const [dx,dy] of DIRS){ const nx=x+dx,ny=y+dy; if(walkable(m,nx,ny)&&prev[ny*W+nx]<0){ prev[ny*W+nx]=c; q.push(ny*W+nx); } } }
  return goal?null:prev; }
function hash(a,b){ return (Math.imul(a^0x9E3779B9,2654435761)^Math.imul(b+77,1597334677))>>>0; }
// evolve a base species to what it would be at a level
function atLevel(sp,lv){ let s=SP[sp]; while(s.evo&&lv>=s.evo[0]) s=SP[s.evo[1]]; return s.id; }

// ---------- Interiors ----------
function genLeague(){ const W=9,seg=6,H=seg*5+4,m=mkMap('lg',W,H,T.WALL,'gym'); m.name='Teatro Massimo'; m.sub='The Grand Banquet'; m.league=1;
  for(let y=1;y<H;y++) for(let x=1;x<W-1;x++) put(m,x,y,T.FLOOR); for(let x=0;x<W;x++) if(x!==4) put(m,x,H-1,T.WALL);
  LEAGUE.forEach((L,k)=>{ const y=H-4-k*seg; for(let x=1;x<W-1;x++) if(x!==4) put(m,x,y,T.WALL); m.npcs.push({id:'lg'+k,x:4,y,dir:0,look:L.look,c:L.c,master:k}); });
  m.entry={s:[4,H-2],n:[4,H-2]}; m.south='t19'; m.exitDoor='league'; return m; }
// The roads: villages along a winding path, each with someone who needs something
const ROADBIO={d0:'alp',d2:'alp',d6:'alp',r5:'plain'};
// Where things really are, lon and lat: the towns, and the places along the roads that had no position yet
const TOWNXY=[[7.32,45.74],[7.68,45.07],[8.93,44.41],[9.19,45.46],[11.12,46.07],[12.33,45.44],[13.77,45.65],[11.34,44.49],[11.33,43.32],[12.58,43.35],[13.58,42.85],[12.5,41.9],[13.4,42.35],[14.38,41.81],[14.27,40.85],[16.87,41.12],[16.6,40.67],[15.9,38.68],[9.12,39.22],[13.36,38.12]];
const LEGXY=[[[9.32,44.32],[9.4,44.27],[9.45,44.55],[9.16,44.52],[9.04,44.38]],[[8.64,44.64],[8.47,44.68],[8.21,44.9],[7.68,45.07],[7.94,44.61]],[[10.99,45.44],[11.25,45.42],[11.55,45.55],[11.51,45.87],[12.24,45.67],[12.28,45.22]],[[12.18,44.69],[11.62,44.84],[10.33,44.8],[10.63,44.7],[10.93,44.65],[11.71,44.35]],[[11.1,43.88],[11.25,43.77],[10.5,43.84],[10.31,43.55],[11.33,43.32],[11.68,43.08],[11.67,42.63]],[[12.52,41.85],[12.67,41.72],[13.15,41.74],[12.98,41.55],[13.83,41.49],[13.57,41.21]],[[15.82,39.68],[16.25,39.3],[16.7,39.25],[16.59,38.91],[16.16,38.73],[15.9,38.63],[15.72,38.25]],[[15.55,38.19],[15.29,37.85],[15.09,37.5],[15,37.75],[14.28,37.57],[13.58,37.31],[12.51,38.02]]];
// A town has one road, and it leaves on the side where most of those places are. North: the road goes up, and ends at the top
const GATEN=new Set([4,6,10,17,18]), gateOf=i=>GATEN.has(i)?'n':'s', idOfRoad=c=>c.det!==undefined?'d'+c.det:'r'+c.leg, townOfRoad=id=>CHAP.findIndex(c=>idOfRoad(c[1])===id);
// The places in the order in which you meet them: the nearest one first. In Sicilia the road goes round, and Etna is the last stop
function alongRoad(id,D,XY){ const t=townOfRoad(id), fi=t===8&&typeof CITY!=='undefined'&&CITY[8].n==='Firenze', o=fi?[11.25,43.77]:TOWNXY[t], far=k=>Math.hypot((XY[k][0]-o[0])*.74,XY[k][1]-o[1]); let L=D.s.map((_,k)=>k).sort((a,b)=>far(a)-far(b)); if(id==='r7') L=[6,5,4,0,1,2,3]; if(gateOf(t)==='n') L.reverse(); const own=fi?'Firenze':typeof CITY!=='undefined'?CITY[t].n:''; return Object.assign(D,{t,s:L.map(k=>D.s[k]===own?'Outside '+own:D.s[k]),m:D.m.map(q=>Object.assign({},q,{k:L.indexOf(q.k)}))}); }
const roadOf=id=>{ const n=+id.slice(1); return id[0]==='d'?alongRoad(id,{r:DET[n].r,bio:ROADBIO[id]||DET[n].bio,s:DET[n].s.map(q=>q[0]),m:DET[n].m},DET[n].s.map(q=>[q[1],q[2]])):alongRoad(id,{r:CHAP.find(c=>c[1].leg===n)[0],bio:ROADBIO[id]||ROUTES[n].biome,s:LEGN[n].slice(),m:LEGM[n]},LEGXY[n]); };
function genDetour(id,seed){ if(typeof ZONES!=='undefined'&&ZONES[id]) return genZone(id,seed); const n=+id.slice(1)+(id[0]==='r'?20:0); for(let k=0;k<200;k++){ const m=tryDetour(id,hash(seed,7000+n*97+k)); if(m) return m; } throw Error('road '+id); }
function tryDetour(id,sd){ const D=roadOf(id),n=+id.slice(1),leg=id[0]==='r',r=rng(sd),W=24,N=D.s.length,H=14+N*10,m=mkMap(id,W,H,T.TREE,D.bio); m.road=id; m.detour=n; m.name=D.r; m.signs=[]; const rint=(a,b)=>a+Math.floor(r()*(b-a+1)), line=[];
  const open=(x,y)=>{ if(x>0&&x<W-1&&y>1&&y<H-2&&at(m,x,y)===T.TREE) put(m,x,y,T.GRASS); }, disc=(cx,cy,a,b)=>{ for(let y=cy-b;y<=cy+b;y++) for(let x=cx-a;x<=cx+a;x++) if(((x-cx)/a)**2+((y-cy)/b)**2<=1.15) open(x,y); }, go=(x,y)=>{ line.push([x,y]); put(m,x,y,T.PATH); for(let a=-1;a<=1;a++) for(let b=0;b<=1;b++) open(x+a,y+b); };
  let x=11,y=0; const C=[]; for(;y<4;y++) go(x,y); for(let k=0;k<N;k++){ const ty=8+k*10+rint(0,1), tx=k%2?rint(6,8):rint(15,17); while(y<ty-3){ go(x,y); y++; } while(x!==tx){ go(x,y); x+=Math.sign(tx-x); } while(y<ty){ go(x,y); y++; } go(x,y); C.push([x,y]); disc(x,y,6,4); } while(y<H-5){ go(x,y); y++; } while(x!==11){ go(x,y); x+=Math.sign(11-x); } for(;y<H;y++) go(x,y);
  for(const yy of [0,1,H-2,H-1]) put(m,12,yy,T.PATH);
  const free=(x,y)=>walkable(m,x,y)&&at(m,x,y)!==T.PATH, ok=()=>{ const p=bfs(m,11,0); return p[(H-1)*W+11]>=0&&m.npcs.every(q=>DIRS.some(([a,b])=>p[(q.y+b)*W+q.x+a]>=0))&&m.items.every(q=>p[q.y*W+q.x]>=0); };
  const near=(k,mk)=>{ const [cx,cy]=C[k]; for(let t=0;t<90;t++){ const nx=cx+rint(-5,5),ny=cy+rint(-3,3); if(!free(nx,ny)||m.npcs.some(q=>Math.abs(q.x-nx)+Math.abs(q.y-ny)<3)||m.items.some(q=>q.x===nx&&q.y===ny)) continue; m.npcs.push(mk(nx,ny)); if(ok()) return true; m.npcs.pop(); } return false; };
  // a house or two per village
  C.forEach(([cx,cy],k)=>{ let done=0; for(let t=0;t<60&&!done;t++){ const bx=cx+(k%2?rint(2,4):rint(-7,-5)),by=cy+rint(-2,1); if(bx<1||bx+4>W-1||by<2) continue; let hit=0; for(let a=0;a<4;a++) for(let b=0;b<4;b++) if(at(m,bx+a,by+b)===T.PATH) hit=1; if(hit) continue; for(let a=0;a<4;a++) for(let b=0;b<3;b++) put(m,bx+a,by+b,T.BLD); for(let a=0;a<4;a++) open(bx+a,by+3); m.blds.push({x:bx,y:by,w:4,h:3,k:'hut',c:(k+n)%5}); done=1; } m.signs.push({x:cx,y:cy-3,n:D.s[k]}); }); if(!ok()) return null;
  D.m.forEach((q,j)=>{ if(m&&!near(q.k,(nx,ny)=>({id:id+'m'+j,x:nx,y:ny,dir:0,look:q.look||q.who,mis:leg?{leg:n,j}:{det:n,j}}))) m.bad=1; }); { const RC=ROADCOOKS[D.r], pn=PNAMES.slice(); for(let k=0;k<2;k++){ const cl=RC[k%RC.length],nm=pn.splice(rint(0,pn.length-1),1)[0]; if(!near(Math.floor((k+.5)*N/2),(nx,ny)=>({id:id+'t'+k,x:nx,y:ny,dir:0,look:cl,trainer:{who:`${cl} ${nm}`,cls:cl}}))) m.bad=1; } } if(!near(Math.floor(N/2),(nx,ny)=>({id:id+'h',x:nx,y:ny,dir:0,look:'nonna',healer:1}))) m.bad=1; if(m.bad) return null;
  for(let k=0;k<N-1;k++){ const cy=Math.round((C[k][1]+C[k+1][1])/2)+1; for(let yy=cy-1;yy<=cy+1;yy++) for(let xx=1;xx<W-1;xx++) if([T.GRASS,T.PATH].includes(at(m,xx,yy))&&!npcAt(m,xx,yy)) put(m,xx,yy,T.WHEAT); const sx=C[k][0]+(k%2?1:-1)*rint(3,5); for(let yy=C[k][1]+1;yy<=C[k][1]+3;yy++) for(let xx=sx-2;xx<=sx+2;xx++) if(at(m,xx,yy)===T.GRASS&&!npcAt(m,xx,yy)&&r()<.8) put(m,xx,yy,T.WHEAT); }
  const loot=[['silver',1],['panino',1],['espresso',1],['tiramisu',1],['ice',1]]; for(let k=0,t=0;k<3&&t<80;t++){ const ix=rint(2,W-3),iy=rint(6,H-7); if(!free(ix,iy)) continue; const L=loot[rint(0,4)]; m.items.push({id:`${id}i${k}`,x:ix,y:iy,item:L[0],n:L[1]}); if(ok()) k++; else m.items.pop(); }
  if(D.bio==='volcano') for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++) if(at(m,xx,yy)===T.TREE&&Math.sin(xx*.8+n)+Math.cos(yy*.6)>1.2) put(m,xx,yy,T.WATER); { const k=1+rint(0,N-3), yy=Math.round((C[k][1]+C[k+1][1])/2)-2; if(!['volcano','lagoon'].includes(D.bio)&&r()<.75&&m.npcs.every(q=>q.y<yy-1||q.y>yy+2)&&m.items.every(q=>q.y<yy||q.y>yy+1)&&m.blds.every(q=>q.y>yy+1||q.y+q.h<yy)) for(let xx=0;xx<W;xx++) for(const z of [yy,yy+1]) put(m,xx,z,at(m,xx,z)===T.PATH?T.BRIDGE:T.WATER); }
  for(let q=0;q<W*H;q++) if(m.t[q]===T.GRASS&&r()<.09) m.t[q]=T.FLOWER; if(['coast','beach','lagoon'].includes(D.bio)) for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++) if(at(m,xx,yy)===T.TREE&&(D.bio==='lagoon'?Math.sin(yy*.5+xx*.3+n)>.2:(xx>W-4||xx<2)&&Math.sin(yy*.4+n)>-.5)) put(m,xx,yy,T.WATER);
  // where the road ends, a bus waits: it goes back to town
  { const up=gateOf(D.t)==='n', by=up?1:H-3; for(let a=14;a<17;a++) for(let b=0;b<2;b++) put(m,a,by+b,T.BLD); for(const yy of [by,by+1]) if(!walkable(m,13,yy)) put(m,13,yy,T.GRASS); m.blds.push({x:14,y:by,w:3,h:2,k:'bus'}); m.far=up?'n':'s'; }
  if(!ok()) return null; m.entry={n:[11,1],s:[11,H-2]}; return m; }
// One side of a town is closed: what stands left of the road goes on across it
function closeSide(m,w){ const c=m.cityMid, L=w==='n'?[0,1]:Array.from({length:m.h-m.endY},(_,k)=>m.endY+k); for(const y of L) for(const x of [c,c+1]){ const t=at(m,c-1,y); put(m,x,y,y===0||y===m.h-1?(t===T.WATER?t:T.TREE):t===T.PATH||t===T.PAVE?T.GRASS:t); } if(w==='s'){ let y=m.endY-1; while(y>2&&!walkable(m,c,y)) y--; m.entry={n:m.entry.n,s:[c,y]}; } }
const CHAIN=['t0','d0',...CHAP.slice(1).flatMap((c,k)=>[c[1].det!==undefined?'d'+c[1].det:'r'+c[1].leg,'t'+(k+1)])];
const mapMemo={};
function getMap(id,seed){ if(id.endsWith('/station')&&typeof S!=='undefined'&&S) return genStation(id); const key=id+'.'+seed; let m=mapMemo[key]; if(!m){ const k=id[0]; m=id==='lg'?genLeague():id.startsWith('in/')?(id.includes('/mis:')?genDun(id,seed):id.includes('/castle:')?genCastle(id,seed):genRoom(id,seed)):k==='t'?genTown(+id.slice(1),seed):genDetour(id,seed); if(k==='t'){ const i=+id.slice(1), c=CHAP[i]; if(c){ m.gate=gateOf(i); m[m.gate==='n'?'north':'south']=idOfRoad(c[1]); closeSide(m,m.gate==='n'?'s':'n'); } else { closeSide(m,'n'); closeSide(m,'s'); } } else if(m.road&&m.zone===undefined) m.north=m.south='t'+townOfRoad(id); if(m.road&&typeof specsOf!=='undefined'){ const sp=specsOf(REGMAP(id)); if(sp.length&&m.items[0]){ const q=m.items[0]; q.ing=sp[seed%sp.length]; delete q.item; q.n=1; } } mapMemo[key]=m; } return Object.assign({},m,{npcs:m.npcs.map(q=>Object.assign({},q)),items:m.items.slice()}); }
if (typeof module!=='undefined') module.exports={CHAIN,T,SOLID,getMap,walkable,bfs,at,npcAt,DIRS,atLevel,hash};
