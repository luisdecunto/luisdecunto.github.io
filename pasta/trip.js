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
// ---------- The short trip is one railway line with eight stops. The other twelve regions get on the train ----------
// after which stop, region, who, what they say. Then they open the bag
const LINE8=[[7.32,45.74],[7.68,45.07],[9.19,45.46],[12.33,45.44],[11.34,44.49],[12.5,41.9],[14.27,40.85],[13.36,38.12]], BEND=[[15.2,40.05],[16.04,39.36],[15.64,38.22],[15.02,38.12]];
const ABOARD=[
 [1,'Liguria','A woman with a bag on her knees',"I change in Torino, for Genova. My mother packed lunch. My mother packs as if the railway had ended."],
 [2,'Sardegna','A man with a folded cloth',"Thirty years at the factory in Torino. Every summer I take the boat. (He opens the cloth. He says nothing else for a while.)"],
 [3,'Trentino-Alto Adige','A girl with skis',"I get off at Verona, and then up. Could you hold these? And this? And now eat, it's getting cold."],
 [3,'Friuli-Venezia Giulia','A man in a good coat',"This train goes on to Trieste. Most people get off in Venezia. That's all right. More seats."],
 [4,'Marche','A woman with very good shoes',"Ancona. I change in Bologna, and after that the sea is on the left. Nobody ever asks about us, so I'll just tell you."],
 [4,'Puglia','A student with a cardboard box',"My grandmother sends this box up to Bologna. I've eaten half, and now I'm carrying the other half back down. Help me."],
 [5,'Toscana','A man at the window',"There, that's us. Don't blink. (A tunnel.) You blinked."],
 [5,'Umbria','A quiet woman',"We haven't got the sea, and the fast train doesn't stop. So we cook."],
 [6,'Abruzzo','Two brothers',"The mountains you can see over there are ours. The ones behind them, too."],
 [6,'Molise','A man with his biglietto in his hand',"Campobasso. You don't believe me either. Look. It's printed on it."],
 [7,'Basilicata','A woman with a suitcase and string',"We've got about thirty kilometres of sea on this side. The train is through it before you've opened the bag. So I open it early."],
 [7,'Calabria','A family of six',"Are you travelling alone? ALONE? Move over, children. Somebody here is travelling alone."] ];
const metN=()=>(S.met||[]).length, passed=r=>S.short&&!inTrip(idxOf(r));
// Up to two people on each new leg. Whoever was missed on an earlier one is still on board
async function company(t){ if(!S.short) return; const k=stepOf(t), M=S.met=S.met||[], L=ABOARD.filter(q=>q[0]<=k&&!M.includes(q[1])&&!hasWon(idxOf(q[1]))).slice(0,2); for(const [,r,who,line] of L){ M.push(r); await say(who,line); const D=localBase(r).filter(s=>!S.caught[s.id]); if(D.length) await lunch(pickR(D).id,freshLv()); toast(`${r}, met on the train. ${metN()} of 12`); save(); } }
