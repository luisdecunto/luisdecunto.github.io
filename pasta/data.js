'use strict';
// ---------- Types ----------
const TYPES = {
  grano:     {n:'Grano',     c:'#b39b72', ing:'uova'},
  pomodoro:  {n:'Pomodoro',  c:'#b5574a', ing:'pomodori'},
  pesto:     {n:'Pesto',     c:'#738c68', ing:'basilico'},
  mare:      {n:'Mare',      c:'#577b99', ing:'vongole'},
  formaggio: {n:'Formaggio', c:'#c0963f', ing:'parmigiano'},
  piccante:  {n:'Piccante',  c:'#c4774a', ing:'peperoncino'},
  tartufo:   {n:'Tartufo',   c:'#7d6b85', ing:'tartufi'},
};
const STRONG = {
  piccante:['pesto','tartufo'], pesto:['mare','formaggio'], mare:['piccante','pomodoro'],
  pomodoro:['formaggio','pesto'], formaggio:['tartufo','piccante'], tartufo:['pomodoro','mare'], grano:[],
};
const WHY = [
  ['piccante','pesto','chili scorches basil'],['piccante','tartufo','chili drowns out truffle'],
  ['pesto','mare','herbs soak up the sea'],['pesto','formaggio','basil cuts the fat'],
  ['mare','piccante','the sea puts out fire'],['mare','pomodoro','brine dilutes tomato'],
  ['pomodoro','formaggio','acid melts cheese'],['pomodoro','pesto','red sauce stains green'],
  ['formaggio','tartufo','cheese smothers truffle'],['formaggio','piccante','dairy cools chili'],
  ['tartufo','pomodoro','earth absorbs juice'],['tartufo','mare','earth buries water'],
];
function eff(mt, types){
  let m = 1;
  for (const t of types){
    if (STRONG[mt].includes(t)) m *= 2;
    else if (STRONG[t].includes(mt) || (mt===t && mt!=='grano')) m *= .5;
  }
  return m;
}
// ---------- Traits ----------
const TRAITS = {
  rigata:  {n:'Ridged',  d:'Sauce clings: 15% more from its own flavour.'},
  cava:    {n:'Hollow',  d:'Holds broth: wins back a little appetite every turn.'},
  ripiena: {n:'Stuffed', d:'Loses 25% less to flavours that cover it.'},
  fresca:  {n:'Fresh',   d:'Made this morning: never burnt, soggy, stuck or forgotten.'},
  liscia:  {n:'Smooth',  d:'Elegant: 10% chance to lose nothing at all.'},
  lunga:   {n:'Tangling',d:'15% chance to leave the other dish stuck.'},
  torta:   {n:'Twisted', d:'Perfect timing is three times as likely.'},
};
// ---------- Moves: [name,type,power,acc,cooldown,effects,desc] ----------
const M = {};
function mv(id,n,t,p,a,cd,fx,d){ M[id]={id,n,t,p,a,cd,fx:fx||{},d:d||''}; }
mv('slap','Fresh dough','grano',42,100,0);
mv('pin','Rolled by hand','grano',70,95,1);
mv('crash','Double portion','grano',115,90,2,{recoil:.2},'Heavy: costs your dish some appetite too.');
mv('flour','Bread first','grano',0,95,2,{foe:{a:-1}},'The guests fill up on bread. Their dish wins fewer guests.');
mv('knead','Knead longer','grano',0,100,3,{self:{a:1,d:1}},'More flavour and more body.');
mv('toss','Fresh tomato','pomodoro',45,100,0);
mv('acid','Sharp tomato','pomodoro',55,100,1,{foe:{d:-1},ch:40},"May cut through their dish's body.");
mv('passata','Passata','pomodoro',75,95,1);
mv('marzano','San Marzano','pomodoro',105,90,2);
mv('simmer','Slow simmer','pomodoro',0,100,4,{heal:.45},'Wins back 45% appetite.');
mv('leaf','Basil leaf','pesto',45,100,0);
mv('pine','Pine nuts','pesto',20,95,1,{multi:1},'2 to 5 times.');
mv('mortar','In the mortar','pesto',75,95,1);
mv('drain','A thread of oil','pesto',60,100,2,{drain:.5},'Wins back half of what it takes.');
mv('basil','Basil from Prà','pesto',105,90,2);
mv('brine','Sea salt','mare',45,100,0);
mv('scald','More hot water','mare',50,100,1,{cook:2},'Their dish cooks 2 turns further.');
mv('broth','Fish broth','mare',72,95,1,{st:'soggy',ch:25},'May leave their dish soggy.');
mv('acqua','Catch of the day','mare',105,90,2);
mv('rinse','Fresh water','mare',0,100,3,{rinse:1,heal:.2},'Yours is raw again, cured, and wins back 20%.');
mv('grate','Grate','formaggio',45,100,0);
mv('pull','Stringy mozzarella','formaggio',58,100,1,{st:'stuck',ch:35},'May leave their dish stuck.');
mv('wheel','Straight from the wheel','formaggio',75,95,1);
mv('fondue','Fonduta','formaggio',105,90,2);
mv('rind','Parmigiano rind','formaggio',0,100,3,{self:{d:2}},'Much more body.');
mv('flake','Chili flakes','piccante',45,100,0);
mv('oil','Hot oil','piccante',60,100,1,{st:'burn',ch:35},'May burn their dish.');
mv('rabbia','Arrabbiata','piccante',78,95,1);
mv('erupt',"'Nduja",'piccante',118,85,2,{recoil:.12},'Strong: costs your dish a little too.');
mv('boil','Turn up the heat','piccante',0,100,3,{selfcook:2,self:{a:1}},'Yours cooks 2 turns further, with more flavour.');
mv('musk','Wild mushrooms','tartufo',45,100,0);
mv('forage','From the forest','tartufo',52,100,1,{prio:1},'Always served first.');
mv('shadow','Truffle shavings','tartufo',75,95,1,{st:'sleep',ch:10},'They may forget their pan.');
mv('gold','White truffle','tartufo',105,90,2);
mv('aroma','A long story','tartufo',0,75,4,{st:'sleep',ch:100},'The other cook forgets the pan.');
mv('flop','Plain','grano',30,100,0);
const POOL = { // basic, util, mid, status, strong
  grano:['slap','flour','pin','knead','crash'], pomodoro:['toss','acid','passata','simmer','marzano'],
  pesto:['leaf','pine','mortar','drain','basil'], mare:['brine','scald','broth','rinse','acqua'],
  formaggio:['grate','pull','wheel','rind','fondue'], piccante:['flake','oil','rabbia','boil','erupt'],
  tartufo:['musk','forage','shadow','aroma','gold'],
};
const STATUS = {
  burn:{n:'Burnt',c:'#c4774a'}, soggy:{n:'Soggy',c:'#577b99'}, sleep:{n:'Forgotten',c:'#7d6b85'}, stuck:{n:'Stuck',c:'#a8843c'},
};
// ---------- Species ----------
// line: names, types, evolution levels, final base stats [hp,atk,def,spd], cook [turns to al dente, window], trait, shape, fact
// each: names (raw to dressed), types, levels, stats, cooking, trait, shape, story, region
const LINES = [
 [["Trofie", "Trofie al pesto", "Trofie avvantaggiate"],['pesto'],[15,30],[88,92,82,88],[2,4],'torta','helix:thin',"From Sori, and the coast down to Camogli. 'Avvantaggiate' first meant dough with some wholemeal flour in it. These days it mostly means pesto with potatoes and green beans, cooked in the same water.","Liguria"],
 [["Fileja", "Fileja al sugo", "Fileja alla 'nduja"],['piccante'],[15,30],[80,100,74,96],[2,3],'torta','helix:long',"Rolled around a thin stick near Vibo Valentia. 'Nduja is a soft, spreadable chili salami from Spilinga.","Calabria"],
 [["Conchigliette", "Conchiglie", "Conchiglioni ripieni"],['mare'],[15,30],[96,84,98,72],[3,4],'rigata','shell',"Shells. The ridges hold the sauce outside and the hollow holds it inside. The largest are stuffed and baked.","Campania"],
 [["Spaghettini", "Spaghetti", "Spaghetti al pomodoro"],['pomodoro'],[16,32],[80,90,76,92],[2,3],'lunga','strands:round',"From 'spago', twine. Tomato, basil, and very little else.","Campania"],
 [["Pennette", "Penne", "Penne all'arrabbiata"],['pomodoro','piccante'],[17,33],[78,98,82,84],[3,3],'rigata','tube:penne',"Quills, for the slanted cut. 'Arrabbiata' means angry: tomato, garlic and chili.","Lazio"],
 [["Farfalline", "Farfalle", "Farfalloni"],['grano'],[14,28],[76,80,76,106],[2,3],'liscia','bow',"Butterflies, pinched by hand in the middle. The pinch is always the last part to cook.","Lombardia"],
 [["Fusillini", "Fusilli", "Fusilli al ferretto"],['pesto','grano'],[16,31],[84,84,90,82],[2,4],'torta','helix:fat',"From 'fuso', spindle. The southern version is still rolled one by one around a thin iron rod, the ferretto.","Basilicata"],
 [["Raviolini", "Ravioli", "Ravioli di magro"],['formaggio'],[18,34],[104,80,102,56],[2,4],'ripiena','ravioli',"'Di magro' means lean: filled with ricotta and greens, for the days when meat was not allowed.","Liguria"],
 [["Tortellini", "Tortelli", "Tortelloni"],['formaggio','grano'],[18,34],[90,90,96,68],[2,4],'ripiena','tortellino',"Tortellini hold meat and belong in broth. Tortelloni hold ricotta and do not. In Bologna this is not a matter of opinion.","Emilia-Romagna"],
 [["Gnocchetti", "Gnocchi", "Gnocchi alla sorrentina"],['grano','formaggio'],[17,33],[118,82,96,42],[1,4],'fresca','gnocco',"Potato dumplings baked with tomato and mozzarella. There were no potatoes in Italy before somebody had been to the Americas.","Campania"],
 [["Orecchiette", "Orecchiette alle cime di rapa"],['pesto'],[22],[86,86,96,74],[3,4],'fresca','ear',"Little ears, dragged with a thumb or a knife. In old Bari women still make them at tables on the street.","Puglia"],
 [["Mezze maniche", "Rigatoni"],['pomodoro','formaggio'],[24],[98,96,100,52],[4,4],'rigata','tube:rig',"'Half sleeves', and their longer relative. 'Rigato' means ridged.","Lazio"],
 [["Bucatini", "Bucatini all'amatriciana"],['piccante','formaggio'],[25],[84,98,80,84],[3,3],'cava','strands:hollow',"Thick strands with a hole through the middle. The sauce, with guanciale and pecorino, is named after the town of Amatrice.","Lazio"],
 [["Linguine", "Linguine allo scoglio"],['mare'],[22],[78,88,72,104],[2,3],'lunga','strands:flat',"Little tongues. 'Allo scoglio' means 'of the rock': whatever shellfish the coast gives that day.","Liguria"],
 [["Tagliolini", "Tagliatelle", "Pappardelle ai porcini"],['tartufo'],[17,33],[86,94,80,82],[1,4],'fresca','nest',"Ribbons, from narrow to wide. 'Pappardelle' comes from 'pappare', to eat with great appetite.","Toscana"],
 [["Agnolotti", "Agnolotti del plin"],['tartufo','formaggio'],[24],[96,86,96,64],[2,4],'ripiena','halfmoon',"'Plin' means pinch in Piedmontese: the gesture that closes each one.","Piemonte"],
 [["Bigoli in salsa"],['mare','grano'],[],[92,90,92,60],[4,3],'rigata','strands:thick',"Thick strands pushed through a press called a bigolaro. The 'salsa' is onion and salted fish, cooked very slowly.","Veneto"],
 [["Spaghetti neri", "Spaghetti al nero di seppia"],['mare','tartufo'],[26],[84,102,78,84],[2,3],'lunga','strands:ink',"Coloured by cuttlefish ink. Venice and Sicily both cook it, and both consider it theirs.","Veneto"],
 [["Cannelloni", "Cannelloni al forno"],['formaggio','pomodoro'],[26],[108,86,98,50],[3,4],'ripiena','tube:can',"'Big reeds': sheets rolled around a filling and baked. Food for Sundays.","Campania"],
 [["Lasagnette", "Lasagne alla bolognese"],['pomodoro','formaggio'],[30],[122,88,110,30],[4,5],'ripiena','lasagna',"In Bologna the sheets are green with spinach, layered with ragù and besciamella. No ricotta.","Emilia-Romagna"],
 [["Stelline", "Stelline in brodo"],['grano','tartufo'],[23],[74,92,72,102],[1,3],'liscia','star',"Small stars in broth. What many Italians were given as children when they were ill.","Tutta Italia"],
 [["Tubettini", "Tubetti", "Tubetti e cozze"],['mare','grano'],[14,28],[90,84,90,72],[2,4],'cava','tube:tub',"Little tubes, made for soups. In Napoli they go with beans and mussels.","Campania"],
 [["Ruotine", "Ruote"],['grano','pomodoro'],[22],[80,90,82,98],[2,3],'rigata','wheel',"Wheels. The spokes hold the sauce. Mostly eaten by children, and by adults who miss it.","Tutta Italia"],
 [["Mezzi paccheri", "Calamarata"],['mare'],[25],[96,90,90,72],[4,4],'cava','ring:cal',"Thick rings that look like cut squid, usually served with actual squid.","Campania"],
 [["Paccheri", "Paccheri alla pescatora"],['pomodoro','mare'],[27],[100,104,86,58],[4,4],'cava','tube:pac',"In Neapolitan a 'pacchero' is a slap. They say it is the sound the pasta makes.","Campania"],
 [["Malloreddus", "Malloreddus alla campidanese"],['formaggio','piccante'],[26],[94,98,96,62],[3,4],'rigata','bull',"Small ridged gnocchi of semolina, with sausage ragù. The name is linked to 'malloru', bull.","Sardegna"],
 [["Capellini", "Capelli d'angelo"],['grano','pesto'],[24],[62,104,58,126],[1,2],'lunga','strands:hair',"Angel hair. Cooked in about three minutes, usually in broth.","Tutta Italia"],
 [["Busiate", "Busiate alla trapanese"],['pesto','pomodoro'],[24],[82,94,82,92],[3,3],'torta','helix:coil',"Coils from Trapani, with a pesto of almonds, garlic, basil and raw tomato.","Sicilia"],
 [["Anelletti", "Anelletti al forno"],['pomodoro','formaggio'],[25],[94,86,102,68],[3,4],'cava','ring:an',"Small rings baked with ragù into a cake. In Palermo it is carried to the beach in August.","Sicilia"],
 [["Strozzapreti"],['tartufo','piccante'],[],[86,106,84,78],[2,3],'torta','rope',"'Priest stranglers'. There are several explanations, and no priest agrees with any of them.","Emilia-Romagna"],
 [["Cappelletti", "Cappellacci di zucca"],['formaggio','tartufo'],[24],[98,88,98,64],[2,4],'ripiena','hat',"'Little hats'. The larger ones, from Ferrara, are filled with pumpkin.","Emilia-Romagna"],
 [["Ziti", "Ziti spezzati", "Ziti al ragù"],['piccante','pomodoro'],[18,34],[86,100,80,80],[3,3],'cava','tube:zit',"Wedding pasta: 'zita' is a bride. The long tubes are broken by hand, then dressed with a ragù that cooks for most of a day.","Campania"],
 [["Maltagliati", "Maltagliati e fagioli"],['grano'],[28],[96,104,92,96],[1,4],'fresca','scrap',"'Badly cut': the scraps left after making tagliatelle. With beans, they become the best soup in the house.","Emilia-Romagna"],
 [["Maccheroncini", "Maccheroni gratinati"],['formaggio'],[22],[94,88,88,74],[3,3],'cava','elbow',"'Maccheroni' was once simply the word for pasta.","Campania"],
 [["Creste di gallo"],['piccante'],[],[80,100,72,98],[3,3],'rigata','crest',"Rooster combs: a curved tube with a ruffle along the back.","Marche"],
 [["Campanelle", "Gigli"],['pesto','tartufo'],[23],[84,90,86,86],[3,3],'liscia','flower',"Small bells, also sold as lilies. The lily is the flower of Florence.","Toscana"],
 [["Radiatori"],['piccante','grano'],[],[92,96,104,54],[4,4],'rigata','radiator',"A twentieth-century shape modelled on the radiator. A great deal of surface area.","Tutta Italia"],
 [["Corzetti"],['pesto','formaggio'],[],[86,84,108,70],[3,4],'fresca','coin',"Coins of dough pressed with a carved wooden stamp. Noble families, they say, used their own crest.","Liguria"],
 [["Pasta alla Norma"],['pomodoro','piccante'],[],[104,112,92,96],[3,4],'rigata','diva',"From Catania, named, they say, after Bellini's opera: tomato, aubergine, basil and salted ricotta.","Sicilia"],
 [["Su filindeu"],['mare','tartufo'],[],[96,104,92,116],[1,5],'liscia','mesh',"'The threads of God', from Nuoro. Pulled by hand into 256 strands and laid in three layers. Very few people can make it.","Sardegna"],
 [["Timballo"],['formaggio','piccante'],[],[126,108,116,56],[4,5],'ripiena','drum',"A baked drum of pasta. The best known one is served in the novel The Leopard.","Sicilia"],
 [["Grano duro"],['grano'],[],[112,116,108,104],[3,6],'fresca','wheat',"Durum wheat. By Italian law, all dried pasta begins here.","Tutta Italia"],
];
if (typeof module!=='undefined'&&typeof NEWLINES==='undefined') Object.assign(globalThis,require('./regions.js'));
LINES.push(...NEWLINES);
const SP = []; const LINE_OF = {};
LINES.forEach((L,li)=>{
  const [names,types,ev,base,cook,trait,shape,fact,reg]=L, k=names.length;
  names.forEach((n,s)=>{
    const f = k===3?[.62,.8,1][s]:k===2?[.68,1][s]:1;
    let b = base.map(v=>Math.round(v*f));
    if(n==="Maltagliati") b=[45,28,38,50];
    const id=SP.length; LINE_OF[n]=id;
    SP.push({id,n,types,b,cook,trait,shape,fact,reg,line:li,stage:k===1?2:(k===2?s+1:s),st:s,evo:s<k-1?[ev[s],id+1]:null,
      legend:li>=38&&li<42||li===LINES.length-1, xp:Math.round(b.reduce((a,c)=>a+c,0)*.42)});
  });
});
const byName = n => { const i=LINE_OF[n]; if(i===undefined) throw Error('species '+n); return i; };
SP.forEach(s=>{
  const [a,b]=s.types, P=POOL[a], Q=b?POOL[b]:POOL.grano, L=[[1,P[0]]];
  if(s.n==="Maltagliati"){ s.learn=[[1,'flop'],[12,'slap'],[20,'flour']]; return; }
  L.push([1,b?'slap':'flour'],[7,P[1]],[11,Q[0]],[16,P[2]],[21,Q[1]],[25,P[3]],[29,Q[2]],[34,P[4]],[39,Q[3]],[44,Q[4]]);
  const seen={}; s.learn=L.filter(x=>!seen[x[1]]&&(seen[x[1]]=1));
});
// ---------- Items ----------
const ITEMS = {
  fork:   {n:'Fork',          p:120, k:'catch', v:1,   d:'For tasting. Learn a dish from somebody\'s plate.'},
  silver: {n:'Silver Fork',   p:350, k:'catch', v:1.7, d:'You taste more with it.', from:2},
  goldf:  {n:'Golden Fork',   p:900, k:'catch', v:2.8, d:'You taste everything with it.', from:5},
  focaccia:{n:'Focaccia',     p:100, k:'heal', v:35,  d:'35 appetite back.'},
  panino: {n:'Panino',        p:280, k:'heal', v:90,  d:'90 appetite back.', from:2},
  parmig: {n:'Parmigiana',    p:650, k:'heal', v:999, d:'All appetite back.', from:4},
  espresso:{n:'Espresso',     p:120, k:'cure', d:'Against burnt, soggy, forgotten and stuck.'},
  tiramisu:{n:'Tiramisù',     p:600, k:'revive', v:.5, d:"Literally 'pick me up': a finished dish comes back at half.", from:1},
  ice:    {n:'Iced Water',    p:150, k:'ice', d:'At the table: your pasta is raw again.', from:1},
  aglio:  {n:'Garlic Braid',  p:150, k:'repel', v:120, d:'Nobody in the fields invites you for 120 steps.'},
  // regional dishes (cooked)
  pasqualina:{n:'Torta pasqualina', reg:'Liguria', k:'heal', v:999, d:'Chard and egg pie. All appetite back.', dish:{basilico:2}, from:1},
  fonduta:{n:'Fonduta al tartufo', reg:'Piemonte', k:'level', d:'One dish goes up a level.', dish:{tartufi:3,uova:3}, from:2},
  saor:   {n:'Sarde in saor', reg:'Veneto', k:'revive', v:1, d:'Sweet and sour sardines. A finished dish comes back at full.', dish:{vongole:2,basilico:1}, from:3},
  passatelli:{n:'Passatelli in brodo', reg:'Emilia-Romagna', k:'healall', d:'The whole menu, as good as new.', dish:{parmigiano:3,uova:1}, from:4},
  stracciatella:{n:'Stracciatella alla romana', reg:'Lazio', k:'boost', v:0, d:'Egg in broth. +3 appetite for good (max 10 times).', dish:{uova:3,parmigiano:2}, from:5},
  zuppa:  {n:'Zuppa di cozze', reg:'Campania', k:'boost', v:3, d:'+3 speed for good (max 10 times).', dish:{pomodori:3,vongole:1}, from:6},
  morzello:{n:'Morzello', reg:'Calabria', k:'boost', v:1, d:'Slow chili stew. +3 flavour for good (max 10 times).', dish:{peperoncino:3,pomodori:1}, from:7},
  caponata:{n:'Caponata', reg:'Sicilia', k:'boost', v:2, d:'+3 body for good (max 10 times).', dish:{pomodori:2,basilico:2}, from:8},
};
const INGS = {basilico:'Basil',tartufi:'Truffle',vongole:'Clams',parmigiano:'Parmigiano',uova:'Eggs',pomodori:'Tomatoes',peperoncino:'Chili'};
// ---------- World ----------
// In dialogue, "dialect|English" shows the dialect line with a subtitle.
const TOWNS = [
 {n:'Camogli', reg:'Liguria', c:'#c49a80', mark:'boats', fact:"The tall painted houses were meant to be seen from the sea, so that sailors could recognise home.",
  npc:[["Maniman.|You never know.","That's the Genoese reason for not doing something. It works for almost everything."],["People have their lunch out in the wheat. Sit down with them. That's how you learn what they cook."]]},
 {n:'Genova', reg:'Liguria', c:'#b9806a', mark:'lighthouse', fact:"The Lanterna, the city's lighthouse, has stood in its present form since 1543.",
  npc:[["They say we're tight with money. It's not true. We just remember where it is."],["Focaccia for breakfast, dipped in the cappuccino. Yes, the salted one. Try it before you make that face."]],
  gym:{chef:'Basilia',t:'pesto',badge:'Mandilli al pesto',lv:11,team:["Fusillini","Corzetti","Trofie"],say:["Chi no cianze no tetta.|Whoever doesn't cry gets no milk. (Complain, or you'll get nothing.)","You want my recipe for free. In Genova. Let's see what you can do first."],end:["All right. You can copy the page. The paper, you bring yourself."]}},
 {n:'Alba', reg:'Piemonte', c:'#a87464', mark:'tower', fact:"The town holds a white truffle fair every autumn. It's also where Ferrero, the maker of Nutella, was founded.",
  npc:[["Nobody will tell you where they find truffles. My brother-in-law died without telling us. We respected that."],["If there is a farmer on the jury, don't bring truffles. They find them, they don't eat them."]],
  gym:{chef:'Ombretta',t:'tartufo',badge:'Tajarin al tartufo',lv:18,team:["Stelline","Agnolotti","Tagliatelle"],say:["Esageruma nen.|Let's not exaggerate.","That is what we say here for good news, bad news, and weddings. Shall we begin?"],end:["Not bad.","From someone in Piemonte, you should know, that is a declaration of love."]}},
 {n:'Venezia', reg:'Veneto', c:'#b98a90', mark:'campanile', fact:"The city stands on more than a hundred small islands. The bell tower of San Marco collapsed in 1902 and was rebuilt as it was.",
  npc:[["Turn left, then left, then over the bridge. You'll get lost anyway. Everyone does, then they find a bar."],["Never bring cheese and fish to the same jury. There's always a captain."]],
  gym:{chef:'Marangon',t:'mare',badge:'Risi e bisi',lv:24,team:["Bigoli in salsa","Linguine allo scoglio","Spaghetti neri","Tubetti"],say:["Magna e bevi, che la vita xe un lampo.|Eat and drink, life is a flash of lightning.","Twenty million visitors a year, or more, and not one asks about the peas. Sit."],end:["Rice and peas. It was served to the Doge on the feast of San Marco. Write it down properly."]}},
 {n:'Bologna', reg:'Emilia-Romagna', c:'#b5705a', mark:'twotowers', fact:"The university, traditionally dated to 1088, is considered the oldest in the world still running.",
  npc:[["Someone asked me for spaghetti bolognese yesterday. I sat with them for an hour. They're better now."],["If the priest is on the jury, stuffed pasta. I'm not telling you why. It just works."]],
  gym:{chef:'Ivonne',t:'formaggio',badge:'Tortellini in brodo',lv:30,team:["Tortelli","Maccheroni gratinati","Cappellacci di zucca","Ravioli"],say:["Tin bòta!|Hang in there!","You look thin. Everybody who comes from outside looks thin. We'll cook, and then you'll stay for lunch."],end:["In broth. Never in cream. If you write 'cream' I will know."]}},
 {n:'Roma', reg:'Lazio', c:'#c09a72', mark:'colosseum', fact:"The Colosseum opened in the year 80 and could hold around 50,000 people.",
  npc:[["The bus comes in four minutes. It has been coming in four minutes since Tuesday."],["Thursday is gnocchi, Friday is fish, Saturday is tripe. The rest of the week you're free."]],
  gym:{chef:'Sora Augusta',t:'grano',badge:'Carbonara',lv:33,team:["Radiatori","Farfalloni","Capelli d'angelo","Gnocchi alla sorrentina","Maltagliati e fagioli"],say:["E che, c'avemo prescia?|What, are we in a hurry?","This city has seen emperors come and go. It can wait until I finish my coffee."],end:["Daje.|Go on, then. (Also: well done, hello, and hurry up.)","Egg, guanciale, pecorino, pepper. That's the whole page."]}},
 {n:'Napoli', reg:'Campania', c:'#c8a26a', mark:'vesuvio', fact:"The art of the Neapolitan pizzaiuolo has been on UNESCO's intangible heritage list since 2017.",
  npc:[["Someone has already paid for your coffee. It's called a sospeso. Next time you leave one for the next person."],["Don't wish me luck. Touch iron, and don't talk about it."]],
  gym:{chef:'Donna Carmela',t:'pomodoro',badge:'Ragù napoletano',lv:38,team:["Spaghetti al pomodoro","Paccheri alla pescatora","Rigatoni","Busiate alla trapanese","Ziti al ragù"],say:["Ccà nisciuno è fesso.|Nobody here is a fool.","The ragù went on at six this morning. We have time. We have all the time in the world."],end:["Adda passà 'a nuttata.|The night has to pass. (Hard times end.)","It must 'pippiare': one bubble, then another. Write that. No thermometer will tell you."]}},
 {n:'Tropea', reg:'Calabria', c:'#c08e70', mark:'cliff', fact:"The town is known for its sweet red onions, and for a sanctuary on a rock above the beach.",
  npc:[["My son lives in Milano. I send him a box every week. Oil, onions, salami, bread. He says they have shops. I know they have shops."],["First the boat to Sardegna, then Etna. It's hot up there, and everybody likes chili. Almost everybody."]],
  gym:{chef:'Rocco',t:'piccante',badge:'Pasta chjina',lv:43,team:["Creste di gallo","Bucatini all'amatriciana","Malloreddus alla campidanese","Strozzapreti","Fileja alla 'nduja"],say:["Cu' mangia fa muddichi.|Whoever eats makes crumbs. (If you do anything at all, you'll make mistakes.)","It isn't spicy. My grandmother gave it to the babies. Begin."],end:["Stuffed, baked, and enough for twelve. We don't make it for fewer. Who would we be?"]}},
 {n:'Palermo', reg:'Sicilia', c:'#c9aa74', mark:'cathedral', fact:"The cathedral mixes Norman, Arab, Gothic and later styles. The city has changed hands many times.",
  npc:[["Cu nesci, arrinesci.|Who leaves, succeeds.","We say it at the airport. Then we wait for them to come back."],["Here it's arancina, feminine. In Catania they say arancino. Families have stopped speaking over less."]]},
];
const ROUTES = [ // pool: [name, weight]
 {n:'Sentiero di Liguria', biome:'coast', lv:[3,7], len:44, tr:5, pool:[["Farfalline",5],["Tubettini",5],["Spaghettini",4],["Maltagliati",4],["Fusillini",3],["Corzetti",1]]},
 {n:'Bosco delle Langhe', biome:'forest', lv:[9,13], len:48, tr:5, pool:[["Tagliolini",5],["Stelline",4],["Fusillini",3],["Agnolotti",4],["Gnocchetti",3],["Pennette",3]]},
 {n:'Pianura Veneta', biome:'lagoon', lv:[14,18], len:50, tr:6, pool:[["Linguine",5],["Tubetti",3],["Bigoli in salsa",2],["Raviolini",4],["Spaghetti neri",2],["Gnocchetti",3],["Conchigliette",1]]},
 {n:'Via Emilia', biome:'plain', lv:[19,23], len:50, tr:6, pool:[["Tortellini",5],["Ravioli",3],["Lasagnette",3],["Maccheroncini",4],["Cappelletti",4],["Ruotine",3],["Farfalle",2]]},
 {n:'Colline Toscane', biome:'vineyard', lv:[24,28], len:52, tr:7, pool:[["Campanelle",5],["Tagliatelle",3],["Mezze maniche",4],["Strozzapreti",2],["Capellini",3],["Radiatori",2],["Cannelloni",4],["Trofie",1]]},
 {n:'Catacombe dell\'Appia', biome:'cave', lv:[29,33], len:46, tr:6, pool:[["Bucatini",5],["Spaghetti",4],["Penne",4],["Ziti spezzati",3],["Radiatori",2],["Orecchiette",4],["Gnocchi",2]]},
 {n:'Costa Tirrenica', biome:'beach', lv:[34,38], len:52, tr:7, pool:[["Mezzi paccheri",5],["Paccheri",4],["Creste di gallo",4],["Malloreddus",4],["Orecchiette",3],["Linguine allo scoglio",2],["Fileja",1]]},
 {n:'Pendici dell\'Etna', biome:'volcano', lv:[39,43], len:54, tr:7, pool:[["Busiate",4],["Anelletti",5],["Creste di gallo",3],["Malloreddus",3],["Ziti al ragù",2],["Spaghetti al nero di seppia",2],["Bucatini all'amatriciana",3],["Maltagliati e fagioli",1]]},
];
const CLASSES = {
  coast:['Fisherman','Retired Captain','Parasol Owner'], forest:['Truffle Hunter','Retired Fiat Worker','Vineyard Heir'], lagoon:['Gondolier','Bar Regular','Workshop Owner'],
  plain:['Umarell','Sfoglina','Engine Builder'], vineyard:['Florentine','Livornese','Wine Taster'], cave:['Commuter','Archaeologist','Cat Keeper'],
  beach:['Coffee Purist','Lottery Player','Maradona Devotee'], volcano:['Sicilian Grandfather','Arancino Purist','Volcanologist'], gym:['Sous-chef','Waiter','Dishwasher'],
};
const PNAMES = ['Marco','Giulia','Paolo','Chiara','Luca','Elena','Matteo','Sara','Enzo','Bruna','Dario','Ilaria','Nino','Carla','Ugo','Rita','Fabio','Noemi','Piero','Alba','Tino','Gaia','Ciro','Lina','Aldo','Marta','Ivo','Rosa'];
const QUIPS = { // [before, after]
  'Fisherman':["Belin.|A Ligurian word. Mildly rude. It covers most situations.","Belin.|See above."],
  'Retired Captain':["They say our sailors used to accept lower pay in exchange for the right to complain. I still exercise it.","I'll be complaining about this for years."],
  'Parasol Owner':["That's my square metre of beach you're standing on. Ten euros.","Fine. Eight."],
  'Truffle Hunter':["You didn't see me. You didn't see the dog. There is no oak tree.","Take the wrong path on your way out, please."],
  'Retired Fiat Worker':["Bogia nen.|Don't move. (What other Italians call the Piedmontese.)","I moved. That was the mistake."],
  'Vineyard Heir':["Forgive the intrusion. Would it disturb you terribly if we fought?","With the greatest respect, that was excessive."],
  'Gondolier':["Half an hour is ninety euros. Singing is extra. Lunch is free.","The tide was against me."],
  'Bar Regular':["'Ndemo a bever un'ombra.|Let's go for a small glass of wine.","Another one, then."],
  'Workshop Owner':["I started at five this morning. What time did you get up?","Back to work."],
  'Umarell':["An umarell: a retired man who watches roadworks, hands behind his back. He has been watching you for a while.","I'd have done it differently."],
  'Sfoglina':["Hold the sheet up to the window. If you can see San Luca through it, it's ready.","Too thick today. It's the humidity."],
  'Engine Builder':["Around here you either make ham or engines. My family makes both.","It needs tuning."],
  'Florentine':["Icché tu fai?|What are you doing?","Dante would have found a place for you."],
  'Livornese':["Meglio un morto in casa che un pisano all'uscio.|Better a death in the family than a Pisan at the door.","At least you're not from Pisa."],
  'Wine Taster':["Cherry, some leather, and a certain nervousness. That's you, not the wine.","A short finish."],
  'Commuter':["Nun c'ho voja.|I don't feel like it.","I did say."],
  'Archaeologist':["They wanted to dig a metro line. Every metre there's another emperor.","I'll file that under 'recent'."],
  'Cat Keeper':["The cats were here before you. Lower your voice.","They expected this."],
  'Coffee Purist':["You had a cappuccino after lunch. I can tell.","I need a coffee. A real one."],
  'Lottery Player':["I dreamt about you. A stranger on the road: there's a number for that. Hold still.","The wrong number."],
  'Maradona Devotee':["There's a shrine to him in my bar. With a hair. You may pay your respects first.","Even he lost sometimes. Not often."],
  'Sicilian Grandfather':["...|(He lifts his chin slightly. In Sicily this means no.)","...|(He lifts it again, more slowly.)"],
  'Arancino Purist':["Arancino, with an O. We're on the Catania side. In Palermo they will tell you something else.","Still with an O."],
  'Volcanologist':["Camurrìa.|A nuisance. (Said of volcanoes, relatives and paperwork.)","She's quiet today. The volcano."],
  'Sous-chef':["The kitchen is busy. I'm not.","Yes, chef."],
  'Waiter':["Do you have a reservation?","I'll bring the bill."],
  'Dishwasher':["I see what people leave on their plates. I know everyone.","Back to the sink."],
};
// Meeting that happens at the end of each route
const EXITS = [
 {who:'Unica Representative', boss:1, lv:8, team:["Spaghettini","Pennette"], look:'grunt', pre:["Offelee, fa el tò mestee.|Pastry-cook, stick to your own trade. (Milanese.)","Good morning. I'm with Unica, from Milano. One shape, one sauce, nine minutes. We're rolling it out nationally by the second quarter.","That notebook of yours is full of things that don't scale. May I?"], post:["Understood. I'll put you down as 'not yet aligned'."]},
 {who:'Unica Area Manager', boss:1, lv:14, team:["Pennette","Ziti","Spaghettini"], look:'grunt', pre:["I have a call in ten minutes, so let's be quick.","Do you know how many pasta shapes there are in this country? About five hundred. Do you know how many a warehouse needs?"], post:["One. The answer was one. I'll send you a summary."]},
 {who:'Elia', rival:1, lv:19, look:'rival', pre:["You took the slow road too? I photographed four recipes before breakfast.","Mine is an app, by the way. Yours is a notebook with oil on it. Shall we see which one works?"], post:["Fine. The photos came out blurred anyway."]},
 {who:'Unica Area Manager', boss:1, lv:25, team:["Spaghetti","Mezze maniche","Ziti spezzati","Lasagnette"], look:'grunt', pre:["You again. We offered the sfogline of Bologna a machine. They laughed for some time.","Then they fed us. I've put on two kilos. This has to stop."], post:["Please don't tell Milano about the tortellini."]},
 {who:'Elia', rival:1, lv:30, look:'rival', pre:["Bologna told me I was too thin. Siena told me I was from the wrong district. My mother was born in that street.","So today I cook for her side, for Toscana. And I've started writing things down, on paper. Don't say anything. Just cook."], post:["You're better at listening than I am. That's what it is, I think."]},
 {who:'Unica Director', boss:1, lv:35, team:["Ziti spezzati","Bucatini","Penne","Rigatoni","Spaghetti al pomodoro"], look:'grunt', pre:["We asked the Romans to standardise the carbonara. They said they'd look at it.","That was in March. I've been waiting down here since. It's cooler."], post:["Dottor Brambilla has gone south himself. He's bought a building on Etna. Between us, I hope you get there first."]},
 {who:'Elia', rival:1, lv:40, look:'rival', pre:["A woman in Tropea wouldn't let me leave without a suitcase of food. I'd known her for six minutes.","One more, before the volcano. Properly this time."], post:["Go on. I'll be in Palermo. I know someone there who'd like to see your notebook."]},
 {who:'Dottor Brambilla', boss:1, lv:45, team:["Bucatini all'amatriciana","Rigatoni","Ziti al ragù","Cannelloni al forno","Lasagne alla bolognese","Spaghetti al pomodoro"], look:'boss', pre:["So you're the one with the notebook.","I'm not a villain. People are tired. They come home at eight and they want something that works. One shape. One sauce. No arguments.","This crater would power the whole plant. Convince me I'm wrong."], post:["My grandmother made risotto giallo every Sunday. I never asked her how.","I kept thinking there'd be time.","Leave me a blank page, if you have one. I'll try to remember it."]},
];
const LEAGUE = [
 {who:'Marina', lv:46, look:'chef', c:'#577b99', team:["Calamarata","Linguine allo scoglio","Spaghetti al nero di seppia","Bigoli in salsa","Conchiglioni ripieni"], pre:["The first course is the sea. Mazara, five this morning. Nothing on this table is older than you've been awake."], post:["Good. You let it taste of what it is."]},
 {who:'Silvano', lv:47, look:'chef', c:'#7d6b85', team:["Gigli","Agnolotti del plin","Stelline in brodo","Strozzapreti","Pappardelle ai porcini"], pre:["The second is the woods. We don't talk much, where I'm from. You'll understand if I just start."], post:["Hm.|(In the mountains, this is applause.)"]},
 {who:'Bianca', lv:48, look:'chef', c:'#c0963f', team:["Ravioli di magro","Maccheroni gratinati","Cappellacci di zucca","Lasagne alla bolognese","Tortelloni"], pre:["The third is milk, and what time does to it. Some of this is older than your trip."], post:["Patience. You have some. Good."]},
 {who:'Elia', rival:1, lv:50, look:'rival', pre:["So they drew the two of us. I told them I wasn't ready, and they said nobody is.","I filled a whole notebook, you know. It has oil on it."], post:["That was the best one yet. Go on. And win it, or I'll have lost for nothing."]},
 {who:'Nonna Pina', lv:51, look:'nonna', team:["Rigatoni","Maltagliati e fagioli","Trofie avvantaggiate","Paccheri alla pescatora","Gnocchi alla sorrentina","Lasagne alla bolognese"], pre:["There you are. Have you eaten?","I took the train. You didn't think I'd let you finish it alone.","I walked this road when I was your age. Every page you've filled, I lost. Show me that you didn't only copy them."], post:["A megghiu parola è chidda ca nun si dici.|The best word is the one you don't say.","...","I'm very proud of you. There. I said it. Now sit down, it's getting cold."]},
];
const HOUSE = [ // one request per town
 {who:'Neighbour', want:{ing:'basilico',n:3}, give:{silver:3}, say:"I'm making pesto and I'm three bunches of basil short. I'd buy some, but have you seen the price?"},
 {who:'Old Sailor', want:{sp:"Linguine,Linguine allo scoglio"}, give:{tiramisu:2}, say:"I haven't had linguine since I came ashore. Would you show me some?"},
 {who:'Truffle Hunter', want:{ing:'tartufi',n:4}, give:{fonduta:2}, say:"The dog ate the harvest. Four truffles would save my season. I won't ask where you found them. You wouldn't tell me."},
 {who:'Mask Maker', want:{sp:"Spaghetti neri,Spaghetti al nero di seppia"}, give:{goldf:3}, say:"I need a real black for a mask. Paint is never right. Would you bring me spaghetti neri?"},
 {who:'Professor', want:{sp:"Lasagnette,Lasagne alla bolognese"}, give:{passatelli:2}, say:"I teach layered structures. My students have only seen diagrams. Do you have lasagnette?"},
 {who:'Landlady', want:{ing:'uova',n:6}, give:{stracciatella:3}, say:"Six eggs. I'd go myself, but it's three flights of stairs and I don't feel like it."},
 {who:'Pizzaiuolo', want:{ing:'pomodori',n:6}, give:{zuppa:3}, say:"The oven is hot and I have no tomatoes. Bring me six and you're family. That isn't a figure of speech."},
 {who:'Onion Farmer', want:{sp:"Fileja,Fileja al sugo,Fileja alla 'nduja"}, give:{morzello:3}, say:"Everyone asks about the onions. Nobody asks what we eat them with. Show me fileja and I'll cook for you."},
 {who:'Puppeteer', want:{sp:"Busiate,Busiate alla trapanese"}, give:{caponata:3,goldf:3}, say:"The paladin's helmet has lost its curls. Busiate would do. Do you have any?"},
];
const QUIZ = [ // question, correct, wrong, wrong
 ["What does 'al dente' literally mean?","To the tooth","To the pot","On time"],
 ["Which city is the home of ragù alla bolognese?","Bologna","Milano","Bari"],
 ["What is NOT in a classic Roman carbonara?","Cream","Egg yolk","Guanciale"],
 ["Which sea lies between Italy and Croatia?","Adriatic","Tyrrhenian","Ionian"],
 ["Which island does pasta alla Norma come from?","Sicily","Sardinia","Elba"],
 ["Which nuts are in classic Genoese pesto?","Pine nuts","Hazelnuts","Pistachios"],
 ["Italy became a unified kingdom in...","1861","1789","1918"],
 ["The leader's jersey of the Giro d'Italia is...","Pink","Yellow","Green"],
 ["Which volcano buried Pompeii in the year 79?","Vesuvius","Etna","Stromboli"],
 ["Who painted the Sistine Chapel ceiling?","Michelangelo","Raphael","Caravaggio"],
 ["What does 'tiramisù' literally mean?","Pick me up","Sweet dream","Little cake"],
 ["Which city hosts the horse race called the Palio?","Siena","Torino","Verona"],
 ["How many men's football World Cups had Italy won by 2022?","4","2","6"],
 ["Italy's longest river is the...","Po","Tiber","Arno"],
 ["Balsamic vinegar 'tradizionale' comes from Reggio Emilia and...","Modena","Genova","Lecce"],
 ["Who wrote the Divine Comedy?","Dante","Petrarca","Boccaccio"],
 ["In which city is the opera house La Scala?","Milano","Venezia","Roma"],
 ["Cacio e pepe is made with pasta, black pepper and...","Pecorino","Mozzarella","Ricotta"],
 ["Which region is the 'heel' of the Italian boot?","Puglia","Calabria","Liguria"],
 ["Mozzarella di bufala is made with milk from...","Water buffalo","Sheep","Goats"],
 ["The dome of Florence's cathedral was designed by...","Brunelleschi","Bernini","Palladio"],
 ["Which tiny state sits entirely inside Italy, near Rimini?","San Marino","Monaco","Andorra"],
 ["What is 'guanciale' made from?","Pork cheek","Beef shank","Tuna"],
 ["The highest mountain on the Italian border is...","Mont Blanc","Etna","Marmolada"],
 ["What does 'spaghetti' come from?","Spago, twine","Spada, sword","Spazio, space"],
 ["In Scopa, the most valuable single card is the...","Seven of coins","Ace of cups","King of swords"],
 ["Which composer wrote La Traviata and Aida?","Verdi","Puccini","Vivaldi"],
 ["The Pantheon in Rome has a dome made of...","Concrete","Marble","Wood"],
 ["Limoncello is typical of the coast near...","Amalfi","Trieste","Rimini"],
 ["Prosecco comes from the north-east, mainly Veneto and...","Friuli","Umbria","Molise"],
];
if (typeof module!=='undefined') module.exports={TYPES,STRONG,eff,TRAITS,M,STATUS,LINES,SP,byName,ITEMS,INGS,TOWNS,ROUTES,CLASSES,PNAMES,QUIPS,EXITS,LEAGUE,HOUSE,QUIZ,POOL};
