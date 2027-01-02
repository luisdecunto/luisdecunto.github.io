'use strict';
// Scopa: 40-card Italian game. Pure rules first, then UI.
const SUITS=[['denari','●'],['coppe','♥︎'],['spade','▲'],['bastoni','■']], FACE={1:'A',8:'F',9:'C',10:'R'}, PRIM=[0,16,12,13,14,15,18,21,10,10,10];
const ScopaRules={
  deck(f){ const d=[]; for(let s=0;s<4;s++) for(let v=1;v<=10;v++) d.push({s,v}); for(let i=39;i>0;i--){ const j=Math.floor(f()*(i+1)); [d[i],d[j]]=[d[j],d[i]]; } return d; },
  captures(c,table){ const one=table.filter(t=>t.v===c.v).map(t=>[t]); if(one.length) return one; const out=[],n=table.length;
    for(let m=1;m<1<<n;m++){ let s=0; const p=[]; for(let i=0;i<n;i++) if(m>>i&1){ s+=table[i].v; p.push(table[i]); } if(s===c.v) out.push(p); } return out; },
  worth(cs){ return cs.reduce((a,c)=>a+1+(c.s===0?1.2:0)+(c.s===0&&c.v===7?9:0)+(c.v===7?2.5:c.v===6?.8:0),0); },
  risk(t){ const s=t.reduce((a,c)=>a+c.v,0); return t.length&&s<=10?5:0; },
  ai(hand,table,last){ let best=null,bs=-1e9; for(const c of hand){ const cp=this.captures(c,table);
      if(!cp.length){ const t=[...table,c]; const sc=-this.worth([c])*1.3-this.risk(t); if(sc>bs){bs=sc;best={c,take:null};} }
      for(const take of cp){ const rest=table.filter(x=>!take.includes(x)); const sc=this.worth([c,...take])+(rest.length||last?0:9)-this.risk(rest); if(sc>bs){bs=sc;best={c,take};} } } return best; },
  prim(p){ let s=0; for(let k=0;k<4;k++) s+=Math.max(0,...p.filter(c=>c.s===k).map(c=>PRIM[c.v])); return s; },
  score(a,b,sa,sb){ const r=[['Cards',a.length,b.length],['Coins',a.filter(c=>c.s===0).length,b.filter(c=>c.s===0).length],['Primiera',this.prim(a),this.prim(b)]].map(([n,x,y])=>[n,x>y?1:0,y>x?1:0,`${x}–${y}`]);
    const sb7=a.some(c=>c.s===0&&c.v===7); r.push(['Settebello',sb7?1:0,sb7?0:1,sb7?'you':'them']); r.push(['Scope',sa,sb,'']); return r; },
};
async function playScopa(foe,target){ const wait=ms=>new Promise(r=>setTimeout(r,ms)), tot=[0,0]; let dealer=Math.random()<.5?0:1;
  const card=(c,cl)=>`<div class="card ${c.s===0?'den':''} ${cl||''}">${FACE[c.v]||c.v}<span class="su${c.s}">${SUITS[c.s][1]}</span><small>${c.v>7||c.v===1?c.v:''}</small></div>`;
  let quit=false, up=0;
  while(true){ let d; do d=ScopaRules.deck(Math.random); while(d.slice(-4).filter(c=>c.v===10).length>2);
    const table=d.splice(-4), hand=[[],[]], pile=[[],[]], sc=[0,0]; let turn=1-dealer,lastCap=null,msg=turn?`${foe} plays first.`:'You play first. Tap a card. Suits: ● coins, ♥︎ cups, ▲ swords, ■ clubs.';
    const draw=(hot)=>{ openPanel(`Scopa · ${tot[0]}–${tot[1]}`,`<div class="sc">${hand[1].map(()=>'<div class="card bk"></div>').join('')||'<div style="height:90px"></div>'}</div><div class="table"><div class="sc">${table.map(c=>card(c,hot&&hot.includes(c)?'hot':'')).join('')||'<b style="color:#fff">empty table</b>'}</div></div><p style="text-align:center;font-weight:700;min-height:44px">${msg}</p><div class="sc">${hand[0].map((c,i)=>card(c).replace('<div','<button data-i="'+i+'"').replace(/div>$/,'button>')).join('')}</div><p style="text-align:center;font-size:13px">Taken: you ${pile[0].length}${sc[0]?` (${sc[0]} scope)`:''} · ${esc(foe)} ${pile[1].length}${sc[1]?` (${sc[1]} scope)`:''} · deck ${d.length}</p>`,'Quit'); const qb=$('#panel .ph button'); if(qb) qb.onclick=()=>{ if(!panelCb) up=1; }; };
    while(d.length||hand[0].length||hand[1].length){ if(!hand[0].length&&!hand[1].length) for(const h of hand) h.push(...d.splice(0,3));
      let play; const last=!d.length&&hand[0].length+hand[1].length===1;
      if(turn===0){ draw(); const i=up?null:await panelPick('[data-i]'); up=0; if(i===null){ if(await choose('Leave the table? Then your money stays on it.',['Keep playing','Leave'])===1){ quit=true; break; } continue; }
        const c=hand[0][+i.dataset.i], cp=ScopaRules.captures(c,table); let take=cp[0]||null; if(cp.length>1){ const k=await choose('Take which cards?',cp.map(p=>p.map(x=>(FACE[x.v]||x.v)+SUITS[x.s][1]).join(' + ')).concat('Cancel')); if(k===cp.length) continue; take=cp[k]; } play={c,take}; }
      else { draw(); await wait(600); play=ScopaRules.ai(hand[1],table,last); }
      const {c,take}=play; snd('card',.6); hand[turn].splice(hand[turn].indexOf(c),1); const who=turn?foe:'You', cn=(FACE[c.v]||c.v)+SUITS[c.s][1];
      if(take){ msg=`${who} played ${cn}, took ${take.map(x=>(FACE[x.v]||x.v)+SUITS[x.s][1]).join(' + ')}`; draw(take); await wait(turn?1100:550); for(const x of take) table.splice(table.indexOf(x),1); pile[turn].push(c,...take); lastCap=turn; if(!table.length&&!last){ sc[turn]++; msg+=' Scopa.'; } }
      else { table.push(c); msg=`${who} played ${cn}.`; }
      turn=1-turn; }
    if(quit) return false; if(lastCap!==null) pile[lastCap].push(...table); const r=ScopaRules.score(pile[0],pile[1],sc[0],sc[1]); r.forEach(x=>{ tot[0]+=x[1]; tot[1]+=x[2]; }); dealer=1-dealer;
    const done=!target?tot[0]!==tot[1]:(Math.max(...tot)>=target&&tot[0]!==tot[1]);
    openPanel('Scopa · scores',`<table><tr><th></th><th>You</th><th>${esc(foe)}</th><th></th></tr>${r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}<tr><th>Total</th><th>${tot[0]}</th><th>${tot[1]}</th><th>${target?'to '+target:''}</th></tr></table><p></p><button class="btn pri" data-go>${done?'Finish':'Next deal'}</button>`,''); await panelPick('[data-go]');
    if(done) return tot[0]>tot[1]; } }
const SCOPA_HELP=`<p>Play one card per turn. It <b>captures</b> a table card of the same value, or several cards that add up to it. If a single matching card is there, you must take that one. No match: your card stays on the table.</p><p>F, C and R (jack, knight, king) count 8, 9 and 10.</p><p><b>Scopa:</b> clearing the table earns a point (not on the last card).</p><p><b>End of deal, one point each:</b> most cards, most coins ●, the settebello (7 of coins), and the primiera (best card in each suit; sevens are best, then sixes, then aces).</p>`;
if (typeof module!=='undefined') module.exports={ScopaRules};
