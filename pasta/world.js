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
const roadOf=id=>{ const n=+id.slice(1); return id[0]==='d'?{r:DET[n].r,bio:ROADBIO[id]||DET[n].bio,s:DET[n].s.map(q=>q[0]),m:DET[n].m}:{r:CHAP.find(c=>c[1].leg===n)[0],bio:ROADBIO[id]||ROUTES[n].biome,s:LEGN[n],m:LEGM[n]}; };
function genDetour(id,seed){ const n=+id.slice(1)+(id[0]==='r'?20:0); for(let k=0;k<200;k++){ const m=tryDetour(id,hash(seed,7000+n*97+k)); if(m) return m; } throw Error('road '+id); }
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
  if(!ok()) return null; m.entry={n:[11,1],s:[11,H-2]}; return m; }
const CHAIN=['t0','d0',...CHAP.slice(1).flatMap((c,k)=>[c[1].det!==undefined?'d'+c[1].det:'r'+c[1].leg,'t'+(k+1)])];
const mapMemo={};
function getMap(id,seed){ if(id.endsWith('/station')&&typeof S!=='undefined'&&S) return genStation(id); const key=id+'.'+seed; let m=mapMemo[key]; if(!m){ const k=id[0]; m=id==='lg'?genLeague():id.startsWith('in/')?genRoom(id,seed):k==='t'?genTown(+id.slice(1),seed):genDetour(id,seed); { const n=k==='t'&&CHAP[+id.slice(1)]; if(n) m.north=m.south=n[1].det!==undefined?'d'+n[1].det:'r'+n[1].leg; else if(m.road) m.north=m.south='t'+CHAP.findIndex(c=>c[1].det!==undefined?'d'+c[1].det===id:'r'+c[1].leg===id); } if(m.road&&typeof specsOf!=='undefined'){ const sp=specsOf(REGMAP(id)); if(sp.length&&m.items[0]){ const q=m.items[0]; q.ing=sp[seed%sp.length]; delete q.item; q.n=1; } } mapMemo[key]=m; } return Object.assign({},m,{npcs:m.npcs.map(q=>Object.assign({},q)),items:m.items.slice()}); }
if (typeof module!=='undefined') module.exports={CHAIN,T,SOLID,getMap,walkable,bfs,at,npcAt,DIRS,atLevel,hash};
