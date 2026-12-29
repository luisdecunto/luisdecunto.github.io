'use strict';
if (typeof module!=='undefined') Object.assign(globalThis, require('./data.js'), require('./engine.js'));
// ---------- What a plate is like: six sensations, from 0 to 5 ----------
const AX=['sav','aro','aci','cre','hot','bit'];
const SENSE={sav:{n:'Savoury',more:'more savoury',like:'savoury',too:'too salty'},aro:{n:'Aroma',more:'more fragrant',like:'fragrant',too:'too perfumed'},aci:{n:'Acidity',more:'brighter',like:'bright and tangy',too:'too sharp'},cre:{n:'Creamy',more:'creamier',like:'creamy',too:'too rich'},hot:{n:'Heat',more:'hotter',like:'hot',too:'too hot'},bit:{n:'Bite',more:'firmer',like:'firm to the bite',too:'too chewy'}};
const BYTYPE={grano:{bit:1,cre:.5},pomodoro:{aci:3,sav:1},pesto:{aro:3,cre:1,aci:.5},mare:{sav:2.6,aro:1,aci:.5},formaggio:{cre:3,sav:1.4},piccante:{hot:3.2,aci:.6,sav:.4},tartufo:{aro:3.2,sav:1,cre:.5}};
const BYTRAIT={rigata:{bit:.8},cava:{cre:.5},ripiena:{cre:1,bit:-.4,sav:.5},fresca:{bit:-.4,cre:.5},liscia:{bit:-.2,aro:.4},lunga:{bit:.4},torta:{bit:.9}};
const profMemo={}; function dishProfile(sp){ if(profMemo[sp]) return profMemo[sp]; const s=SP[sp]; if(s.p) return profMemo[sp]=Object.assign({},s.p); const p={sav:1,aro:.8,aci:.4,cre:.8,hot:0,bit:2.2}, k=s.evo?[.62,.82,1][s.stage]:1, n=s.types.length>1?.8:1; for(const t of s.types) for(const a in BYTYPE[t]) p[a]+=BYTYPE[t][a]*k*n; for(const a in BYTRAIT[s.trait]) p[a]+=BYTRAIT[s.trait][a]; for(const a of AX) p[a]=clamp(Math.round(p[a]*10)/10,0,5); return profMemo[sp]=p; }
// ---------- Ingredients: seven everyday ones, and the ones people travel for ----------
const EFFECT={basilico:{aro:2,aci:.3},tartufi:{aro:2.6,sav:.4},vongole:{sav:2,aro:.5,cre:-.5},parmigiano:{sav:1.6,cre:.5},uova:{cre:2,hot:-.5,aci:-.5},pomodori:{aci:2,sav:.3,cre:-.5},peperoncino:{hot:2},acqua:{cre:.8,sav:-.8,hot:-.8,aci:-.5}};
const SPEC={ // id: name, region, effect, a word about it
 pra:{n:'Basilico di Prà',r:'Liguria',e:{aro:2.4,aci:.5},d:'Small leaves, no hint of mint. Grown within sight of the airport.'}, tagg:{n:'Olive taggiasche',r:'Liguria',e:{sav:1.2,aci:1},d:'Tiny, brown and purple, and never in a hurry.'},
 alba:{n:"Tartufo bianco d'Alba",r:'Piemonte',e:{aro:3},d:'Never cooked. You shave it, and people go quiet.'}, nocc:{n:'Nocciole delle Langhe',r:'Piemonte',e:{cre:1,bit:1.2},d:'Planted where the vines had died. The wine recovered.'},
 font:{n:"Fontina d'alpeggio",r:"Valle d'Aosta",e:{cre:2.4,sav:.8},d:'Summer milk, aged in an old copper mine.'}, moce:{n:'Mocetta',r:"Valle d'Aosta",e:{sav:2,bit:.5},d:'Dried meat with mountain herbs. It used to be ibex.'},
 tale:{n:'Taleggio',r:'Lombardia',e:{cre:2.2,aro:1},d:'Washed rind. Smells of cellar, tastes of kindness.'}, burr:{n:'Burro di malga',r:'Lombardia',e:{cre:2.2,aci:-1},d:'Butter from the high pastures, yellow in July.'},
 spec:{n:'Speck',r:'Trentino-Alto Adige',e:{sav:1.8,aro:1},d:'A little smoke, much air. That is the rule.'}, rafa:{n:'Rafano',r:'Trentino-Alto Adige',e:{hot:1.4,aci:.8},d:'Horseradish. It goes up the nose and clears the week.'},
 radi:{n:'Radicchio tardivo',r:'Veneto',e:{bit:1.4,aro:.8,cre:-.4},d:'Harvested after two frosts and finished in spring water.'}, sepp:{n:'Seppie di laguna',r:'Veneto',e:{sav:2.2,cre:.4},d:'With their ink. Wear something dark.'},
 mont:{n:'Montasio',r:'Friuli-Venezia Giulia',e:{cre:1.2,sav:1.2},d:'The cheese that becomes frico if you leave it alone.'}, brov:{n:'Brovada',r:'Friuli-Venezia Giulia',e:{aci:2.6,bit:.4},d:'Turnips, sour from a month or two under grape skins.'},
 bals:{n:'Aceto balsamico tradizionale',r:'Emilia-Romagna',e:{aci:1.2,sav:.8,aro:1},d:'Twelve years in five barrels. Four drops.'}, mort:{n:'Mortadella',r:'Emilia-Romagna',e:{cre:1.2,sav:1.2},d:'Finely ground, gently cooked, and much copied.'},
 pien:{n:'Pecorino di Pienza',r:'Toscana',e:{sav:1.4,cre:1},d:'Aged under walnut leaves, near a view.'}, agli:{n:'Aglione della Valdichiana',r:'Toscana',e:{aro:2,cre:.6},d:'A garlic the size of a fist, that does not follow you home.'},
 norc:{n:'Tartufo nero di Norcia',r:'Umbria',e:{aro:2.2,sav:1},d:'This one likes heat. The white one does not.'}, cast:{n:'Lenticchie di Castelluccio',r:'Umbria',e:{bit:1.8,sav:.6},d:'Small, and they keep their shape. So do the people up there.'},
 ciau:{n:'Ciauscolo',r:'Marche',e:{cre:1.4,sav:1.4},d:'A salame you spread.'}, vern:{n:'Verdicchio',r:'Marche',e:{aci:2,aro:.8,cre:-.8},d:'One glass for the pan. The rest is for the cook.'},
 guan:{n:'Guanciale',r:'Lazio',e:{sav:2.2,bit:.8},d:'Cheek. Not belly. Do not start.'}, roma:{n:'Pecorino romano',r:'Lazio',e:{sav:2.2,cre:.8},d:'It was in the soldiers\' rations. It still marches.'},
 nave:{n:'Zafferano di Navelli',r:'Abruzzo',e:{aro:2.2,cre:.3},d:'Picked at dawn, before the flowers open.'}, vent:{n:'Ventricina',r:'Abruzzo',e:{hot:1.4,sav:1.6},d:'Cut by hand, red with sweet pepper and a bit of temper.'},
 cacv:{n:'Caciocavallo di Agnone',r:'Molise',e:{sav:1.2,cre:1.2},d:'Hung in pairs, as if over a horse.'}, tint:{n:'Tintilia',r:'Molise',e:{aci:1.8,aro:1,cre:-.6},d:'A grape that almost disappeared. It is used to that, here.'},
 marz:{n:'Pomodoro San Marzano',r:'Campania',e:{aci:2.2,sav:.8},d:'Grown in the ash of a volcano that is only sleeping.'}, limo:{n:'Limone di Amalfi',r:'Campania',e:{aci:2.4,aro:1.2,cre:-.8},d:'You can eat it raw, like an orange. People do.'}, cola:{n:'Colatura di alici',r:'Campania',e:{sav:2.8},d:'What drips from the anchovies. A spoon, not two.'},
 cime:{n:'Cime di rapa',r:'Puglia',e:{aro:1.2,bit:1,cre:-.8},d:'Bitter, green, and argued about.'}, brrt:{n:'Burrata',r:'Puglia',e:{cre:3,hot:-1},d:'Invented on a snowy day, they say, to save the cream.'},
 crus:{n:'Peperoni cruschi',r:'Basilicata',e:{bit:2,aro:1},d:'A few seconds in the oil. It sounds like walking on leaves.'}, moll:{n:'Mollica fritta',r:'Basilicata',e:{bit:2.2,cre:-.8},d:"Fried breadcrumbs. They called it poor people's cheese."},
 ndu:{n:"'Nduja di Spilinga",r:'Calabria',e:{hot:2.6,cre:1},d:'It melts, and then it starts.'}, trop:{n:'Cipolla di Tropea',r:'Calabria',e:{aci:1,aro:1.2,hot:-.6},d:'Red, sweet, and photographed more than the beach.'},
 bott:{n:'Bottarga di Cabras',r:'Sardegna',e:{sav:2.8,bit:.4},d:'Mullet roe, pressed and dried. The sea, in slices.'}, fior:{n:'Fiore sardo',r:'Sardegna',e:{sav:1.8,aro:1},d:'Smoked in the hut where the shepherd sleeps.'},
 pist:{n:'Pistacchio di Bronte',r:'Sicilia',e:{cre:1.2,aro:1.2,bit:.8},d:'Harvested every other year, by hand, on lava.'}, fino:{n:'Finocchietto selvatico',r:'Sicilia',e:{aro:2.2,aci:.5},d:'From the side of the road. Everyone has their own side.'} };
const effOf=k=>SPEC[k]?SPEC[k].e:EFFECT[k]||{}, ingName=k=>k==='acqua'?'Cooking water':INGS[k]||(SPEC[k]?SPEC[k].n:k), specsOf=reg=>Object.keys(SPEC).filter(k=>SPEC[k].r===reg);
const effTxt=k=>Object.entries(effOf(k)).filter(([,v])=>Math.abs(v)>=.5).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3).map(([a,v])=>`${v>0?'+':'−'} ${SENSE[a].n.toLowerCase()}`).join(', ');
// A finished plate. cook: good, almost, early, late (or nothing yet)
const COOKFX={good:{bit:.6},almost:{},early:{bit:1.6,cre:-.6},late:{bit:-2,cre:.3}};
function plate(sp,extras,cook){ const p=Object.assign({},dishProfile(sp)); for(const k of extras||[]) for(const a in effOf(k)) p[a]+=effOf(k)[a]; for(const a in COOKFX[cook]||{}) p[a]+=COOKFX[cook][a]; for(const a of AX) p[a]=clamp(p[a],0,5); return p; }
const words=p=>AX.map(a=>[a,p[a]-(a==='bit'?1.6:a==='hot'?-.4:0)]).sort((x,y)=>y[1]-x[1]).slice(0,2).map(q=>SENSE[q[0]].n.toLowerCase()).join(', ');
// ---------- The great restaurants, one per region (made up, like their chefs). t: what the house is about ----------
const HOUSES={
 'Liguria':{n:'Antica Osteria del Caruggio',t:[2,4.6,2,2,0,3],b:"Green, fresh, light on its feet. Genova has never needed much."},
 'Piemonte':{n:'Locanda della Nebbia',t:[3,4.8,.4,3.8,0,2.4],b:'Perfume and butter. The rest is fog.'},
 "Valle d'Aosta":{n:'La Table du Mont',t:[4,1,.4,5,0,3],b:'It is minus eleven outside. I want people to forget it.'},
 'Lombardia':{n:'Da Teresina ai Navigli',t:[3,2.8,.4,4.8,0,2.4],b:'Soft, golden, on time.'},
 'Trentino-Alto Adige':{n:'Wirtshaus zur Linde',t:[4.4,2,1.4,2.8,.6,4],b:'Smoke, something sharp, and something to chew on.'},
 'Veneto':{n:'Bacaro alle Tre Paline',t:[4.6,2,1,2.8,0,2.6],b:'The lagoon at low water. Salt first, sweetness later.'},
 'Friuli-Venezia Giulia':{n:'Osteria al Confine',t:[3.8,1.6,3,2.8,0,3.8],b:'Sour and strong. Three languages came through this kitchen.'},
 'Emilia-Romagna':{n:'Trattoria della Sfoglina',t:[4.6,2,1.4,4,0,2.4],b:'Generous. If you can see the plate, there is not enough on it.'},
 'Umbria':{n:'Taverna dei Ceri',t:[3.4,4.2,.6,1.6,0,4],b:'The wood after rain. And something under the teeth.'},
 'Marche':{n:"Locanda dell'Infinito",t:[4,2.2,2.2,2.8,0,3],b:'Hills on one side, sea on the other. Keep both.'},
 'Lazio':{n:'Trattoria da Augusta',t:[5,1.4,.4,3.6,.8,4],b:"Salt, pepper, and teeth. We don't do shy."},
 'Abruzzo':{n:'Rifugio dei Pastori',t:[4,3.2,1,1.8,2.2,3.4],b:'What a shepherd wants after nine hours. With a flower in it.'},
 'Molise':{n:'Trattoria Esiste',t:[3.8,2.2,2.6,2,1.6,3.8],b:'A bit of everything. We were never told which region we are.'},
 'Campania':{n:'Da Carmela ai Tribunali',t:[4.4,2.6,4.2,1.6,.6,3],b:'Sun and sea. If it is not bright, it is not from here.'},
 'Puglia':{n:'Masseria Quattro Venti',t:[3,3,1.6,1.2,1,4.8],b:'Bitter greens, good oil, and pasta that answers back.'},
 'Basilicata':{n:'La Grotta di Filomena',t:[2.8,2.4,1.8,1,2.6,5],b:'Poor, and loud. I want to hear it from the next cave.'},
 'Calabria':{n:'Da Rocco sullo Scoglio',t:[3.4,2,2.2,2.6,4.8,2.8],b:"It isn't spicy. But I should notice."},
 'Sardegna':{n:'Sa Domu de Tzia Grazia',t:[5,2.2,.8,2.2,0,4.6],b:'Salt, smoke and stone. The sheep will know if you cheat.'},
 'Sicilia':{n:'Osteria dei Quattro Canti',t:[3.6,3.4,2.6,2.6,.8,3],b:'Sweet and sour, Arab and Norman, all on one plate.'} };
// ---------- How close is a plate to what a chef has in mind ----------
const vec=t=>Array.isArray(t)?Object.fromEntries(AX.map((a,i)=>[a,t[i]])):t;
function closeness(p,t){ let s=0; for(const a of AX) s+=Math.max(0,Math.abs(p[a]-t[a])-.35); return 100-s*8; }
const pantryOf=reg=>['basilico','pomodori','parmigiano','uova','peperoncino','vongole','acqua',...specsOf(reg)];
// All combinations, on plain numbers so that it is instant on a phone
function bestPlate(team,pan,t,reg){ const T=AX.map(a=>t[a]), E=pan.map(k=>AX.map(a=>effOf(k)[a]||0)), loc=pan.map(k=>SPEC[k]&&SPEC[k].r===reg?3:0), G=AX.map(a=>COOKFX.good[a]||0); let bv=-99,bw=null; for(const sp of team){ const D=dishProfile(sp), b=AX.map((a,i)=>D[a]+G[i]), home=SP[sp].reg===reg?4:0, n=pan.length; for(let x=-1;x<n;x++) for(let y=x;y<n;y++) for(let z=y;z<n;z++){ if(x<0?(y>=0&&z<0):0) continue; if(x>=0&&y===x||y>=0&&z===y&&!(x<0&&y<0)) continue; let s=0; for(let i=0;i<6;i++){ let v=b[i]+(x>=0?E[x][i]:0)+(y>=0?E[y][i]:0)+(z>=0?E[z][i]:0); v=v<0?0:v>5?5:v; const d=Math.abs(v-T[i])-.35; if(d>0) s+=d; } const v=100-s*8+Math.min(8,home+(x>=0?loc[x]:0)+(y>=0?loc[y]:0)+(z>=0?loc[z]:0)); if(v>bv){ bv=v; bw=[sp,x,y,z]; } } } return [bv,[bw[0],...bw.slice(1).filter(k=>k>=0).map(k=>pan[k])]]; }
const tradition=(sp,ex,reg)=>Math.min(8,(SP[sp].reg===reg?4:0)+ex.filter(k=>SPEC[k]&&SPEC[k].r===reg).length*3);
// The chef's idea, moved a little towards what your dishes can do if it were out of reach
function aim(team,reg,base){ const t0=vec(base); let t=Object.assign({},t0); for(let k=0;k<12;k++){ const [v,b]=bestPlate(team,pantryOf(reg),t,reg); if(v>=93) break; const p=plate(b[0],b.slice(1),'good'); for(const a of AX) t[a]+=(p[a]-t[a])*.22; } return t; }
if (typeof module!=='undefined') module.exports={AX,SENSE,dishProfile,plate,SPEC,EFFECT,HOUSES,closeness,bestPlate,aim,pantryOf,tradition,specsOf,effOf,vec,words,ingName};
