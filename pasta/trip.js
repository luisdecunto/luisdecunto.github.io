'use strict';
// How long is the journey? The long way: twenty regions. The short trip: eight big cities, a kinder jury and more time at the stove
const LONG=[...Array(20).keys()], TRIP8=[0,1,3,5,7,11,14,19];
const needL=()=>S&&S.short?TRIP8:LONG, needN=()=>needL().length, inTrip=i=>i>19||needL().includes(i), doneN=()=>needL().filter(hasWon).length, allDone=()=>doneN()>=needN();
// Where a city stands on the way: 0 is the first one
const stepOf=i=>{ const k=needL().indexOf(i); return k<0?i:k; }, meAt=()=>needL()[Math.min(needN()-1,doneN())], NUMW=n=>({2:'two',3:'three',8:'eight',20:'twenty'})[n]||n, NUMC=n=>NUMW(n)[0].toUpperCase()+NUMW(n).slice(1);
let NSIG=3; function setTrip(){ NSIG=S&&S.short?2:3; }
// How much wider the green is on the short trip
const wideBy=()=>S&&S.short?1.45:1;
async function tripPage(){ const s=S.short, c=await over(()=>choose(s?`You are on the short trip: ${doneN()} of 8 cities.`:`You are going the long way: ${doneN()} of 20 regions.`,[s?['Go the long way from here','Twenty regions. Everything you have won counts, and the juries are stricter']:['Make it a short trip','Eight big cities. Kinder juries, more time at the stove, two signatures, a shorter Disfida'],'Leave it as it is'],'The journey')); if(c) return; S.short=s?0:1; setTrip(); goalDirty=1; save(); hud(); toast(S.short?`Eight cities. You have ${doneN()} of them`:`Twenty regions. You have ${doneN()} of them`); }
// The short Disfida starts at the quarter-final. The first two did not turn up
function skipRounds(T){ for(let r=0;r<2;r++){ const m=T.res[r].find(m=>m.a==='me'||m.b==='me'); m.w='me'; m.s=sizeOf(r); playOthers(T,r); nextRound(T,r); T.r=r+1; } T.bye=1; }
