'use strict';
// What there is to collect: techniques, things from far away, and the twenty written recipes
const TECH={ // name, where you learn it, effect, the tip itself
 cold:{n:'Cold mortar',r:'Liguria',e:{aro:1.4},d:'Put the mortar in the fridge first. Air and heat are what turn basil black.'},
 butter:{n:'Cold butter, off the heat',r:'Piemonte',e:{cre:1.4},d:'Take the pan off, then add cold butter in pieces and shake. It thickens instead of splitting.'},
 grill:{n:'Under the grill',r:"Valle d'Aosta",e:{bit:1,sav:.8},d:'Five minutes at the top of the oven. A crust is a second texture for free.'},
 mante:{n:'Mantecatura',r:'Lombardia',e:{cre:1.2,sav:.5},d:"Beat in butter and cheese off the heat until it moves like a wave: all'onda."},
 smoke:{n:'A little smoke',r:'Trentino-Alto Adige',e:{sav:.9,aro:.8},d:'Smoke is a seasoning. Add it like salt, not like weather.'},
 insauce:{n:'Finish it in the sauce',r:'Veneto',e:{sav:1.1,cre:.6,bit:-.3},d:'Drain two minutes early and finish in the pan with cooking water. The starch ties everything together.'},
 sour:{n:'Something sour at the end',r:'Friuli-Venezia Giulia',e:{aci:1.4},d:'If a dish tastes flat, it usually needs acid, not salt.'},
 soff:{n:'Slow soffritto',r:'Emilia-Romagna',e:{sav:1.1,aro:.5},d:'Onion, carrot and celery, low heat, half an hour. If it sizzles loudly, it is too hot.'},
 garlic:{n:'Garlic in cold oil',r:'Toscana',e:{aro:1.3},d:'Start garlic and oil cold, together. It gives its flavour before it can burn.'},
 table:{n:'Grate it at the table',r:'Umbria',e:{aro:1,sav:.5},d:'Truffle and cheese lose their smell quickly once cut. Let people grate their own.'},
 wine:{n:'Sfumare',r:'Marche',e:{aci:1.1,aro:.5},d:'A splash of wine in a hot pan, and wait until the smell of alcohol is gone.'},
 pepper:{n:'Toast the pepper',r:'Lazio',e:{hot:.7,aro:1},d:'Whole peppercorns in a dry pan, then crush them. Cacio e pepe is two ingredients, so both must be awake.'},
 chit:{n:'Rough edges',r:'Abruzzo',e:{bit:1.2},d:'Pasta cut on wires or pushed through bronze has a rough surface. Sauce stays on it.'},
 rest:{n:'Let it rest',r:'Molise',e:{cre:.7,sav:.6},d:'Baked dishes and stews are better after a quarter of an hour. So are most arguments.'},
 mutter:{n:'The ragù that mutters',r:'Campania',e:{sav:1.4,aci:-.7},d:"'Pippiare': one bubble, then another, for hours. Cooks say that this sweetens the tomato without sugar."},
 water:{n:'Greens in the same water',r:'Puglia',e:{aro:.7,bit:.8},d:'Cook the greens and the pasta in one pot. The water does the seasoning.'},
 second:{n:'Three seconds in the oil',r:'Basilicata',e:{bit:1.5},d:'Dried peppers puff up in three or four seconds, and burn right after. They turn crisp as they cool.'},
 melt:{n:'Melt it slowly',r:'Calabria',e:{hot:.8,cre:.8},d:"'Nduja goes in a warm pan, not a hot one. It should melt, not fry."},
 toast:{n:'Toast it first',r:'Sardegna',e:{bit:.8,aro:.8},d:'Fregola is toasted in the oven before it is boiled. Toasting gives flavour and keeps the grain firm.'},
 agro:{n:'Agrodolce',r:'Sicilia',e:{aci:1,cre:.4,hot:-.6},d:'Vinegar and sugar, cooked until they agree. They say it came with the Arabs. It stayed for lunch.'} };
Object.assign(SPEC,{ miso:{n:'Miso',r:'far',e:{sav:2.4,cre:.5},d:'Fermented soybeans. It gets on with butter surprisingly well.'}, yuzu:{n:'Yuzu',r:'far',e:{aci:2.2,aro:1.2},d:'A citrus that smells like three others.'}, goch:{n:'Gochujang',r:'far',e:{hot:2.2,sav:1},d:'Korean chili paste, fermented and slightly sweet.'}, coco:{n:'Coconut milk',r:'far',e:{cre:2.6,hot:-.6},d:'In some houses, grounds for separation.'}, zaat:{n:"Za'atar",r:'far',e:{aro:2.2,aci:.6},d:'Wild thyme, sesame and sumac. It only had to cross one sea.'}, pank:{n:'Panko',r:'far',e:{bit:2.4},d:'Breadcrumbs that went abroad and came back taller.'} });
const FAR=Object.keys(SPEC).filter(k=>SPEC[k].r==='far');
// Modern places enjoy a surprise. Elsewhere it is taken personally.
const OPEN=['Lombardia','Piemonte','Friuli-Venezia Giulia','Sicilia'];
const RECIPES={
 'Liguria':"Roll egg pasta until you can read through it, and cut it into sheets like handkerchiefs. In a mortar: garlic, basil and coarse salt, then pine nuts, then Parmigiano and pecorino, and oil last. Loosen the pesto with a spoon of cooking water. Never heat it.",
 'Piemonte':"Many yolks, little else: rich dough, rolled thin and cut finer than tagliatelle. They cook in about a minute. Dress with butter melted in a little cooking water, and shave the raw truffle over the plate at the table.",
 "Valle d'Aosta":"Layer stale bread, boiled savoy cabbage and plenty of fontina in a dish. Pour over hot meat broth, then melted butter. Bake until there is a crust, and let it stand before you serve it.",
 'Lombardia':"Soften onion in butter, with bone marrow if you have it. Toast the rice, add wine, then hot broth one ladle at a time. Dissolve the saffron in broth and add it towards the end. Off the heat, beat in cold butter and grated cheese.",
 'Trentino-Alto Adige':"Cubes of stale bread, milk, egg, fried onion, speck, parsley and a little flour. Rest for half an hour. Shape balls with wet hands and simmer them for about a quarter of an hour. Serve in broth, or with melted butter.",
 'Veneto':"Make the broth from the empty pea pods. Soften onion and pancetta, add the peas and the rice, then the broth. Butter, Parmigiano and parsley at the end. It should be looser than a risotto and eaten with a spoon.",
 'Friuli-Venezia Giulia':"Cook sliced potatoes and onion slowly until soft. Add grated Montasio, some young and some aged, and mix until it melts. Then leave it alone until a crust forms, and turn it over like an omelette.",
 'Emilia-Romagna':"Filling: pork loin, prosciutto, mortadella, Parmigiano, egg and nutmeg. Thin egg pasta, small squares, folded around a fingertip. Cook and serve them in capon broth. Not in cream.",
 'Toscana':"Flour, water and a little oil, rolled by hand into thick strings. Crush the aglione and let it melt in oil over very low heat, with a splash of wine. Add tomato and chili, and cook until it is a cream.",
 'Umbria':"A plain dough of flour, water, salt and a little raising agent, flattened to a disc a finger thick. Cook it on a very hot stone or cast iron, a few minutes each side. Split it and fill it with sausage and greens.",
 'Marche':"Cut the tender Ascoli olives off the stone in one spiral. Fill them with mixed meats, browned with vegetables, minced, and bound with egg, Parmigiano and nutmeg. Flour, egg, breadcrumbs, and fry.",
 'Lazio':"Start the guanciale in a cold pan and let the fat run. Beat yolks with pecorino and a lot of black pepper. Off the heat, mix pasta with the fat, then with the egg and some cooking water, until it is a cream. No cream.",
 'Abruzzo':"Small cubes of mutton on a thin skewer, some lean and some fat. A narrow grill with very hot charcoal, a few minutes, turning often. Salt at the end. You eat them with your hands, and you count the sticks.",
 'Molise':"Pork in thick slices, rubbed with garlic, salt and a great deal of sweet and hot pepper powder. Leave it to rest. Bake it slowly, and finish with a splash of vinegar.",
 'Campania':"Large pieces of pork and beef, browned slowly with onion. Wine, tomato concentrate, then passata. Six hours at least, with one bubble at a time. The sauce goes on the pasta, the meat comes after.",
 'Puglia':"In a wide dish, all raw: onions, sliced potatoes, tomatoes, open mussels, rice, pecorino, and potatoes again. Add the mussel water and enough water to reach the rice. Bake for about an hour, until the top is brown.",
 'Basilicata':"Dried sweet Senise peppers. Wipe them, don't wash them, and take out the seeds. One or two seconds in hot oil, then out onto paper. They become crisp as they cool. Salt, and do not turn your back.",
 'Calabria':"Half-cook short pasta. Layer it with ragù, tiny fried meatballs, boiled eggs, soft cheese and a little spicy salame. Pecorino on top. Bake it, and let it rest, or it will not hold together.",
 'Sardegna':"Dip sheets of pane carasau in hot broth for a moment. Layer them on the plate with tomato sauce and grated pecorino. Put a poached egg on top, and break it at the table.",
 'Sicilia':"Boil wild fennel, keep the water, and cook the bucatini in it. Soften onion with anchovy, add sardines, raisins, pine nuts, saffron and the chopped fennel. Finish with toasted breadcrumbs, which were the cheese of those who had none." };
const techsOf=reg=>Object.keys(TECH).filter(k=>TECH[k].r===reg);
const isFar=k=>!!SPEC[k]&&(SPEC[k].r==='far'||SPEC[k].r==='Oltremare');
const isForeign=(k,reg)=>SPEC[k]&&SPEC[k].r!==reg;
// Purists and moderns: what outside ingredients do to a chef's opinion
const manners=(ex,reg)=>{ const f=ex.filter(k=>isForeign(k,reg)), far=f.filter(isFar).length, near=f.length-far; return OPEN.includes(reg)?(far?5:0)+Math.min(1,near)*2-Math.max(0,far-1)*4:-8*far-3*near; };
if (typeof module!=='undefined') module.exports={TECH,FAR,OPEN,RECIPES,techsOf,isForeign,manners};
