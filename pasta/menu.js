'use strict';
// The menu: written at the Comune when you sign up, and fixed until the contest is over
const menuFixed=()=>Object.keys((S&&S.rg)||{}).find(i=>S.rg[i]), allDishes=()=>[...S.team,...S.box];
// Which courses a contest asks for
const coursesOf=i=>{ const R0=RULES[regOf(i)], n=R0.gaunt?3:R0.courses||1; return R0.only?[R0.only]:[...new Set(n===1?['p']:MENU.slice(0,n))]; };
// The dish that lost here last time stays at home, unless you know too few
const banOf=i=>{ const b=(S.ban||{})[i]; return b!==undefined&&allDishes().length>teamMax()?b:undefined; };
const lvNow=m=>Math.max(m.lv,Math.floor(teamRef())-4);
async function menuPage(i){ const reg=regOf(i), C=CONTESTS[reg], R0=RULES[reg], J=juryOf(i), ban=banOf(i), need=coursesOf(i), mx=teamMax(), all=allDishes(); let sel=(S.draft&&S.draft.i===i?S.draft.sel.filter(s=>all.some(m=>m.sp===s)):S.team.map(m=>m.sp)).filter(s=>s!==ban).slice(0,mx), tab=need[0];
  const val=m=>(SP[m.sp].reg===reg?3:0)+(fits({sp:m.sp,ex:[]},reg)?2:0)+lvNow(m)*.05;
  while(true){ const miss=need.filter(c=>!sel.some(s=>SP[s].course===c)), L=all.filter(m=>SP[m.sp].course===tab).sort((a,b)=>val(b)-val(a)), can=c=>all.some(m=>SP[m.sp].course===c&&m.sp!==ban);
    openPanel('Your menu',`${stripJ(J,{camp:R0.camps,head:R0.head})}<div class="rl"><span>${esc(C.t)}</span><span class="rule">${esc(R0.t)}</span></div>
     <div class="mnu n${mx}">${[...Array(mx).keys()].map(k=>sel[k]!==undefined?`<button data-out="${sel[k]}">${spr(sel[k])}</button>`:'<i></i>').join('')}</div>
     <p class="mnw ${miss.length?'bad':''}">${miss.length?`They will ask for ${miss.map(c=>`${c==='a'?'an':'a'} ${COURSES[c][0].toLowerCase()}`).join(' and ')}${miss.some(can)?'':', and you do not know any yet'}.`:`They will ask for: ${need.map(c=>COURSES[c][0].toLowerCase()).join(', ')}. You have it.`}</p>
     <div class="tabs four">${Object.keys(COURSES).map(k=>`<button class="${k===tab?'on':''}" data-c="${k}">${COURSES[k][1]}${need.includes(k)?' ·':''}</button>`).join('')}</div>
     <div class="grid three">${L.map(m=>{ const s=SP[m.sp], on=sel.includes(m.sp), b=m.sp===ban; return `<button class="cell ${on?'sel':''}" data-i="${m.sp}" ${b?'disabled':''}>${spr(m.sp)}<br>${esc(s.n)}<br><em class="ti">${b?'It lost. Not tonight':`${topIc(dishProfile(m.sp))}`}</em>${s.reg===reg?`<u>${esc(reg)}</u>`:''}<small>Lv ${lvNow(m)}</small></button>`; }).join('')||'<p>None yet.</p>'}</div>
     <div class="stick"><button class="btn pri" data-go ${sel.length?'':'disabled'}>Sign up, € ${feeOf(i)}<small>${sel.length} of ${mx} dishes. After this the menu is fixed</small></button></div>`,'Back','€ '+S.money);
    const b=await panelPick('[data-go],[data-c],[data-i],[data-out]'); if(!b){ S.draft={i,sel}; save(); closePanel(); return false; } const d=b.dataset; if('go' in d) break; if(d.c) tab=d.c; if(d.out) sel=sel.filter(s=>s!==+d.out); if(d.i){ const s=+d.i; if(sel.includes(s)) sel=sel.filter(q=>q!==s); else if(sel.length<mx) sel=[...sel,s]; else toast(`${mx} at most. Tap one above to take it out`); } }
  delete S.draft; closePanel(); const out=[]; for(const s of sel) out.push(catchUp(all.find(m=>m.sp===s))); S.team=out; S.box=all.filter(m=>!out.includes(m)); save(); return true; }
