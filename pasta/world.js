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

// ---------- Towns ----------
function genTown(i,seed){ const D=TOWNS[i],r=rng(hash(seed,500+i)),W=20,H=30,m=mkMap('t'+i,W,H,T.GRASS,'town'); m.town=i; m.name=D.n; m.sub=D.reg;
  for(let y=0;y<H;y++) for(const x of [0,W-1]) put(m,x,y,T.TREE);
  for(let x=0;x<W;x++){ if(!(i>0&&x>=9&&x<=10)) put(m,x,0,T.TREE); if(!(i<8&&x>=9&&x<=10)) put(m,x,H-1,T.TREE); }
  for(let y=i>0?0:2;y<H-(i<8?0:2);y++) for(let x=8;x<=11;x++) if(y>1&&y<H-2||x===9||x===10) put(m,x,y,T.PATH);
  let kinds=['trattoria','bottega','bar','nonna','station','house','mark']; if(D.gym) kinds.splice(2,0,'gym'); else if(i===8) kinds.splice(2,0,'league'); else kinds.push('home');
  const first=['trattoria','bottega'], rest=kinds.filter(k=>!first.includes(k)); for(let k=rest.length-1;k>0;k--){ const j=Math.floor(r()*(k+1)); [rest[k],rest[j]]=[rest[j],rest[k]]; }
  kinds=[...first,...rest];
  kinds.forEach((k,j)=>{ const bx=j%2?13:1,by=2+Math.floor(j/2)*7; m.blds.push({x:bx,y:by,w:6,h:4,k}); for(let y=0;y<4;y++) for(let x=0;x<6;x++) put(m,bx+x,by+y,T.BLD);
    const dx=bx+(j%2?2:3); put(m,dx,by+3,T.DOOR); m.doors[dx+','+(by+3)]=k; const a=Math.min(dx,8),b=Math.max(dx,11); for(let x=a;x<=b;x++) put(m,x,by+4,T.PATH); });
  for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) if(at(m,x,y)===T.GRASS&&r()<.16) put(m,x,y,T.FLOWER);
  if(i===3) for(let y=1;y<H-1;y++) for(const x of [7,12]) put(m,x,y,at(m,x,y)===T.PATH?T.BRIDGE:T.WATER);
  const spots=[[8,8],[11,14],[8,21]]; const looks=['nonno','woman','kid'];
  D.npc.forEach((s,k)=>m.npcs.push({id:`t${i}n${k}`,x:spots[k][0],y:spots[k][1],dir:0,look:looks[k],say:[].concat(s)}));
  m.npcs.push({id:`t${i}m`,x:11,y:22,dir:0,look:'kid',mini:i});
  m.entry={n:[9,1],s:[9,H-2],door:null}; m.north=i>0?'r'+(i-1):null; m.south=i<8?'r'+i:null; return m; }

// ---------- Routes ----------
function trainerTeam(i,k,n,r,lv){ const pool=ROUTES[i].pool,c=1+(k>1?1:0)+(k>3&&i>1?1:0)+(i>4&&r()<.4?1:0), team=[];
  for(let j=0;j<Math.min(c,4);j++){ const p=pool[Math.floor(r()*pool.length)][0]; const L=lv+(j===c-1?1:0)-(c>2?1:0); team.push([atLevel(byName(p),L),L]); } return team; }
function genRoute(i,seed){ for(let k=0;k<60;k++){ const m=tryRoute(i,hash(seed,900+i*61+k)); if(m) return m; } throw Error('route '+i); }
function tryRoute(i,sd){ const D=ROUTES[i],r=rng(sd),W=22,H=D.len,cave=D.biome==='cave',m=mkMap('r'+i,W,H,T.TREE,D.biome); m.route=i; m.name=D.n; m.sub='Lv '+D.lv.join('–'); m.dark=cave;
  const rint=(a,b)=>a+Math.floor(r()*(b-a+1)), open=cave?T.FLOOR:T.GRASS, line=[];
  const disc=(cx,cy,rad)=>{ for(let y=cy-rad;y<=cy+rad;y++) for(let x=cx-rad;x<=cx+rad;x++) if(x>0&&x<W-1&&y>1&&y<H-2&&(x-cx)**2+(y-cy)**2<=rad*rad+1&&at(m,x,y)===T.TREE) put(m,x,y,open); };
  const go=(x,y)=>{ if(at(m,x,y)!==T.PATH) line.push([x,y]); put(m,x,y,T.PATH); if(y>1&&y<H-2) for(let a=-1;a<=1;a++) for(let b=0;b<=1;b++) if(at(m,x+a,y+b)===T.TREE&&x+a>0&&x+a<W-1&&y+b>1&&y+b<H-2) put(m,x+a,y+b,open); };
  let x=10,y=0; const wps=[]; for(;y<3;y++) go(x,y); while(y<H-9){ const ny=Math.min(H-7,y+rint(5,7)), nx=wps.length%2?rint(3,8):rint(13,18); for(;y<ny;y++) go(x,y); while(x!==nx){ go(x,y); x+=Math.sign(nx-x); } go(x,y); wps.push([x,y]); disc(x,y,rint(2,3)); }
  while(y<H-4){ go(x,y); y++; } while(x!==10){ go(x,y); x+=Math.sign(10-x); } for(;y<H;y++) go(x,y);
  for(const yy of [0,1,H-2,H-1]) put(m,11,yy,T.PATH);
  // dead ends with treasure
  const itemsAt=[]; wps.forEach(([wx,wy],k)=>{ if(k%2===1&&k>wps.length-1) return; const dir=wx<11?1:-1, len=rint(6,10); let ex=wx; for(let s=0;s<len;s++){ ex=wx+dir*s; if(ex<2||ex>W-3) break; if(at(m,ex,wy+2)===T.TREE) put(m,ex,wy+2,open); if(at(m,ex,wy+3)===T.TREE&&wy+3<H-2) put(m,ex,wy+3,open); } ex=clamp(ex,2,W-3); disc(ex,wy+2,1); itemsAt.push([ex,wy+2]); });
  // wheat
  const wheat=(cx,cy,rad)=>{ for(let yy=cy-rad;yy<=cy+rad;yy++) for(let xx=cx-rad-1;xx<=cx+rad+1;xx++) if([T.GRASS,T.FLOWER].includes(at(m,xx,yy))&&(xx-cx)**2*.6+(yy-cy)**2<=rad*rad+r()) put(m,xx,yy,T.WHEAT); };
  if(!cave){ wps.forEach(([wx,wy])=>{ if(r()<.8) wheat(wx+rint(-2,2),wy+rint(-1,2),rint(2,3)); }); itemsAt.forEach(([a,b])=>wheat(a,b,2));
    for(let k=0;k<4;k++){ const yy=Math.floor(H*(k+1)/5)+rint(-1,1); for(let q=yy;q<yy+2;q++) for(let xx=1;xx<W-1;xx++) if([T.GRASS,T.PATH].includes(at(m,xx,q))) put(m,xx,q,T.WHEAT); }
    for(let q=0;q<W*H;q++) if(m.t[q]===T.GRASS&&r()<.08) m.t[q]=T.FLOWER; }
  // water
  if(['coast','lagoon','beach'].includes(D.biome)) for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++){ if(at(m,xx,yy)!==T.TREE) continue; const n=Math.sin(xx*.7+i)+Math.cos(yy*.45+xx*.2+sd%7); if(D.biome==='lagoon'?n>-.2:(xx>W-6?n>-1.2:n>1.3)) put(m,xx,yy,T.WATER); }
  if(D.biome==='volcano') for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++) if(at(m,xx,yy)===T.TREE&&Math.sin(xx*.8+sd%5)+Math.cos(yy*.6)>1.1) put(m,xx,yy,T.WATER);
  // items
  const loot=[['fork',2],['focaccia',2],['aglio',1],['espresso',2],['tiramisu',1],['silver',2],['ice',2],['panino',2],['goldf',1]];
  itemsAt.forEach(([a,b],k)=>{ const L=k===0&&i>1?['goldf',1]:loot[Math.min(loot.length-1,rint(0,4)+Math.min(i,3))]; m.items.push({id:`r${i}i${k}`,x:a,y:b,item:L[0],n:L[1]}); });
  for(let k=0;k<4;k++){ const c=line[rint(8,line.length-8)]; const ing=pickR(Object.keys(INGS),r),ix=c[0]+pickR([-1,1],r); if(walkable(m,ix,c[1])&&!m.items.some(q=>q.x===ix&&q.y===c[1])) m.items.push({id:`r${i}g${k}`,x:ix,y:c[1],ing,n:rint(1,2)}); }
  // trainers and healer
  const ok=()=>{ const p=bfs(m,10,0); if(p[(H-1)*W+10]<0) return false; return m.items.every(q=>p[q.y*W+q.x]>=0)&&m.npcs.every(n=>DIRS.some(([a,b])=>n.x+a>=0&&p[(n.y+b)*W+n.x+a]>=0)); };
  const place=(frac,mk)=>{ for(let t=0;t<40;t++){ const c=line[clamp(Math.floor(line.length*frac)+rint(-4,4),6,line.length-6)], ds=[2,3,0,1].map(d=>[d,...DIRS[d]]), [d,dx,dy]=ds[rint(0,3)], q=rint(1,2), nx=c[0]-dx*q, ny=c[1]-dy*q;
      if(ny<3||ny>H-4||!walkable(m,nx,ny)||at(m,nx,ny)===T.PATH||m.items.some(z=>z.x===nx&&z.y===ny)||(q===2&&!walkable(m,nx+dx,ny+dy))) continue; const n=mk(nx,ny,d); m.npcs.push(n); if(ok()) return true; m.npcs.pop(); } return false; };
  const names=PNAMES.slice(); const cls=CLASSES[D.biome];
  for(let k=0;k<D.tr;k++){ const lv=Math.round(D.lv[0]+(D.lv[1]-D.lv[0])*k/(D.tr-1)), c=cls[rint(0,cls.length-1)], nm=names.splice(rint(0,names.length-1),1)[0];
    if(!place((k+1)/(D.tr+1.2),(nx,ny,d)=>({id:`r${i}t${k}`,x:nx,y:ny,dir:d,look:c,trainer:{who:`${c} ${nm}`,cls:c,team:trainerTeam(i,k,D.tr,r,lv),lv}}))) return null; }
  if(!place(.55,(nx,ny,d)=>({id:`r${i}h`,x:nx,y:ny,dir:d,look:'nonna',healer:1}))) return null;
  if(!ok()) return null;
  m.entry={n:[10,1],s:[10,H-2]}; m.north='t'+i; m.south='t'+(i+1); return m; }

// ---------- Interiors ----------
const GYM=["#############","#sssss#sssss#","#...........#","#.....C.....#","#...........#","######.######","#...........#","#.ssssssss..#","#.........2.#","#.ssssssssss#","#...........#","#ssssssssss.#","#.1.........#","#...........#","#.ssss.ssss.#","#...........#","######.######"];
function genGym(i){ const D=TOWNS[i].gym,W=13,H=GYM.length,m=mkMap('g'+i,W,H,T.FLOOR,'gym'); m.gym=i; m.name=typeof HOUSES!=='undefined'?HOUSES[TOWNS[i].reg].n:'Cucina'; m.sub=''; const r=rng(4000+i);
  GYM.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c==='#') put(m,x,y,T.WALL); if(c==='s') put(m,x,y,T.STOVE);
    if(c==='1'||c==='2'){ const k=+c,cl=CLASSES.gym[(i+k)%3],pool=SP.filter(s=>s.types.includes(D.t)&&!s.legend&&s.st===0&&s.n!=="Maltagliati"); const L=D.lv-4+k; m.npcs.push({id:`g${i}t${k}`,x,y,dir:c==='1'?3:2,look:'chef',c:TYPES[D.t].c,trainer:{who:`${cl} ${PNAMES[(i*5+k*3)%PNAMES.length]}`,cls:cl,lv:L,team:Array.from({length:i<2?1+(k>1):2},()=>[atLevel(pool[Math.floor(r()*pool.length)].id,L),L])}}); }
    if(c==='C') m.npcs.push({id:`g${i}c`,x,y,dir:0,look:'chef',c:TYPES[D.t].c,chef:i}); }));
  m.entry={s:[6,H-2],n:[6,H-2]}; m.south='t'+i; m.exitDoor='gym'; return m; }
function genLeague(){ const W=9,seg=6,H=seg*5+4,m=mkMap('lg',W,H,T.WALL,'gym'); m.name='Teatro Massimo'; m.sub='The Grand Banquet'; m.league=1;
  for(let y=1;y<H;y++) for(let x=1;x<W-1;x++) put(m,x,y,T.FLOOR); for(let x=0;x<W;x++) if(x!==4) put(m,x,H-1,T.WALL);
  LEAGUE.forEach((L,k)=>{ const y=H-4-k*seg; for(let x=1;x<W-1;x++) if(x!==4) put(m,x,y,T.WALL); m.npcs.push({id:'lg'+k,x:4,y,dir:0,look:L.look,c:L.c,master:k}); });
  m.entry={s:[4,H-2],n:[4,H-2]}; m.south='t8'; m.exitDoor='league'; return m; }
// The twelve newer regions: villages along a winding road, each with someone who needs something
function genDetour(n,seed){ for(let k=0;k<80;k++){ const m=tryDetour(n,hash(seed,7000+n*97+k)); if(m) return m; } throw Error('detour '+n); }
function tryDetour(n,sd){ const D=DET[n],r=rng(sd),W=24,N=D.s.length,H=14+N*10,m=mkMap('d'+n,W,H,T.TREE,D.bio); m.detour=n; m.name=D.r; m.signs=[]; const rint=(a,b)=>a+Math.floor(r()*(b-a+1)), line=[];
  const open=(x,y)=>{ if(x>0&&x<W-1&&y>1&&y<H-2&&at(m,x,y)===T.TREE) put(m,x,y,T.GRASS); }, disc=(cx,cy,a,b)=>{ for(let y=cy-b;y<=cy+b;y++) for(let x=cx-a;x<=cx+a;x++) if(((x-cx)/a)**2+((y-cy)/b)**2<=1.15) open(x,y); }, go=(x,y)=>{ line.push([x,y]); put(m,x,y,T.PATH); for(let a=-1;a<=1;a++) for(let b=0;b<=1;b++) open(x+a,y+b); };
  let x=11,y=0; const C=[]; for(;y<4;y++) go(x,y); for(let k=0;k<N;k++){ const ty=8+k*10+rint(0,1), tx=k%2?rint(6,8):rint(15,17); while(y<ty-3){ go(x,y); y++; } while(x!==tx){ go(x,y); x+=Math.sign(tx-x); } while(y<ty){ go(x,y); y++; } go(x,y); C.push([x,y]); disc(x,y,6,4); } while(y<H-5){ go(x,y); y++; } while(x!==11){ go(x,y); x+=Math.sign(11-x); } for(;y<H;y++) go(x,y);
  for(const yy of [0,1,H-2,H-1]) put(m,12,yy,T.PATH);
  const free=(x,y)=>walkable(m,x,y)&&at(m,x,y)!==T.PATH, ok=()=>{ const p=bfs(m,11,0); return p[(H-1)*W+11]>=0&&m.npcs.every(q=>DIRS.some(([a,b])=>p[(q.y+b)*W+q.x+a]>=0))&&m.items.every(q=>p[q.y*W+q.x]>=0); };
  const near=(k,mk)=>{ const [cx,cy]=C[k]; for(let t=0;t<90;t++){ const nx=cx+rint(-5,5),ny=cy+rint(-3,3); if(!free(nx,ny)||m.npcs.some(q=>Math.abs(q.x-nx)+Math.abs(q.y-ny)<3)||m.items.some(q=>q.x===nx&&q.y===ny)) continue; m.npcs.push(mk(nx,ny)); if(ok()) return true; m.npcs.pop(); } return false; };
  // a house or two per village
  C.forEach(([cx,cy],k)=>{ let done=0; for(let t=0;t<60&&!done;t++){ const bx=cx+(k%2?rint(2,4):rint(-7,-5)),by=cy+rint(-2,1); if(bx<1||bx+4>W-1||by<2) continue; let hit=0; for(let a=0;a<4;a++) for(let b=0;b<4;b++) if(at(m,bx+a,by+b)===T.PATH) hit=1; if(hit) continue; for(let a=0;a<4;a++) for(let b=0;b<3;b++) put(m,bx+a,by+b,T.BLD); for(let a=0;a<4;a++) open(bx+a,by+3); m.blds.push({x:bx,y:by,w:4,h:3,k:'hut',c:(k+n)%5}); done=1; } m.signs.push({x:cx,y:cy-3,n:D.s[k][0]}); }); if(!ok()) return null;
  D.m.forEach((q,j)=>{ if(m&&!near(q.k,(nx,ny)=>({id:'d'+n+'m'+j,x:nx,y:ny,dir:0,look:q.look,mis:{det:n,j}}))) m.bad=1; }); if(D.boss&&!near(D.boss.k,(nx,ny)=>({id:'d'+n+'b',x:nx,y:ny,dir:0,look:'chef',dboss:n}))) m.bad=1; if(!near(Math.floor(N/2),(nx,ny)=>({id:'d'+n+'h',x:nx,y:ny,dir:0,look:'nonna',healer:1}))) m.bad=1; if(m.bad) return null;
  for(let k=0;k<N-1;k++){ const cy=Math.round((C[k][1]+C[k+1][1])/2)+1; for(let yy=cy-1;yy<=cy+1;yy++) for(let xx=1;xx<W-1;xx++) if([T.GRASS,T.PATH].includes(at(m,xx,yy))&&!npcAt(m,xx,yy)) put(m,xx,yy,T.WHEAT); const sx=C[k][0]+(k%2?1:-1)*rint(3,5); for(let yy=C[k][1]+1;yy<=C[k][1]+3;yy++) for(let xx=sx-2;xx<=sx+2;xx++) if(at(m,xx,yy)===T.GRASS&&!npcAt(m,xx,yy)&&r()<.8) put(m,xx,yy,T.WHEAT); }
  const loot=[['silver',2],['panino',2],['espresso',2],['tiramisu',1],['ice',2]]; for(let k=0,t=0;k<4&&t<80;t++){ const ix=rint(2,W-3),iy=rint(6,H-7); if(!free(ix,iy)) continue; const L=loot[rint(0,4)]; m.items.push({id:`d${n}i${k}`,x:ix,y:iy,item:L[0],n:L[1]}); if(ok()) k++; else m.items.pop(); }
  for(let q=0;q<W*H;q++) if(m.t[q]===T.GRASS&&r()<.09) m.t[q]=T.FLOWER; if(['coast','beach'].includes(D.bio)) for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++) if(at(m,xx,yy)===T.TREE&&(xx>W-4||xx<2)&&Math.sin(yy*.4+n)>-.5) put(m,xx,yy,T.WATER);
  if(!ok()) return null; m.entry={n:[11,1],s:[11,H-2]}; return m; }
// People with a task on the eight roads, near the town they belong to
function addTasks(m,i,seed){ const r=rng(hash(seed,8800+i)),T_=m.npcs.filter(q=>q.trainer).sort((a,b)=>+a.id.split('t')[1]-+b.id.split('t')[1]), ok=()=>{ const p=bfs(m,10,0); return p[(m.h-1)*m.w+10]>=0&&m.npcs.every(q=>DIRS.some(([a,b])=>p[(q.y+b)*m.w+q.x+a]>=0))&&m.items.every(q=>p[q.y*m.w+q.x]>=0); }; m.signs=T_.map((q,k)=>LEGN[i][k]&&{x:q.x,y:q.y-2,n:LEGN[i][k]}).filter(Boolean);
  LEGM[i].forEach((q,j)=>{ const c=T_[Math.min(q.k,T_.length-1)]; for(let t=0;t<900;t++){ const R=4+Math.floor(t/120)*2,x=c.x+Math.floor((r()*2-1)*R),y=c.y+Math.floor((r()*2-1)*R); if(y<4||y>m.h-5||!walkable(m,x,y)||[1,0].includes(+(at(m,x,y)===T.PATH))&&at(m,x,y)===T.PATH||m.npcs.some(z=>Math.abs(z.x-x)+Math.abs(z.y-y)<3)||m.items.some(z=>z.x===x&&z.y===y)) continue; if(T_.some(z=>{ const [dx,dy]=DIRS[z.dir]; for(let s=1;s<5;s++) if(z.x+dx*s===x&&z.y+dy*s===y) return true; })) continue; m.npcs.push({id:'l'+i+'m'+j,x,y,dir:0,look:q.look,mis:{leg:i,j}}); if(ok()) return; m.npcs.pop(); } throw Error('task '+i+'.'+j); }); return m; }
// One world, walked from north to south
const CHAIN=['t0','r0','t1','r1','t2','d0','d1','d2','r2','t3','d3','r3','t4','r4','d4','d5','t5','d6','d7','r5','d8','t6','d9','d10','r6','t7','d11','r7','t8'];
const mapMemo={};
function getMap(id,seed){ const key=id+'.'+seed; let m=mapMemo[key]; if(!m){ const k=id[0],n=+id.slice(1); m=id==='lg'?genLeague():k==='d'?genDetour(n,seed):k==='t'?genTown(n,seed):k==='r'?addTasks(genRoute(n,seed),n,seed):genGym(n); const c=CHAIN.indexOf(id); if(c>=0){ m.north=CHAIN[c-1]||null; m.south=CHAIN[c+1]||null; } if((k==='r'||k==='d')&&typeof specsOf!=='undefined'){ const sp=specsOf(REGMAP(id)); if(sp.length) m.items.filter(q=>q.item).forEach((q,j)=>{ if(j%3!==2){ q.ing=sp[j%sp.length]; delete q.item; q.n=1; } }); } mapMemo[key]=m; } return Object.assign({},m,{npcs:m.npcs.map(q=>Object.assign({},q)),items:m.items.slice()}); }
if (typeof module!=='undefined') module.exports={CHAIN,T,SOLID,getMap,walkable,bfs,at,npcAt,DIRS,atLevel,trainerTeam,hash};
