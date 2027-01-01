'use strict';
// The whole table: antipasti, primi, secondi and dolci of every region. More shapes of pasta, too
// name | course: a p s d | how it is cooked | drawing (a pasta shape starts with !) | savoury aroma acid creamy hot bite | what is in it | a word about it
// how: p boil, f fry, g grill or pan, s stew and stir, o oven, k knife, w whisk.  in it: o tomato, e herbs, m sea, f cheese, k chili, t truffle, M meat
const COURSES={a:['Antipasto','Antipasti'],p:['Primo','Primi'],s:['Secondo','Secondi'],d:['Dolce','Dolci']};
const HOW={p:{n:'In the pot',v:'Boiled'},f:{n:'Frying',v:'Fried'},g:{n:'Over the fire',v:'Grilled, or in the pan'},s:{n:'Slowly',v:'Stirred, or stewed for a long time'},o:{n:'In the oven',v:'Baked'},k:{n:'With the knife',v:'Cut, and not cooked'},w:{n:'With the whisk',v:'Whisked'}};
const PIATTI=`#Valle d'Aosta
Polenta concia|p|s|mound:#e0b95a:#f0dfae|310503|f|As much cheese as polenta. If you can still stir it, there isn't enough.
Seupa à la vapelenentse|p|o|bowl:#dcc58a|320503|f|Bread, cabbage, fontina and broth, baked until it stops moving. From the valley of Valpelline.
Fonduta valdostana|a|s|bowl:#ecd79a|320501|f|Fontina, milk and egg yolks, warmed slowly. If it boils, it breaks. It waits until you look away.
Carbonade|s|s|bowl:#7a4a38|431302|M|Beef and onions in red wine. It was once made with salted meat, because winter was long.
Costoletta alla valdostana|s|f|cutlet:#cf9a52|420503|fM|Veal with fontina inside, breaded, in butter. Nobody has ever called it light.
Boudin|a|g|sticks:#7d3f4a|411213|M|A sausage of potatoes, beetroot and lardo. The colour is the beetroot.
Lardo d'Arnad e castagne|a|k|toast:#f3e6dc|440402|M|Lardo cured in wooden boxes with mountain herbs, and chestnuts with honey. Eat it before it melts.
Favò|p|p|bowl:#a98a62|420424|fM|Ozein's soup of broad beans, small pasta, sausage, fontina and rye bread. After it, you sit for a while.
Soça|p|o|block:#c9b06e|420403|fM|Cogne puts potatoes, cabbage, meat and fontina in one dish. Snow does the rest.
Soupe cogneintse|p|o|bowl:#e3cb8c|320503|f|Rice, bread, broth and a great deal of fontina. In Cogne this is a soup. You can stand a spoon in it.
Camoscio in civet|s|s|bowl:#5f3a30|442202|M|Chamois, days in red wine and herbs. It ran up mountains all its life, and needs the rest.
Tegole|d|o|round:#c9995a|121204||Roof tiles, but of hazelnut and almond, and thin. They used to be laid over a rolling pin to curve.
Mécoulin|d|o|loaf:#c79a5c|130302||The sweet bread of Cogne, with raisins, for Christmas.
Blanc-manger|d|w|scoop:#f7f2e6|130500||Milk, sugar, and patience. White as everything you see from the window.
Gnocchi alla bava|p|p|!gnocco|310502|f|'Bava' means dribble: it is the cheese, pulling threads from the plate to your chin.
#Piemonte
Acciughe al verde|a|k|toast:#738c68|442112|m|Anchovies under a green sauce. Piemonte has no sea, but it had salt merchants.
Polenta ai porcini|p|s|mound:#e0b95a:#94735a|340403|t|Stirred for the better part of an hour. The stirring is not optional.
Torta di nocciole|d|o|cake:#a9794a|140304||The hazelnuts of the Langhe, sugar, eggs. Some bakers leave the flour out altogether.
Panissa|p|s|mound:#b98a6a:#8a4f42|421303|M|Rice and beans from the paddies of Vercelli, with a salame kept soft under lard. In Novara a similar dish is called paniscia. Do not mix them up.
Bonet|d|o|block:#7a5343|130501||A dark custard of cocoa and crumbled amaretti. In dialect a bonet is a hat.
Bagna cauda|a|s|bowl:#a98256|540301|m|Garlic, anchovies and oil, kept warm over a flame. Everybody dips into the same pot, so nobody can complain tomorrow.
Vitello tonnato|a|k|slices:#e9d3bb:#d9a08c|422401|mM|Cold veal under a sauce of tuna and capers. It sounds like a mistake. It is older than you.
Carne cruda all'albese|a|k|slices:#b5484a:#c95a58|331103|M|Raw veal, cut with a knife, oil, lemon. In autumn somebody shaves a truffle over it, and the price goes quiet.
Brasato al Barolo|s|s|steak:#6a3a34:#8a4a40|442302|M|A piece of beef, a bottle of Barolo, a whole afternoon. People argue about the bottle.
Bollito misto|s|s|slices:#c98a78:#b5735f|421202|M|Seven cuts and seven sauces, by tradition. It comes on a trolley, and the trolley comes back.
Fritto misto alla piemontese|s|f|balls:#c9904d:9|421313|M|Liver, sausage, sweet semolina, amaretti and apple, all from one pan. Dessert is somewhere in the middle.
Finanziera|s|s|bowl:#c4926a|432301|M|Cockscombs, sweetbreads and Marsala. Cavour is said to have loved it. Ask what's in it afterwards.
Paniscia|p|s|mound:#a8664e:#7f3f38|421304|M|Novara's rice with beans and salame. Don't call it panissa. That one is from Vercelli, forty minutes away, and another world.
Gianduiotto|d|w|block:#6a4636|130401||Torino, 1865: cocoa was expensive, the hazelnuts were next door. It looks like a small boat turned over.
Krumiri|d|o|crescent:#d3a45a|130204||Biscuits from Casale Monferrato, bent like the king's moustache, they say.
Baci di dama|d|o|balls:#c39a68:3|140303||Two halves of hazelnut, and chocolate between them. 'Lady's kisses', from Tortona.
Panna cotta|d|w|scoop:#fbf6ea|020500||Cooked cream that trembles. If it stands still, there's too much gelatine in it.
Zabaione|d|w|glass:#efcf6e|141500||Yolks, sugar, Marsala, and an arm that doesn't tire. For the weak, the ill, and everybody else.
Tajarin|p|p|!nest|340402|t|Thin as thread, with an unreasonable number of yolks. Butter, and then whatever the dog found.
Rabaton|p|o|balls:#8fa06a:3|330401|ef|Herb and ricotta dumplings from the plain of Alessandria. 'Rabattare' is to roll about, and they do.
#Liguria
Farinata|a|o|round:#d9ae55|320303||Chickpea flour, water, oil, a very hot oven. Legend says a storm at sea mixed the first one.
Stoccafisso accomodato|s|s|bowl:#c48a6a|431203|mo|Dried cod came from Norway by ship. Genova added everything it had on the hills.
Pandolce genovese|d|o|loaf:#b98a55|142203||Raisins, pine nuts and candied citrus. By custom the youngest carries it in with a sprig of laurel on top, and the oldest cuts it.
Torta pasqualina|a|o|cake:#9aae7e|331303|ef|Easter pie of chard and whole eggs. Tradition asks for 33 layers of dough. Most grandmothers stop counting.
Sardenaira|a|o|pizza:#a9503f|432103|om|Sanremo's flatbread. It is not a pizza. They will tell you so before you ask.
Cappon magro|s|k|mound:#a9bb8e:#f1e6cf|443103|me|A tower of fish and vegetables on ship's biscuit. Invented for fasting days, and not remotely modest.
Focaccia genovese|a|o|pizza:#d9b26a|421103||Oil, salt, and small holes made with the fingers. In Genova they dip it into the cappuccino. Try it before you say anything.
Focaccia di Recco|a|o|pizza:#efe0b4|320402|f|Two sheets as thin as paper, and soft cheese between them. No yeast. People come by train for it.
Cuculli|a|f|balls:#d3a550:9|330303||Fritters of chickpea flour and marjoram. 'Cuculli' are small cushions, more or less.
Cima|s|s|slices:#e8d3bc:#9aae7e|332302|M|A pocket of veal, stuffed, sewn up and boiled. If it bursts, nobody speaks. De André wrote a song about it.
Coniglio alla ligure|s|s|bowl:#a8744f|442103|M|Rabbit with olives, pine nuts and rosemary. The hills start right behind the beach.
Acciughe ripiene|s|f|toast:#b9a07e|431213|me|Anchovies, opened, filled with herbs and cheese, and closed again. The one time cheese and fish shake hands.
Buridda|s|s|bowl:#b0684a|432202|mo|A stew of whatever the boat brought. The name may be Arabic. The recipe is certainly Genoese: nothing is thrown away.
Mesciua|p|s|bowl:#c9a872|320204||Chickpeas, beans and wheat, from La Spezia. They say dock workers' families picked them up from what fell out of the sacks.
Minestrone alla genovese|p|s|bowl:#8f9a5c|342203|e|Every vegetable of the garden, and pesto at the end. Eaten lukewarm, on deck, by people who had seen no green for months.
Canestrelli di Torriglia|d|o|star:#e6c98c|130303||Small butter flowers with a hole in the middle, under icing sugar. Don't laugh while eating one.
Latte dolce fritto|d|f|diamond:#e3bd78|030412||Fried milk. It sounds impossible, and takes a night in the fridge.
Baci di Alassio|d|o|balls:#7d5440:3|140302||Hazelnut and cocoa, joined by chocolate. Not to be confused with the ladies of Tortona.
Pansoti con le noci|p|p|!ravioli|330402|e|'Pot-bellied', and filled with wild herbs. Walnut sauce, always. Tomato would be a scandal.
Mandilli de sæa|p|p|!scrap:raw|341202|e|'Silk handkerchiefs', so thin that you could read through them. Pesto, two layers, done.
Trenette al pesto|p|p|!strands:flat|342203|e|Flat, narrow, and from Genova. With potatoes and green beans in the same water.
#Lombardia
Panettone|d|o|dome:#b98146|143303||From Milano. In December it is everywhere, and in January it is half price.
Risotto alla milanese|p|s|mound:#e2b53c:#e2b53c|340502|f|Risotto giallo, with a little bone marrow melted in the pan. Brambilla's grandmother made it every Sunday.
Ossobuco|s|s|steak:#b98468:#c98a5a|432302|M|'Bone with a hole'. The marrow is the point. There is a small spoon for it, which some call the tax collector.
Cotoletta alla milanese|s|f|cutlet:#d3a04e|411313|M|On the bone, in butter, as thick as the bone. The letter that proves it's older than the Viennese one is probably invented.
Cassoeula|s|s|bowl:#a8704a|432302|M|Savoy cabbage and all the pork nobody else wanted. You wait for the first frost, because the cabbage does.
Mondeghili|a|f|balls:#a8683f:9|421313|M|Meatballs made from yesterday's roast. The word came from the Spanish, who had it from the Arabs. Milano kept it.
Sciatt|a|f|balls:#8a6a4c:3|321423|f|Buckwheat fritters with a heart of melted cheese. In Valtellina 'sciatt' is a toad. They do look like it.
Nervetti|a|k|slices:#d9c3a5:#b5574a|323014|M|Cartilage, onion, vinegar. In the osteria it came with the wine, and nobody asked for the English word.
Missultin|a|g|fish:#a89878|531203|m|Shad from Lake Como, salted, dried on wires in the sun and pressed. Grilled, with vinegar and polenta.
Polenta taragna|p|s|mound:#9a8260:#e6cf8c|420503|f|Buckwheat and maize, stirred with a long stick, the tarai. Then the cheese, and then you can't stir any more.
Risotto alla pilota|p|s|mound:#e9dfc2:#a5604a|421203|M|From Mantova, for the men who husked the rice. The risotto nobody stirs. Milano prefers not to know.
Zuppa pavese|p|s|bowl:#e3c078|320402|f|Broth, toast, an egg. They say a farmer's wife made it for the King of France, who had just lost the battle, and everything else.
Busecca|s|s|bowl:#b9805c|431302|oM|Tripe with white beans. The Milanese used to be called 'busecconi', tripe eaters. They took it as a compliment.
Luccio in salsa|s|s|fish:#93a07c|442112|me|Pike from the Mincio, cold, under parsley, capers and anchovy. The Gonzaga liked to see it coming.
Sbrisolona|d|o|round:#d9ae62|130304||A Mantuan cake you can't cut. You put it in the middle, and somebody hits it.
Torrone di Cremona|d|w|block:#f4ead2|130205||Honey, egg white, almonds. They say it was served at a wedding in 1441, in the shape of a tower. The tower is still there.
Colomba|d|o|star:#d3a052|142303||The dove of Easter. In the 1930s a panettone maker wondered what to do with the ovens in spring.
Polenta e osei|d|o|dome:#e6c04a|130402||In Bergamo it is a cake, and the birds are chocolate. Elsewhere, ask first.
Tortelli di zucca|p|p|!ravioli|232502|f|Mantova: pumpkin, amaretti and mostarda, in one parcel. On Christmas Eve, and the dessert starts early.
Marubini|p|p|!tortellino|420302|M|Cremona's stuffed pasta, in a broth made from three meats. 'I tre brodi'. Two would be a soup.
Scarpinocc|p|p|!halfmoon|320502|f|From Parre, above Bergamo. Pinched in the middle, so that it looks like the cloth shoes people wore there.
#Trentino-Alto Adige
Strudel|d|o|cake:#c99a5b|142303||The dough must be thin enough to read a love letter through.
Zelten|d|o|round:#8a5c40|142204||Perhaps from 'selten', seldom: a Christmas bread so full of fruit that you could only afford it once a year.
Canederli|p|p|balls:#d9bf94:3|420402|M|Bread dumplings with speck, in broth. In the same valley they are also called Knödel, and both are correct.
Tortel di patate|a|f|round:#c99a52|321213||Grated potato, salt, a hot pan. The Val di Non has apples everywhere, and dreams of potatoes.
Smacafam|a|o|block:#a8784a|421313|M|'Knock the hunger out': buckwheat and sausage, for Carnival. It does.
Tirtlan|a|f|round:#d3a55a|321313|e|Fried rye rounds from the Val Pusteria, with spinach or sauerkraut. They come out faster than you can count.
Strangolapreti|p|p|balls:#8a9c62:3|331402|ef|Stale bread, spinach, butter. 'Priest stranglers': in Trento they say the bishops of the Council couldn't stop eating them.
Zuppa d'orzo|p|s|bowl:#c4a878|421203|M|Barley and smoked meat. Everybody who has ever come down from a mountain has loved it.
Zuppa di vino|p|s|bowl:#ead9a0|132501||Wine soup from Terlano: white wine, cream, cinnamon. It's allowed before noon, because it's a soup.
Gulasch|s|s|bowl:#8f3f2c|432232|oM|It arrived with the Empire. The Empire left. The goulash had already unpacked.
Carne salada|s|k|slices:#a8484a:#c46a60|442103|M|Beef in salt, pepper and juniper for weeks. With beans, raw or just touched by the pan.
Stinco di maiale|s|o|steak:#a5643c:#7d4a30|432213|M|A whole shin of pork, crackling and all, for one. Nobody in the hut has ever asked for half.
Tonco del pontesel|s|s|bowl:#8a5a40|431302|M|A stew of what was left. The 'pontesel' is the balcony, where the sausages hung.
Kaiserschmarrn|d|g|rosette:#e3b86a|032402||The Emperor's mess: a thick pancake, torn up, with lingonberries. They say it was an accident, and that he had seconds.
Krapfen|d|f|round:#c98f48|131412||A ball of dough with jam. The jam always comes out on the other side.
Strauben|d|f|rosette:#d9a855|131313||Batter poured through a funnel into hot fat, in one long line. Every mountain fair smells of it.
Torta di grano saraceno|d|o|cake:#8a6448|142303||Buckwheat, almonds and lingonberry jam. Dark, crumbly, and gone by four.
#Veneto
Baccalà mantecato|a|w|scoop:#f4efe2|430401|m|In Venezia 'baccalà' means stockfish. Beaten with oil until it becomes a cloud.
Tiramisù|d|w|block:#efe3cb|140501||'Pick me up'. Treviso says it was born there. Friuli has documents that disagree.
Pandoro|d|o|star:#e3bd6c|130402||From Verona. Domenico Melegatti filed the patent on 14 October 1894. No raisins, no candied fruit, and strong opinions about that.
Sarde in saor|a|f|toast:#c9b7a6|433212|m|Fried sardines under sweet and sour onions. Sailors' food: it is better on the second day, and better still on the third.
Risotto di gò|p|s|mound:#efe6cf:#d9ccae|430502|m|From Burano. The gò is a small, bony lagoon fish nobody would buy. So they boiled it for the stock and kept the secret for the rice.
Moeche fritte|s|f|balls:#c98a4a:3|522123|m|Lagoon crabs taken in the few hours when they have lost their shell, in spring and autumn. The fishermen watch them day and night.
Bisato su l'ara|s|o|eel:#5d5a4e|442302|m|Eel baked on bay leaves in its own fat, once on the hot stones of the glass furnaces. No oil. Murano and Burano both claim it.
Fritole|d|f|balls:#b8793f:3|142313||Venetian Carnival fritters. The Republic had a guild for the people allowed to fry them.
Polenta e schie|a|s|mound:#f6f0dc:#b9a08c|430403|m|Tiny grey lagoon shrimps on soft white polenta. In Venezia polenta is white. Yellow is for the mainland.
Carpaccio|a|k|slices:#b0383c:#c9484a|331201|M|Harry's Bar: a countess wasn't allowed cooked meat. The reds reminded Cipriani of a painter who had an exhibition in town.
Folpetti|a|s|bowl:#a5524c|432103|m|Small octopuses from a stall in Padova, with oil and parsley. You eat them standing, off a paper plate, in a good coat.
Radicchio alla griglia|a|g|leaf:#8a3448|230012||Treviso's winter flower, over the fire. Bitter, and it means it.
Risi e bisi|p|s|mound:#dfe0a8:#8fae62|331401|ef|Rice and peas, served to the Doge on the day of San Marco. Too thick for a soup, too loose for a risotto, exactly right.
Risotto all'Amarone|p|s|mound:#8a4a58:#6a3040|431402|f|Verona pours a bottle people keep for weddings into the rice. The rice turns purple, and so do the accountants.
Sopa coada|p|o|bowl:#a8764c|430302|M|Treviso: pigeon and bread, brooding in a low oven for hours. 'Coada' means hatched, say some. Hidden under the bread, say others.
Baccalà alla vicentina|s|s|bowl:#e6d2a4|530401|m|Stockfish, onions, milk, and four hours or more. You may shake the pot. You may not stir it. There's a brotherhood that checks.
Fegato alla veneziana|s|g|slices:#8a4a3c:#e3cf9f|441301|M|Liver and slow white onions. The onions take an hour, the liver takes three minutes. Then you run to the table.
Pastissada de caval|s|s|bowl:#6a3a30|442302|M|Horse, wine and spices, from Verona. They date it to a battle in the year 489. There were many horses.
Galani|d|f|rosette:#e3bd78|121114||Ribbons of Carnival dough. Every town has them, and every town has another name for them.
Zaeti|d|o|round:#e0b040|131203||'Little yellow ones': cornmeal, raisins, a little lemon. Hard enough to need a glass of sweet wine. That may have been the idea.
Fregolotta|d|o|round:#c9a062|130205||Treviso's cake of crumbs. You break it by hand, and nobody gets the piece they wanted.
Casunziei|p|p|!halfmoon|232403|f|Cortina: beetroot inside, poppy seeds outside. The only pasta that blushes.
Bigoli con l'anatra|p|p|!strands:thick|431303|M|You cook the bigoli in the broth of the duck. Then the duck comes, too.
Gargati|p|p|!tube:rig|421303|M|Vicenza's own, pushed through a hand press. With 'consiero', a sauce of meat, peas, and a bit of everything.
#Friuli-Venezia Giulia
Frico|a|g|round:#d9a94f|420414|f|Montasio and potatoes fried into a golden disc. It started as a way to use up the rinds.
Jota|p|s|bowl:#a57e5c|323303|M|Trieste's soup of beans and sauerkraut. Better tomorrow. Nobody has ever waited.
Gubana|d|o|ring:#b98045|142303||A sweet snail from the Natisone valleys. It is correct to pour plum brandy on it.
Prosciutto di San Daniele|a|k|slices:#c9706a:#e0988c|420201|M|Thirteen months at least, pressed into the shape of a guitar, with the trotter on. They say it's the wind.
Prosciutto cotto con il kren|a|k|slices:#e0a59a:#f0c4b8|430232|M|Trieste, half past ten in the morning: warm ham, cut by hand, under a small snowfall of horseradish.
Toc' in braide|a|s|mound:#efe0b0:#e6cf8c|320504|f|Soft polenta under a cheese sauce, with crisp maize on top. 'Braide' is the field around the farm.
Granzievola alla triestina|a|k|round:#c46a4a|432103|m|Spider crab, cleaned with great patience, and put back into its own shell. It takes an hour to make, and four minutes to eat.
Frittata alle erbe|a|g|round:#a9a855|341302|e|Wild herbs of the first weeks of spring. Everybody knows where they grow, and nobody will tell you.
Sardoni in savor|a|f|fish:#a8a590|433112|m|Fried, then left under onions and vinegar. Venezia calls it saor, and thinks it is the only one.
Gnocchi di susine|p|p|balls:#dcc08c:3|132402||A plum inside a potato dumpling, cinnamon and butter on top. In Trieste this is a first course. Nobody blinks.
Brovada e muset|s|s|bowl:#a8687a|423203|M|Sour turnips and a sausage made from the pig's snout. In January it makes complete sense.
Boreto alla graisana|s|s|bowl:#d9c9a4|532102|m|Grado's fishermen: fish, garlic, vinegar, a lot of pepper. No tomato. It hadn't arrived yet, and wasn't missed.
Ćevapčići|s|g|sticks:#8a4c38|431123|M|Small grilled sausages without a skin, raw onion next to them. The border is ten kilometres away. The grill never noticed.
Presnitz|d|o|ring:#b07a44|142203||A pastry snake full of nuts and raisins. Baked for the visit of Sissi, they say. Or for an emperor, twenty years earlier. It has been eaten anyway.
Putizza|d|o|loaf:#7a5038|142303||Cut it, and there's a spiral of nuts, chocolate and rum. Trieste at Easter, and at Christmas, to be safe.
Strucchi|d|f|crescent:#cf9f56|142213||Fried parcels from the Natisone valleys, with the filling of the gubana. The gubana for people who can't wait.
Esse di Raveo|d|o|crescent:#d9b26c|130204||Biscuits in the shape of an S, from a village in Carnia with about four hundred people.
Gnocchi di zucca|p|p|!gnocco|331402|f|Pumpkin, butter, sage and smoked ricotta. You drop them in with a spoon, and they all come out different.
Mlinci|p|p|!scrap:raw|421202||A flat sheet, baked first, then broken into hot water. It came over the hills from Slovenia, dry, in a cloth.
#Emilia-Romagna
Cotoletta alla bolognese|s|f|cutlet:#c9904d|520403|fM|Breaded veal under ham and Parmigiano, finished with a little broth. Milano's is bigger. This one has nothing to prove.
Certosino|d|o|loaf:#6b4a3a|142304||Also 'panspeziale', the apothecaries' bread. Made weeks ahead so it can rest. Bologna registered the recipe at the Chamber of Commerce in 2001.
Panone|d|o|loaf:#80573f|142303||Bologna's other Christmas cake, once the poorer relative of the certosino. Softer, kept moist by the dark local mostarda of apples, pears or quince, and different in every family.
Torta di riso|d|o|diamond:#d9a953|130402||Bologna's 'torta degli addobbi', cut in diamonds and offered to neighbours when the parish hung out its decorations.
Erbazzone|a|o|cake:#7f9468|431303|efM|Reggio Emilia's chard pie, with strutto in the dough and lardo in the filling. Lardo is the cured fat of the pig, strutto is the same fat melted down. Eaten at breakfast, by people who have work to do.
Friggione|a|s|bowl:#b8623f|333202|o|White onions, tomato and a spoon of strutto, cooked for hours. Bologna's recipe comes from a notebook of 1886, written by Maria Manfredi Baschieri. No olive oil in it.
Raviole di San Giuseppe|d|o|crescent:#d3a25f|132203||Half-moon biscuits with mostarda bolognese, made around the 19th of March.
Brodetto d'anguilla|s|s|bowl:#a0543c|433202|mo|Comacchio lives on its eels, caught in autumn when they try to leave for the sea.
Gnocco fritto|a|f|diamond:#dfb060|320313||Squares of dough that swell in the fat until they are mostly air. Then the ham goes on, and melts a little.
Piadina|a|g|wrap:#ead9b0:#b5574a|320203||Flat bread from Romagna. Every ten kilometres it gets thinner. Pascoli wrote a poem about it.
Tigelle|a|g|round:#dcc090|330303|M|Little discs from the Apennines, filled with pounded lardo, garlic and rosemary. The 'tigelle' were the clay plates they were baked between.
Burlenghi|a|g|wrap:#e3cf9c:#c0963f|430204|M|As big as a wheel, as thin as a leaf. Some say it began as a joke, a dough with too much water.
Squacquerone e fichi|a|k|toast:#fbf6e8|221501|f|A cheese that won't stand up, and figs cooked in their own syrup. The spoon was invented for this.
Passatelli in brodo|p|p|bowl:#e0c480|430303|f|Bread, Parmigiano and egg, pushed through a press, straight into the broth. Romagna cures everything with it.
Bomba di riso|p|o|dome:#d3a052|431303|M|Piacenza hides a pigeon under a dome of baked rice. For Assumption Day, in the hottest week of the year.
Cotechino|s|s|slices:#a5524a:#c9796c|520402|M|Boiled for hours, cut thick, with lentils. On the last night of the year half the country eats the same thing.
Zampone|s|s|slices:#9a4a40:#c98a78|530402|M|The same, but inside the trotter. Mirandola was under siege, they say, and the pigs would otherwise have gone to the Pope's army.
Salama da sugo|s|s|bowl:#7a3a34|541302|M|Ferrara's salame, a year old, cooked hanging in the pot so that it doesn't touch the bottom. You eat it with a spoon.
Torta Barozzi|d|o|diamond:#4a332a|141401||Vignola: chocolate, coffee, almonds, no flour. Everybody guesses at the recipe. The family smiles.
Tenerina|d|o|cake:#5a3a2e|130500||Ferrara's chocolate cake, crisp above, wet inside. It looks as if it has gone wrong. That's how you know.
Zuppa inglese|d|w|glass:#c9484a|142500||Custard and sponge, red with alchermes. Not a soup, and nobody can prove that it's English.
Spongata|d|o|round:#d9c49a|142203||Honey, nuts and spices between two thin discs, for Christmas. In Brescello, they say, since the Romans.
Anolini in brodo|p|p|!ravioli|520302|fM|Parma fills them with the juice of a stew that cooked for a day. The meat? That's for the cook.
Pisarei e fasò|p|p|!shell|421303|M|Piacenza: bread gnocchi the size of a bean, with beans. They say a mother-in-law looked at the bride's thumb first.
Garganelli|p|p|!tube:penne|420303|M|A square that was meant to be stuffed. Then the filling ran out, or the cat ate it, and somebody rolled it over a comb.
Gramigna con la salsiccia|p|p|!elbow|421303|M|Little curls, like the weed they are named after. Bologna on a weekday.
Balanzoni|p|p|!tortellino|330402|ef|Green tortelloni, named after Doctor Balanzone, the Bolognese mask who never stops talking.
Tagliatelle al ragù|p|p|!nest|531302|oM|This is what people mean when they say 'spaghetti bolognese'. The width was deposited with a notary in 1972: eight millimetres, cooked.
#Toscana
Pappa al pomodoro|p|s|bowl:#b5574a|333302|oe|Yesterday's bread, today's tomatoes. The bread has no salt. Do not ask a Tuscan why, unless you have the afternoon.
Cantucci|d|o|sticks:#c99a5b|130105||Almond biscuits from Prato, baked twice, and then dipped in vin santo.
Panforte|d|o|round:#7d5540|141214||'Strong bread' from Siena: almonds, honey, candied fruit, spices. One thin slice is a meal.
Cacciucco|s|s|bowl:#9c4335|533233|mok|Livorno's fish stew. Five Cs in the name, and by tradition at least five kinds of fish in the pot.
Lampredotto|s|s|bun:#b98d5c:#8f7a63|441223|eM|The fourth stomach of the cow, in a bun dipped in broth. Firenze queues for it at eleven in the morning.
Panzanella|a|k|bowl:#c9744f|334002|oe|Stale bread, tomatoes, onion, basil, vinegar. In August, when nobody wants to look at a stove.
Crostini di fegatini|a|g|toast:#7d5a48|542302|M|Chicken livers, capers, anchovy. On every Tuscan table, before anybody has sat down.
Cecina|a|o|round:#d9b050|320304||Chickpea flour again. In Livorno it goes into bread, and is called 'five and five', after what it cost: five cents of one, five of the other.
Fagioli all'uccelletto|a|s|bowl:#b5644a|432203|oe|Beans cooked like small birds: sage, garlic, tomato. The birds were never there.
Ribollita|p|s|bowl:#7a7a50|332204|e|Bean and black cabbage soup, boiled again. And again. On Monday it's a soup, on Thursday it's an institution.
Zuppa di farro|p|s|bowl:#a5805a|321204||Spelt from the Garfagnana. The Romans marched on it. The Garfagnana just never stopped.
Bistecca alla fiorentina|s|g|steak:#8a3a34:#a5524a|530104|M|Three fingers thick, on the bone, rare. If you ask for it well done, they'll bring you the bill.
Peposo|s|s|bowl:#5a342c|532242|kM|Beef, red wine, and far too much pepper. The kiln workers of Impruneta cooked it at the mouth of the oven while the tiles baked.
Scottiglia|s|s|bowl:#9a4c38|442222|oM|Every kind of meat in one pot, over toast. They also call it cacciucco of the land.
Castagnaccio|d|o|round:#7a5038|030303||Chestnut flour, rosemary, raisins, no sugar. Children are always disappointed. At forty they understand.
Ricciarelli|d|o|diamond:#f2e6cf|140302||Almond, sugar, orange. Siena. Soft inside, cracked on top, and white all over your coat.
Necci|d|g|wrap:#8a6244:#fbf6ea|130402|f|Chestnut pancakes from the mountains above Pistoia, baked between hot irons, filled with ricotta.
Buccellato di Lucca|d|o|loaf:#9a6238|130303||Raisins and aniseed. Whoever comes to Lucca and doesn't eat it, they say, has never been there.
Schiacciata con l'uva|d|o|pizza:#6a3f5c|132103||Bread dough and wine grapes, pips included. Only in September, only while they pick.
Zuccotto|d|w|dome:#c9484a|141501||Firenze's frozen dome. The shape comes from a helmet, or from Brunelleschi. Depends who's selling it.
Torta co' bischeri|d|o|lattice:#8a5a3c|140403||Rice, chocolate and pine nuts, from near Pisa. The 'bischeri' are the folds of the rim. Also, idiots.
Pici all'aglione|p|p|!strands:thick|342123|o|Flour, water, and the palm of the hand. The garlic is the size of a fist, and polite.
Tordelli lucchesi|p|p|!halfmoon|531303|oM|Meat inside, meat sauce outside. In Lucca you spell them with a D. It isn't a typing error.
#Umbria
Lenticchie e salsiccia|s|s|bowl:#8a6f52|421304|M|The tiny lentils of Castelluccio need no soaking. They have been through enough.
Tegamaccio|s|s|bowl:#a5523c|433122|mo|Fish from Lake Trasimeno, eel first of all, cooked slowly in a clay pot and never stirred. The name means something like 'ugly old pan'.
Panpepato|d|o|loaf:#523a30|141224||Terni's Christmas cake: nuts, chocolate, honey and a serious amount of pepper.
Torta al testo|a|g|wrap:#e3cda0:#8fa06a|320203||Flat bread baked on a round stone. Cut it open, sausage and greens go in. It's called a cake. It isn't one.
Gobbi alla parmigiana|a|o|block:#b5604a|432403|of|'Hunchbacks' are cardoons, bent over and covered with earth so that they stay white.
Torta di Pasqua al formaggio|a|o|dome:#d9a850|430303|f|Easter morning, half past eight: cheese bread, salame, boiled eggs, red wine. And then you go to Mass, or to bed.
Frittata al tartufo|a|g|round:#cdb052|350402|t|Norcia, six eggs, one black truffle. Don't add anything. No, not even that.
Fagiolina del Trasimeno|a|s|bowl:#c4b088|320203||A bean as big as a grain of rice, in every colour. The Etruscans already grew it, they say. After the 1950s it almost disappeared.
Mazzafegati|a|g|sticks:#6a4034|442112|M|Liver sausages, with raisins, orange peel and pine nuts. Umbria eats sweet and salty without explaining.
Impastoiata|p|s|mound:#e0b95a:#8a5a44|421304|o|Polenta and beans, one pot. Nobody has ever photographed it. Everybody has had seconds.
Porchetta|s|o|slices:#c9927c:#a5643c|550213|M|A whole pig, boned, filled with wild fennel, tied and roasted overnight. You buy it from a van, in a roll.
Palombacci alla ghiotta|s|g|steak:#7a4636:#5a342c|542103|M|Wood pigeons on the spit, over a dish that catches everything: wine, olives, capers. The dish is called 'ghiotta', and that also means greedy.
Trota del Nera al tartufo|s|g|fish:#c4a894|440202|mt|A trout from the cold river below Norcia, and what the woods above it have to offer.
Torcolo di San Costanzo|d|o|ring:#d9ae62|141203||Perugia, 29 January. The girls look at the saint's portrait. If he winks, they'll marry this year. If not, there's cake.
Rocciata|d|o|ring:#a8683c|142203||A coil of thin dough, apples, nuts and spice. It looks like a strudel that lost its way.
Ciaramicola|d|o|ring:#c9506a|131302||Perugia's Easter cake: red with alchermes, white with meringue. The colours of the city.
Fave dei morti|d|o|balls:#d9c4a0:9|140204||'Beans of the dead': small almond biscuits for the second of November. Nobody's sad about them.
Ciriole alla ternana|p|p|!strands:thick|342113|ok|Terni: flour and water, oil, garlic, chili. The steelworks closed at six, and people were hungry at five past.
#Marche
Cremini fritti|d|f|diamond:#e0b862|030413||Squares of fried custard, served on the same plate as the fried olives. This surprises people once.
Stoccafisso all'anconetana|s|s|bowl:#b8684a|533203|mo|Ancona cooks it on a layer of canes, so that it doesn't stick, and has an academy to defend it.
Olive all'ascolana|a|f|balls:#b9843f:9|531313|M|From Ascoli Piceno: big soft olives, peeled in a spiral, stuffed, closed again, and fried. Then eaten in one second.
Moscioli di Portonovo|a|s|bowl:#4f5560|532102|m|Wild mussels, taken from the rocks under Monte Conero by divers. They'd like you to know that they aren't cozze.
Crescia sfogliata|a|g|wrap:#dfc07a:#b5574a|330304||Urbino's flat bread, with lard and pepper and many layers. The dukes ate it, too. Theirs was no better.
Galantina|a|k|slices:#e3c4a8:#d38a6a|421201|M|A chicken that has been emptied, filled, and put back. Whoever does it well gets invited to every wedding.
Lumachelle all'urbinate|p|p|!tube:rig|420302|M|Urbino's little ridged snails, in broth. They were invented at the court of the duke, they say. Everything in Urbino was.
Ciavarro|p|s|bowl:#a87c52|321204||The last handfuls of last year's beans and grain, all in one pot, on the first of May. The new harvest is coming.
Brodetto all'anconetana|s|s|bowl:#a5442f|543122|mo|Thirteen kinds of fish. Twelve apostles and one more, they say. In Ancona they count them.
Coniglio in porchetta|s|o|steak:#c49068:#8fa06a|451103|M|A rabbit that would like to be a pig: wild fennel, garlic, salame. It gets away with it.
Pollo in potacchio|s|s|bowl:#b5684a|442113|oM|Chicken, rosemary, garlic, white wine. 'Potacchio' comes from the French for soup. There's almost nothing left of the soup.
Fritto misto all'ascolana|s|f|balls:#cf9a4c:9|531313|M|Olives, artichokes, lamb chops and squares of custard. On one plate. Together. You get used to it in about a minute.
Frustingo|d|o|round:#4a3028|143204||Dried figs, nuts, chocolate, must. A Christmas cake with the weight of a paving stone.
Calcioni|d|o|crescent:#d9ae62|332303|f|Pastry with pecorino, sugar and lemon. Sweet? Salty? The Marche has never decided.
Cavallucci|d|o|crescent:#8a5a3c|142204||Small horses of dough around nuts, must and orange peel. You have to be told that they are horses.
Bostrengo|d|o|cake:#8a5c3e|142303||Rice, stale bread, dried figs, walnuts, and whatever else was in the cupboard. The Montefeltro wastes nothing.
Frascarelli|p|s|bowl:#efe0bc|320402|f|Flour sprinkled with water and rubbed between the hands. For new mothers, and for anyone who looks as if they need it.
#Lazio
Supplì|a|f|balls:#c08a45:3|432313|ofM|Break it in two and the mozzarella pulls a thread, like an old telephone. Hence 'al telefono'.
Saltimbocca alla romana|s|g|cutlet:#b98a70|540302|eM|'Jump in the mouth': veal, prosciutto and a leaf of sage.
Pangiallo|d|o|loaf:#d3a23c|141204||'Yellow bread', for its golden glaze. Romans like to trace it back to the ancient winter solstice.
Trippa alla romana|s|s|bowl:#b5644a|533213|ofM|With mint and pecorino. Traditionally on Saturday.
Maritozzo|d|o|bun:#b9793f:#fbf8ef|030502||Once a Lenten bun with raisins, given to a future bride by her 'marito'. The mountain of cream came later.
Carciofi alla giudia|a|f|rosette:#a5743c|420215||Rome's Ghetto: an artichoke, fried twice, until it opens like a chrysanthemum. You eat all of it.
Carciofi alla romana|a|s|leaf:#8a9458|342202|e|Upside down in the pan, stalk in the air, wild mint inside. Quieter than the fried ones, and just as proud.
Fiori di zucca|a|f|crescent:#e0a840|531313|mf|Courgette flowers with mozzarella and one anchovy. Yes, cheese and fish. In Rome, rules are for driving.
Filetti di baccalà|a|f|sticks:#dba850|521213|m|Salt cod in batter, in a piece of paper. There's a place near Campo de' Fiori that does nothing else.
Puntarelle|a|k|leaf:#a9bb72|533004|m|Chicory shoots, curled in iced water, with garlic and anchovy. The little cutting frame is Rome's most useful invention.
Pizza bianca e mortazza|a|o|bun:#e0bc78:#dc9a90|430303|M|White pizza, hot, cut open, and mortadella. Eleven in the morning. The whole building site stops.
Tiella di Gaeta|a|o|lattice:#d3a055|533103|mo|A closed pie with octopus. King Ferdinand is said to have loved it. You have to eat it with the oil running down your arm.
Stracciatella alla romana|p|s|bowl:#e8d694|430302|f|Egg and cheese whisked into boiling broth, in little rags. The ice cream only borrowed the name.
Bazzoffia|p|s|bowl:#8f9f5c|342303|ef|Spring in Sezze: artichokes, broad beans, peas and chard on bread, and an egg on top.
Coda alla vaccinara|s|s|bowl:#7a3428|543212|oM|Oxtail and celery, with a little cocoa. The men from the slaughterhouse were paid partly in tails. They made the best of it.
Abbacchio a scottadito|s|g|steak:#a5583c:#8a4a34|541104|M|Lamb chops, straight off the grill. 'Burn your finger'. You will, and you'll reach for the next one.
Porchetta di Ariccia|s|o|slices:#d39c84:#9a5a34|550214|M|Rosemary, not fennel. From the Castelli, in a fraschetta, with wine from the barrel, on a paper tablecloth.
Crostata di ricotta e visciole|d|o|cake:#e3b96a|042401|f|Ricotta and sour cherries under a lid of pastry. They say the lid was to hide the ricotta, which Jews weren't allowed to sell.
Grattachecca|d|k|glass:#c9506a|035000||Ice scraped off a block by hand, and syrup over it. Along the Tiber, after midnight, in July.
Bignè di San Giuseppe|d|f|balls:#c98f48:3|030512||Fried, and filled with custard, for Father's Day. No father has ever stopped at one.
Ciambelline al vino|d|o|ring:#c99a5b|131104||Hard rings with wine in the dough. You dunk them in more wine. Rome is a logical city.
Tonnarelli cacio e pepe|p|p|!strands:round|530434|fk|Pecorino, pepper, and the water of the pasta. Three things. Thousands have failed.
Spaghetti alla carbonara|p|p|!strands:round|540523|fM|Guanciale, yolk, pecorino, pepper. The first recipes appear after the war. The cream never appears.
Gnocchi alla romana|p|o|round:#e3c27a|420502|f|Not potatoes: semolina, cut into discs and baked with butter. On Thursday, like all gnocchi.
Rigatoni con la pajata|p|p|!tube:rig|543403|oM|The intestine of a calf that has only had milk. Tell your guests afterwards. They'll have finished.
#Abruzzo
Arrosticini|s|g|sticks:#8a4f3e|530104|M|Skewers of mutton, cooked over a long narrow grill. Salt, and nothing else. The oil goes on the bread. Counted by the stick.
Cicerchiata|d|f|balls:#dba548:9|130205||Small balls of dough stuck together with honey, for Carnival. Napoli has a cousin of it, and they don't discuss it.
Parrozzo|d|o|loaf:#4f382f|141303||A cake that pretends to be a peasant's loaf. D'Annunzio wrote it a poem, in dialect.
Pallotte cacio e ove|s|s|balls:#b5604a:3|432303|of|Meatballs without meat. Bread, cheese and egg, and nobody missed anything.
Virtù teramane|p|s|bowl:#9a8a58|433203|M|Teramo, the first of May: seven of this, seven of that, and what is left from winter. They give it away to the neighbours.
Scrippelle 'mbusse|p|g|wrap:#eedcab:#d9c078|430302|f|Thin crêpes, rolled around cheese, under hot broth. They say somebody dropped them in by accident.
Timballo teramano|p|o|block:#c4704a|532402|ofM|Like a lasagna, but the layers are crêpes and the meatballs are the size of a chickpea. Somebody rolled every single one.
Zuppa di lenticchie di Santo Stefano|p|s|bowl:#7a5c44|321203||The lentils grow above a thousand metres, near Santo Stefano di Sessanio. They are tiny, and brown, and in no hurry.
Fiadone|a|o|crescent:#d9aa58|430303|f|A ravioli that swells in the oven until the cheese looks out. For Easter.
Brodetto alla vastese|s|s|bowl:#b5482f|533122|mo|Vasto: fresh tomato, sweet pepper, and the fish whole. You don't stir. You take the pot by its ears, and shake.
Agnello cacio e ova|s|s|bowl:#e3cb86|531402|fM|Lamb in egg and pecorino, just thick enough. Easter Monday. Leave the pan a second too long, and it's scrambled.
Pecora alla callara|s|s|bowl:#7d4a34|542113|M|Mutton in a copper cauldron, for hours, with everything that grows by the path. The shepherds had time. The sheep had age.
Cif e ciaf|s|g|bowl:#a5583a|541223|kM|Pork, garlic, dried pepper. It's called after the noise it makes in the pan.
Bocconotti|d|o|round:#c99250|140302||From Castel Frentano: short pastry, chocolate, almonds. They look like a cup of coffee, and that was the idea.
Confetti di Sulmona|d|w|rosette:#e3a0a8|030105||Sugared almonds, wired into flowers. Five for a wedding. An odd number, because it can't be divided.
Ferratelle|d|g|diamond:#dfba70|130104||Wafers from a hot iron. The oldest irons carry the family's initials, and were part of the dowry.
Sise delle monache|d|o|dome:#e6cd98|030501||Guardiagrele: sponge and custard, with three peaks. 'The nuns' breasts'. There are three. There's a theory about that. Several.
Caggionetti|d|f|crescent:#cf9c50|141313||Christmas ravioli, fried, with chickpeas or chestnuts, chocolate and must. Nobody guesses the chickpeas.
Pasta alla mugnaia|p|p|!strands:thick|432203|oM|One single strand, metres long, from Elice. The miller had the flour. You need a friend at the other end of the table.
Fregnacce|p|o|!scrap|532313|fM|Rhombs of pasta, folded and filled. The word also means nonsense. The dish doesn't.
#Molise
Caragnoli|d|f|rosette:#cf963f|130204||Fried spirals dipped in honey at Christmas. Shaped like a propeller, long before there were any.
Pampanella|s|o|steak:#b5543c:#8f3a2c|431043|kM|Pork from San Martino in Pensilis, roasted under a great deal of red pepper. Keep away from white shirts.
Brodetto alla termolese|s|s|bowl:#b0513a|533132|mok|Termoli's fish stew, with green pepper. The fishermen cooked what they couldn't sell, and kept quiet about it.
Caciocavallo impiccato|a|g|toast:#e6c878|520503|f|'Hanged': the cheese swings over the embers, and you catch the drops on bread. It's the best kind of waiting.
Ciabotta|a|s|bowl:#b5704a|333203|o|Peppers, potatoes, aubergines, tomatoes, all together. Every region in the south has one, and spells it better than the others.
Pizza e minestra|p|o|bowl:#a5a05a|331204|e|The 'pizza' is maize bread, crumbled into boiled wild greens. It's older than the other pizza, and never became famous.
Zuppa alla santé|p|s|bowl:#d9b878|530303|fM|Agnone at Christmas: broth, tiny meatballs, fried bread, caciocavallo. 'Santé', because the French were here, or because it does you good.
Pezzata|s|s|bowl:#8a5a42|542103|M|Mutton in a cauldron, from Capracotta, at more than 1,400 metres. For a sheep that broke its leg on the way south.
Torcinelli|s|g|sticks:#7a4434|541123|M|Lamb offal, tied up in its own gut and grilled. The queue is a hundred metres long, and nobody discusses the recipe.
Baccalà arracanato|s|o|cutlet:#cfa060|442213|m|Salt cod under breadcrumbs, with olives and raisins. 'Arracanato' has oregano in it: the word, and the cod. Christmas Eve.
Ostie ripiene|d|w|round:#f6efe0|140304||Two white wafers, walnuts and honey between them. They say a nun put her spoon down on one by accident.
Cauciuni|d|f|crescent:#d3a050|140313||Chickpeas again, with honey and cinnamon. Fried. In Molise a chickpea can become anything.
Picellati|d|o|crescent:#c49a5e|142203||Baked half-moons with sour cherry jam inside. In dialect they are 'pečelàt', and the jam is still hot when you burn yourself.
Pigna|d|o|dome:#e3c078|130303||A tall Easter cake, full of eggs. The whole street's went into the same oven, each with a mark on it.
Tacozze e fagioli|p|p|!scrap:raw|421203|M|Rough little squares with beans. 'Tacozze' are patches. The trousers had them, too.
#Campania
Pizza margherita|a|o|pizza:#b5574a|333302|of|Tomato, mozzarella, basil. The queen may or may not have been involved.
Struffoli|d|f|balls:#d3963f:9|130305||Small fried balls of dough, held together by honey and by every aunt in the house.
Pastiera|d|o|lattice:#d3a05a|140402||Napoli at Easter: ricotta, wheat and orange flower. It must be made days before, and nobody may touch it.
Polpo alla luciana|s|s|bowl:#a24a3a|543123|mo|Named after the fishermen of Santa Lucia, in Napoli. The octopus cooks in its own water, with the lid on.
Capitone|s|f|eel:#6b5a44|520413|m|The big female eel of Christmas Eve in Napoli. Floured, fried, and eaten with lemon. It should be bought alive. It usually tries to leave.
Pizza fritta|a|f|crescent:#d9a348|431413|of|After the war there were hardly any ovens left. You ate today, and paid in eight days. Sophia Loren sold it in a film.
Mozzarella in carrozza|a|f|diamond:#dba64c|420513|f|'In a carriage': two slices of bread, the mozzarella sits inside. Then the carriage is fried.
Caprese|a|k|slices:#fbf8f0:#b5574a|233301|of|Tomato, mozzarella, basil. No vinegar. If the tomato isn't good, have something else.
Impepata di cozze|a|s|bowl:#4a4d58|531032|mk|Mussels and pepper. Nothing else, not even salt: the sea has already seen to that.
Insalata di rinforzo|a|k|bowl:#e3dcb8|435002|m|Cauliflower, olives, anchovies, pickled peppers. 'Reinforcement': for a supper without meat, say some. Because you keep adding to it until New Year, say others.
Casatiello|a|o|ring:#c9954e|540314|fM|Easter bread, lard, cheese, salame, and whole eggs on top under small crosses. For the picnic. For six people. For a week.
'O pere e 'o musso|a|k|slices:#e3cbb0:#c99a8a|434014|M|Pig's trotter and calf's snout, cold, with lemon. The man shakes the salt out of a horn. That alone is worth it.
Minestra maritata|p|s|bowl:#7f8f52|541203|M|A wedding, but between the greens and the meat. Napoli ate this before it ate maccheroni.
Sartù di riso|p|o|dome:#c98a4a|532403|ofM|The Bourbon kings' cooks didn't trust rice. So they filled it with everything they did trust.
Parmigiana di melanzane|s|o|block:#a5483a|443402|of|Aubergine, tomato, cheese, in layers. Three regions claim it. Parma keeps very quiet.
Gattò di patate|s|o|cake:#dcae5e|431502|fM|From 'gâteau': French cooks came with a queen, and stayed in the language. Potatoes, ham, provola.
Braciola al ragù|s|s|bowl:#8f2f28|542213|oM|A roll of beef, with raisins, pine nuts and pecorino. The sauce goes on the pasta. This comes after, when you thought it was over.
Salsiccia e friarielli|s|g|sticks:#7a5a34|541233|kM|The friarielli are bitter, the sausage is fat. They've been together for longer than your parents.
Zuppa di soffritto|s|s|bowl:#8a2a22|532144|okM|Pig's lungs, heart and so on, in a dark red fire. Under the name 'soup' you find a whole winter.
Sfogliatella|d|o|shellp:#d3963f|140305||'Riccia' has a thousand leaves, 'frolla' has none. You're one or the other. Too hot to eat is the right temperature.
Babà|d|o|dome:#c4823c|042301||A Polish king had lost his throne and his teeth, they say, so he poured something over the cake. It went to Paris, then to Napoli, and stayed.
Torta caprese|d|o|cake:#5a3c2e|140402||Chocolate and almonds. The baker forgot the flour, they say. There's always a baker who forgets something.
Delizia al limone|d|w|dome:#f3e3a0|044501||A lemon that has become a cloud. Sorrento, 1978. We know exactly who, for once: Carmine Marzuillo.
Roccocò|d|o|ring:#a5703c|140105||Christmas rings of almond and spice, hard as Vesuvio. Dip them, or see a dentist.
Zeppole di San Giuseppe|d|f|rosette:#d9a552|031512||A ring of fried dough, custard, one sour cherry. 19 March. There's always a queue, and somebody always says it's shorter next door.
Coviglia al caffè|d|w|glass:#b58c62|150500||A small cup of frozen coffee cream. The word comes from Spain, and was first the name of the cup. Now the cup is plastic. It doesn't mind.
Frittata di maccheroni|a|f|round:#c98c42|431314|f|Yesterday's pasta, fried like a cake. It goes to the beach, wrapped in foil. The lifeguard has some, too.
Vermicelli alle vongole|p|p|!strands:round|532123|m|With tomato or without: in Napoli you can lose friends over this. Never with cheese. That one is settled.
Pasta patate e provola|p|s|bowl:#e3c47a|430502|f|Pasta AND potatoes. It must be 'azzeccata', stuck together. Every pasta end in the drawer goes in.
Ziti alla genovese|p|p|!tube:zit|531402|M|Kilos of onions and a piece of beef, until neither remembers what it was. Genova has never heard of it.
Fusilli di Felitto|p|p|!helix:long|532203|oM|Rolled by hand around a square iron. The village has a festival for them, and thumbs like nobody else.
#Puglia
Focaccia barese|a|o|pizza:#c9a35f|433203|o|Tomatoes and olives pressed into the dough. Best eaten standing, facing the sea.
Cartellate|d|f|rosette:#b87a3c|132104||Ribbons of dough rolled into roses, fried, and soaked in honey or cooked wine.
Bombette|s|g|balls:#9c5a42:3|530304|fM|Little bombs of pork around cheese. In the Valle d'Itria the butcher cooks them for you, in the shop, at night.
Pasticciotto|d|o|round:#d9a052|030503||Shortcrust and custard, eaten hot, for breakfast, in Lecce, standing up. All five conditions matter.
Tiella barese|p|o|lattice:#c98f4f|532303|mo|Rice, potatoes and mussels, layered raw in the pan. Every family has the only correct order.
Panzerotti|a|f|crescent:#d39c48|432413|of|A half-moon, tomato and mozzarella, boiling hot. Every Barese has a scar from one, and a story to go with it.
Frisella|a|k|round:#b9824a|333005|o|A bread baked twice, hard as stone. Hold it in water for as long as an Ave Maria. No longer.
Puccia|a|o|bun:#dcb47a:#4f4a40|432203||Soft bread with olives, stones included. Your dentist knows the season.
Rustico leccese|a|o|round:#d3984c|432413|of|Puff pastry, béchamel, tomato, pepper. Lecce has it at eleven, when breakfast is far away and lunch isn't close.
Sgagliozze|a|f|diamond:#e6b440|420214||Fried polenta, in the old streets of Bari, from a pan bigger than the woman behind it. For San Nicola, and for tourists.
Crudo di mare|a|k|slices:#d9b8b0:#c98a8a|532003|m|Bari eats its octopus, mussels and cuttlefish raw, at the harbour, at nine in the morning, with a beer.
Lampascioni|a|f|balls:#a5647a:9|332114||Bulbs of a wild hyacinth, dug out of the red earth. Bitter, and you'll ask for more. And then you'll know why people smile.
Cozze arraganate|a|o|rosette:#5a5a60|542113|m|Mussels under breadcrumbs, garlic and parsley. In Taranto they know every mussel's address.
Calzone di cipolla|a|o|lattice:#c98f4c|443203|m|A pie of soft onions, olives and anchovies, for Lent. If this is penance, sign me up.
Pitta di patate|a|o|block:#d3a352|433303|of|Mashed potato above and below, onions, tomato and olives between. Better tomorrow. It never sees tomorrow.
Fave e cicoria|p|s|mound:#e3d29c:#5f7a44|341302|e|Broad bean purée and wild chicory. One is sweet, the other is bitter. Homer's soldiers would recognise it.
Zuppa gallipolina|s|s|bowl:#c45a3a|534112|mo|Gallipoli's fish soup, with vinegar in it. The fishermen ate it at sea, and the vinegar kept it honest.
Gnummareddi|s|g|sticks:#7d4636|541123|M|Small knots of lamb offal on a skewer. The butcher grills them for you, and asks how your mother is.
Pezzetti di cavallo|s|s|bowl:#8a2f26|542243|okM|Horse, stewed for hours in a hot sauce, in the taverns of the Salento. With a lot of bread, and red wine without a label.
Purceddhruzzi|d|f|balls:#cf9a42:9|131205||Fried dough, honey, orange and pine nuts. 'Little pigs'. Nobody knows. Christmas.
Spumone salentino|d|w|block:#d9a88c|140501||Layers of ice cream around a heart of almonds and sponge. At weddings it comes after six courses, and there's always room.
Cotognata leccese|d|s|block:#b5683a|143203||Quinces, sugar, and time, cut into blocks. In every grandmother's cupboard, behind the good glasses.
Troccoli|p|p|!strands:thick|432204||Foggia rolls the dough with a grooved pin, the troccolo. The spaghetti come out square.
Minchiareddi|p|p|!tube:zit|432204|o|From the Salento, in barley or wheat, always served with orecchiette. A couple. They call the plate 'maritati': married.
Capunti|p|p|!shell|432204|o|An empty pea pod made of dough, from the Murgia. You press with three fingers, and that's all the machinery there is.
Spaghetti all'assassina|p|g|!strands:round|533245|ok|Spaghetti burnt in the pan, on purpose, with chili. In Bari. There's an academy, and they're serious.
#Basilicata
Cutturidd|s|s|bowl:#9b5b42|542223|okM|The shepherds' stew. It took a day, because the sheep had already taken years.
Rafanata|a|g|round:#d3a650|431423|f|A Carnival omelette with fresh horseradish, 'the truffle of the poor'. It clears the head, and the room.
Cialledda|a|k|bowl:#c98a5c|333002|o|Stale bread, tomato, onion, oregano, water. 'The reapers' breakfast'. They had already been working since four.
Ciaudedda|a|s|bowl:#9a9a58|341203||Artichokes, broad beans, potatoes, onion. The four things that were ready at the same time in May.
Ciammotta|a|f|bowl:#b56a44|333313|o|The same vegetables as everywhere, but each one fried by itself first. That's the difference. That's the whole difference.
Strazzata|a|o|ring:#c49a62|330134|k|A pepper bread from Avigliano. You don't cut it, you tear it: that's what the name says.
Pastizz di Rotondella|a|o|crescent:#cf9c54|541313|M|Pork, egg and cheese in a half-moon of dough. In Rotondella it's written 'u pastizz' rtunnar'. Good luck.
Lucanica|a|g|ring:#8a4434|550134|kM|Sausage with wild fennel. Cicero and Varro knew it already, and wrote that the soldiers had it from the Lucani.
Crapiata|p|s|bowl:#a5805a|321205||Matera, the first of August: each family brought a handful, and the whole courtyard ate from one pot.
Baccalà con i peperoni cruschi|s|s|slices:#f0e6d2:#b5362c|542215|m|Avigliano. The cod is soft, the peppers crack like leaves. It was wedding food, far from any sea.
Pecora alla pignata|s|s|bowl:#7a4a36|542222|oM|Mutton in a clay pot, closed with bread dough, in the embers since morning. You open it at the table. Everybody leans in.
Cazmarr|s|o|loaf:#7a4a38|541313|fM|Lamb offal, ham and cheese, rolled up and baked. If you don't ask, nobody will tell you.
Calzoncelli|d|f|crescent:#c98f4a|141213||Fried pockets with chestnuts and chocolate, or chickpeas. Christmas in Melfi smells of these.
Strazzate materane|d|o|balls:#7a5a44:3|140305||Almonds, chocolate, a little coffee. 'Torn off', not shaped. They look like the rock of the Sassi.
Grano dolce|d|s|bowl:#7a4a52|143204||Wheat, pomegranate, walnuts, dark must. For the second of November, when you set a place for those who aren't here.
Tumact me tulez|p|p|!nest|532214|mo|Barile speaks Arbëresh, five hundred years after its people came from Albania. Tagliatelle, anchovy, breadcrumbs, walnuts.
Manate|p|p|!strands:thick|532123|oM|A ring of dough, held between two fists and pulled like a skein of wool until it is all strings. They do it while talking.
Rascatielli|p|p|!shell|432234|ok|'Scraped' with the fingers over a wooden board. With tomato, chili and fresh horseradish.
#Calabria
Stocco alla mammolese|s|s|bowl:#b25a42|532233|mok|Mammola, up in the mountains, is devoted to a fish from Norway. The spring water there is said to be the secret.
Pitta 'mpigliata|d|o|rosette:#96643f|141204||From San Giovanni in Fiore: pastry roses filled with walnuts, raisins and honey.
Morzello|s|s|bun:#c08f55:#9c3f30|542244|okM|Catanzaro's fiery tripe stew, in a ring-shaped bread called pitta. The sauce must run down to the elbow.
Licurdia|p|s|bowl:#b3879a|332312|f|An onion soup from the coast around Tropea, poured over toasted bread.
Sardella|a|k|toast:#b5402a|541143|mk|Tiny fish and red pepper, left to ripen in jars. 'The caviar of the poor'. Crucoli calls itself its town.
Pipi e patati|a|f|bowl:#c9683a|332314||Peppers and potatoes, fried together. It's only two things. Every Calabrian abroad has cried about them once.
Vrasciole di melanzane|a|f|balls:#6a4438:3|432313|f|Meatballs, without meat. Aubergine, bread, pecorino. On the mountain they ran out of meat, never out of aubergines.
Frittata di cipolle di Tropea|a|g|round:#c9909c|332302||Red onions, cooked until they forget that they are onions. It goes into a bread, and the bread goes to the beach.
Zippuli|a|f|ring:#cf9a4a|530313|m|Fried potato dough with an anchovy hidden inside. Christmas Eve begins in the kitchen, at four, standing up.
Cullurielli|a|f|ring:#d3a352|320313||Potato rings from Cosenza, eaten hot, from the Immacolata until Epiphany. On that first evening the whole staircase is frying.
Millecosedde|p|s|bowl:#9a7a50|432204||'A thousand little things': every bean in the house, cabbage, mushrooms, short pasta. Nobody has counted.
Alici arriganate|s|s|fish:#8f8a78|532123|mk|Anchovies, oregano, vinegar, chili. Ten minutes, one pan, and the whole staircase knows.
Melanzane ripiene|s|o|crescent:#5a3a48|442313|ofM|Aubergine, emptied, filled with itself. It goes back into its own skin, better than before.
Frittole|s|s|bowl:#c48a68|540402|M|Pig skin, ribs and everything else, in the big cauldron, for hours, in its own fat. Reggio eats them for the feast of the Madonna. Come hungry.
Capra alla vutana|s|s|bowl:#7a3a2c|542133|okM|Goat, the way they do it in Bova, where the old people still speak Greek. It isn't on the way to anywhere. Go anyway.
Tartufo di Pizzo|d|w|balls:#4a3228:3|140501||A ball of hazelnut ice cream with a liquid chocolate heart, shaped by hand. They say there weren't enough moulds for a wedding.
Crocette di fichi|d|o|star:#7d5238|141103||Four dried figs, crossed, with walnuts inside, baked. Cosenza sends them out into the world every December.
Mostaccioli di Soriano|d|o|star:#a5683a|130105||Honey biscuits in the shape of hearts, fish, saints and horses. You don't always eat them. Sometimes you make a vow with one.
Cuzzupa|d|o|ring:#d3a35a|130303||Easter bread with whole eggs in it. It goes to the fiancé, and the eggs are a message. Nine: the wedding is a long way off. Seven: it's this year. Buy a suit.
Torrone di Bagnara|d|w|block:#8a5a3c|140205||Toasted almonds, honey, cloves and cinnamon, cooked until it's the colour of a monk. Glazed with sugar or cocoa.
Nacatole|d|f|rosette:#d9ac5c|141114||Fried pastry with aniseed, from the Locride. They used to be made for weddings, by all the women on the street.
Struncatura|p|p|!strands:flat|541135|mk|The sweepings of the mill, officially for animals, sold under the counter. Anchovy, chili, breadcrumbs. Now it costs more than the others.
Scilatelle|p|p|!strands:thick|532233|okM|Rolled around a knitting needle. With pork, with 'nduja, with somebody's aunt watching.
Shtridhelat|p|p|!strands:hair|432203||Arbëresh villages: a loop of dough, stretched and doubled, again and again. With chickpeas. Like wool on somebody's hands.
#Sardegna
Seadas|d|f|round:#dcae62|142413|f|Fried pastry with sour young pecorino inside and hot honey on top. Nobody can say if it is a sweet or a cheese.
Pardulas|d|o|rosette:#e3b04a|141303|f|Small suns of ricotta and saffron, made for Easter. The rays are pinched by hand.
Pane frattau|p|k|pizza:#b5574a|432303|of|Paper-thin shepherd's bread, softened in broth, with tomato, pecorino and an egg. Made, they say, for a king who dropped in.
Pane guttiau|a|o|pizza:#e0c07a|421015||The shepherds' bread again, with oil and salt, back in the oven for one minute. You'll hear yourself eating it.
Fainè|a|o|round:#d9ab4a|320234||Sassari got it from the Genoese, and forgot to give it back. With onions, and a lot of pepper.
Burrida casteddaia|a|s|bowl:#c9b48c|533303|m|Cagliari: catshark in vinegar and walnuts, cold. Two days old. That isn't an accident.
Carciofi e bottarga|a|k|leaf:#c4963f|532004|m|Raw artichokes, cut thin, and the sea grated over them. It takes four minutes, and you'll tell people about it for years.
Merca|a|k|fish:#a5a898|531102|m|Mullet from Cabras, boiled in very salty water and wrapped in a marsh plant called zibba. It keeps for a week. It doesn't last one.
Casu marzu|a|k|round:#d9b860|530532|f|A pecorino with living larvae in it. It's against the law to sell. Nobody sells it. Everybody knows a cousin.
Zuppa gallurese|p|o|block:#d3b070|530502|f|There's no spoon in this soup: bread, cheese and mutton broth, baked. 'Suppa cuata', the hidden one.
Porceddu|s|g|steak:#b5703c:#8a4a30|550215|M|Suckling pig, hours next to the fire, never above it. Then it rests on myrtle. Then nobody rests.
Panada|s|o|round:#c98f4e|540304|M|A closed pie with lamb and artichokes, or with eel. Assemini, Oschiri and Cuglieri each make the original.
Cordula|s|g|loaf:#7a4a34|541114|M|Lamb gut in a plait, on the spit, or with peas. A shepherd doesn't need a butcher, he needs an evening.
Aragosta alla catalana|s|k|bowl:#d3684a|433103|mo|Lobster, tomato, onion. Alghero has been speaking Catalan since the fourteenth century, also with its mouth full.
Lumache alla sassarese|s|s|bowl:#7a6248|442123|ok|Snails, by size, each with a name of its own. In Sassari they eat them with a toothpick, and win.
Favata|s|s|bowl:#7a6a4a|541303|M|Dried broad beans, wild fennel, bacon, sausage. Carnival, for forty people. For less it isn't worth lighting the fire.
Torrone di Tonara|d|w|block:#efe0bc|140205||Only honey, no sugar. They cut it at the fair with a kind of axe, and it's older than the road.
Pabassinas|d|o|diamond:#a5805c|141304||Raisins, walnuts, almonds, icing. For All Saints. The dead get one, too.
Aranzada|d|s|diamond:#d38a34|152104||Nuoro: orange peel, honey, almonds, on a lemon leaf. It takes three days. It takes one second.
Zippulas|d|f|rosette:#d9a34a|131412||Long fried Carnival spirals, saffron and orange. In Sardinia the fire is lit for Sant'Antonio, and then nobody stops frying.
Andarinos|p|p|!helix:thin|532203|oM|From Usini: rolled over a ridged glass plate, one by one. There's a word for the patience. It's the same one.
Macarrones de busa|p|p|!tube:zit|532203|oM|A knitting needle, a piece of dough, a quick hand. The needle is the 'busa'. It's the only machine in the house.
Macarrones furriaos|p|p|!gnocco|420503|f|Small gnocchi turned in melted fresh pecorino and semolina, until they pull threads as long as your arm.
#Sicilia
Arancine|a|f|balls:#cb8a35:3|432314|M|In Palermo they are feminine and round. In Catania they are masculine and pointed. This book was written in Palermo.
Cannoli|d|f|cannoli:#b9783f|130504||Filled at the last minute. If they were filled this morning, you are in the wrong shop.
Buccellato|d|o|ring:#c0894a|142204||A Christmas ring filled with figs and nuts. The filling changes from town to town, and from sister to sister.
Pesce spada alla ghiotta|s|s|steak:#e8d6c6:#b5574a|543112|mo|Messina's swordfish. In the Strait they still hunt it from boats with a mast higher than a house.
Involtini di pesce spada|s|g|sticks:#c79a66|442113|m|Thin swordfish rolled around breadcrumbs, raisins and pine nuts, grilled between bay leaves.
Pani ca' meusa|a|g|bun:#c0915a:#6b4a40|541313|fM|Palermo's spleen sandwich. 'Schietta', single, is plain. 'Maritata', married, comes with cheese.
Caponata|a|s|bowl:#7b4a4e|344202|o|Sweet, sour, and never served hot. There are dozens of versions and one per mother.
Cassata|d|w|cassata:#a8bf98|140501||Ricotta, green almond paste and candied fruit. The nuns made it for Easter, and in 1575, they say, a synod of bishops had to deal with it. It didn't help.
Panelle|a|f|diamond:#d9a948|331213||Chickpea fritters in a soft roll. Then they ask: lemon? Yes. Lemon.
Crocchè|a|f|sticks:#cb8f3c|330313||Potato, mint, parsley. In Palermo they have a ruder name as well. The lady before you uses it.
Sfincione|a|o|pizza:#b5563a|543203|omf|A thick, soft bread with onion, tomato, anchovy, caciocavallo. A three-wheeled van shouts for it all afternoon.
Scaccia ragusana|a|o|block:#b5603f|432303|of|Thin dough, folded over tomato and caciocavallo, and folded, and folded. Ragusa's answer to every question.
Insalata di arance|a|k|slices:#e08a34:#d9622c|335001|m|Oranges, oil, onion, salt, black olives. Give it one forkful. Then you'll never say 'a salad' again.
Cuscus alla trapanese|p|s|mound:#e3bd62:#c46a4a|542203|m|Semolina, rolled by hand in a big clay bowl, and a broth of fish. Trapani is closer to Tunis than to Rome.
Maccu di fave|p|s|bowl:#a5a058|241302|e|Dried broad beans, wild fennel, until it's a cream. 19 March: the pantry is emptied, because spring has come.
Sarde a beccafico|s|o|balls:#8f8c78:9|443213|m|Sardines, rolled up with their tails in the air, like the little birds only the barons could afford.
Falsomagro|s|s|slices:#8a4434:#e3c060|532303|oM|'False lean': outside it's a modest roast. Inside: eggs, cheese, salame. Sicily likes to be underestimated.
Tonno a cipollata|s|s|steak:#a5605a:#d9b8a0|444202|m|Tuna under a blanket of sweet and sour onions. The tonnare are silent now. The onions remember.
Stigghiola|s|g|sticks:#8a5a40|541114|M|Lamb gut around a spring onion, on a grill at the roadside. Follow the smoke. All Palermo does.
Cuccìa|d|s|bowl:#efe6cf|130403|f|Boiled wheat with ricotta. 13 December, for Santa Lucia: a ship full of grain came in a famine, and nobody waited to grind it.
Granita con brioche|d|k|glass:#f3ead0|153001||Almond, coffee, lemon, mulberry. Once it was made with snow from Etna. It's breakfast. Yes, really.
Pignolata|d|f|balls:#f2e6c4:9|032204||Messina: fried dough, half under lemon icing, half under chocolate. You start with one half. Then you want to be fair.
Cassatelle di Agira|d|o|crescent:#d9b46c|140303||Cocoa, almonds and chickpea flour inside. Agira guards them. Diodorus Siculus was from there, and never mentions them.
Cioccolato di Modica|d|s|block:#3f2a24|140105||Worked cold, so that the sugar stays in grains. They say the Spanish brought the method from the Aztecs. Modica brought the patience.
Gelo di melone|d|s|scoop:#c9484a|041200||Watermelon, set with starch, with jasmine and chocolate pips. August in Palermo, on a spoon.
Iris|d|f|balls:#c48840:3|030512|f|A fried bun full of ricotta. Named after an opera by Mascagni, which came to Palermo in 1901. The bun had the longer run.
Pasta con le sarde|p|p|!strands:hollow|443213|m|Sardines, wild fennel, raisins, pine nuts. An Arab general's cook, they say, with what grew by the beach.
Lolli con le fave|p|p|!shell|431203||Modica: small hollow dumplings and dried broad beans. It's a very old plate, and doesn't care what you think.
Spaghetti ai ricci|p|p|!strands:round|541302|m|Sea urchins, raw, over hot pasta. You taste a wave. Then you look at the bill, and taste another.
Pasta 'ncasciata|p|o|dome:#b5563a|533403|ofM|Messina's baked pasta, with aubergine, meat and caciocavallo. A certain Commissario on television can't resist it.
#Isole minori
Cascà|p|s|mound:#e0ba5c:#7f9a56|341203||Carloforte's couscous, with vegetables and no fish. The Ligurians brought it back from Tunisia, where they had lived for two hundred years.
Cassulli alla carlofortina|p|p|!shell|443203|moe|Small gnocchi with tuna, tomato AND pesto. Three countries at one table, and nobody argues.
Bobba|p|s|bowl:#a5935c|331203||A soup of dried broad beans, for the tuna fishermen of San Pietro. It had to hold until the evening.
Capunadda|a|k|bowl:#b98a5c|533004|mo|Ship's biscuit, dried tuna, tomato. A sailor's salad. Nothing in it can go bad, not even the mood.
Tonno alla carlofortina|s|s|steak:#a5564c:#8a3f34|543202|mo|Bluefin, fried, then finished in tomato, bay and vinegar. In May the whole island smells of bay.
Canestrelli di Carloforte|d|o|ring:#e6cf9c|130203||Sweet rings with a glaze, for weddings and for getting off the ferry.
Coniglio all'ischitana|s|s|bowl:#b0603c|442123|oM|Ischia is an island that eats rabbit. Once they lived in deep pits, and the best ones still do.
Insalata di limoni|a|k|slices:#efe08c:#f7f0c8|135012|e|Procida's lemons have a white part as thick as a finger. You eat that. With mint, garlic and chili.
Lingue di Procida|d|o|crescent:#d3a858|032404||Puff pastry tongues with lemon cream. The seven o'clock boat waits for people who are still in the queue. Officially it doesn't.
Insalata pantesca|a|k|bowl:#cbb46a|434002|mo|Potatoes, tomatoes, red onion, and the capers of Pantelleria, in salt. The wind did the rest.
Ciakiciuka|a|s|bowl:#b5503a|333223|ok|Pantelleria is closer to Tunisia than to Sicily, and it's called shakshuka there. Aubergine, peppers, tomato.
Baci panteschi|d|f|rosette:#dba850|030414|f|Two fried flowers, ricotta between them. The iron has the shape of a snowflake. It has never snowed.
Pane cunzato|a|k|pizza:#c46a44|443103|omf|Salina: a round of toasted bread with tomato, capers, tuna, baked ricotta. As big as the plate. Bigger.
Nacatuli eoliani|d|o|crescent:#e6cf9a|141203||Lipari at Christmas: thin dough, cut like lace, around almonds, citrus peel and cinnamon.
Zuppa di lenticchie di Ustica|p|s|bowl:#5f4a3c|331203||The smallest lentils in Italy, from black lava. Donkeys did the threshing. They still help, when they feel like it.
Polpette di tonno|s|f|balls:#8a5548:3|542213|m|Favignana, once one of the largest tuna works in the Mediterranean. Mint, raisins, pine nuts. The factory is a museum. The meatballs aren't.
Gurguglione|a|s|bowl:#a5744a|333203|o|Elba's summer: peppers, aubergines, courgettes. The miners ate it in Rio, and then went back down.
Schiaccia briaca|d|o|round:#a5524c|142204||'Drunken' cake from Elba, red with aleatico, full of nuts. Hardly any yeast and no eggs: it was made for people going to sea.
Bussolà|d|o|ring:#e3c060|130303||Burano's yellow rings. The fishermen's wives baked them, because they kept. They put them in the linen drawer, too, for the smell.
#Ieri
Panis quadratus|a|o|dome:#a5744a|320104||Pompei, 79 AD: a loaf cut into eight, still in the oven. Eighty-one of them were found in one bakery. It is a little overdone.
Libum|a|o|round:#d9b872|330402|f|A cheese cake for the gods. Cato gives the recipe, right between the vineyard and the price of an ox. The gods had to share.
Moretum|a|k|round:#b9c08a|454312|ef|Garlic, herbs, cheese, crushed together. An old poem describes it: out of many colours, one. 'E pluribus unus.'
Epityrum|a|k|toast:#5a5a3c|443003|e|Chopped olives with vinegar, cumin, rue and mint. Cato again. He wrote about cabbage for pages, so we're glad it was olives.
Aerovivanda|a|k|leaf:#c9a03f|242013||1932, the Futurists: an olive, fennel and a chinotto with the right hand, while the left strokes velvet, silk and sandpaper. A waiter sprays carnation on your neck. One guest was left-handed, and got it all wrong. It's in the book.
Puls|p|s|mound:#d9c49a:#8a6a4c|310403||Porridge of spelt. Before bread, this was Rome. The Greeks laughed at them for it. Then they stopped laughing.
Lasagne medievali|p|p|!scrap:raw|440303|f|A book from the court of Napoli, about 1300: sheets of dough, cheese, spices. 'Eat them with a pointed stick.' Forks came later. So did tomatoes.
Zanzarelli|p|s|bowl:#a9b56a|430302|f|Egg, cheese and bread in boiling broth. Maestro Martino wrote it down in the fifteenth century, clearly, for other cooks. Hardly anybody had done that before.
Isicia omentata|s|g|balls:#8a5440:3|543123|M|Minced meat, pepper, pine nuts and garum, in a net of fat, grilled. People call it the Roman burger. Apicius would've asked for more pepper.
Pullus Numidicus|s|s|steak:#a5683c:#7a4a30|543143|kM|Chicken 'from Numidia', with dates, vinegar, honey, and a spice nobody has seen since Nero. You use the cousin of it.
Ambrogino di polli|s|s|bowl:#c4925c|442303|M|Fourteenth century: chicken, almond milk, dates, prunes, cloves. Sweet and salty weren't on speaking terms yet, so they were still together.
Pollo alla Marengo|s|s|bowl:#b5644a|443202|omM|14 June 1800: Napoleon had won, and was hungry, and there was a hen, and some crayfish. So they say. The tomatoes are suspicious.
Carneplastico|s|o|cannoli:#b5563c|542314|M|Marinetti's cookbook: a cylinder of minced veal with eleven vegetables, upright, on a ring of sausage and three golden spheres of chicken. It stood for the landscape.
Globi|d|f|balls:#c9924a:9|130413|f|Cheese and spelt, fried in lard, honey and poppy seeds. Second century BC. You could sell them at any fair today.
Savillum|d|o|round:#d3a55a|130502|f|Cheesecake, says every tourist. Cato: honey, cheese, flour, one egg, under a clay lid, and poppy seeds. Scrape the dish with a spoon.
Patina di pere|d|o|cake:#d9b470|242401||Pears, honey, eggs, cumin, and a splash of fish sauce. You won't taste the fish. You'll taste that something is there.
Ova sfongia|d|g|wrap:#efd890:#c0963f|130412||Eggs, milk, oil, honey, and pepper on top. A Roman pancake. It's Apicius' easiest recipe, and he couldn't boil an egg himself.
Biancomangiare|d|s|scoop:#f7f0e2|230400|M|White, for the rich: almonds, rice, sugar, and breast of capon. In every court in Europe. The chicken left at some point. Nobody saw it go.
Pizza di Scappi|d|o|pizza:#c98f52|142204||1570, the Pope's cook writes down a pizza 'alla napoletana': almonds, dates, figs, raisins, rose water. No tomato. No comment.
#Conventi
Genovesi ericine|d|o|dome:#dcb068|030502||Warm custard inside, icing sugar outside. In Erice an orphan learned them from the nuns, through a crack, by watching. Then she opened her own shop.
Frutta martorana|d|w|balls:#c9683a:3|140202||Almond paste in the shape of fruit. The nuns of the Martorana hung it on bare trees, they say, to impress a visitor.
Minne di Sant'Agata|d|o|cassata:#fbf8f0|030501|f|Catania, February: white domes with a cherry, for the martyr. You're expected to be devout, and to eat two.
Mustazzoli ericini|d|o|sticks:#a5764a|140105||Almonds, cinnamon, cloves, baked until they ring. The cloister was cold, the biscuits had to last.
Trionfo di gola|d|w|cake:#8fae72|150501||'Triumph of gluttony', a pyramid of pistachio, sponge and jelly. In The Leopard the prince looks at it, and then at his conscience.
Sfogliatella Santa Rosa|d|o|shellp:#c98a3c|140404||A convent above Amalfi, around 1600: some semolina was left over. The nuns added custard and a black cherry. Napoli took off the custard, and got famous.
Agnello pasquale di Favara|d|w|scoop:#e6dcb0|150402||A lamb of almond paste, filled with pistachio, lying on green sugar grass. Nobody wants to cut the head. Somebody always does.
Cuscus dolce di Santo Spirito|d|s|mound:#dcd094:#8fae62|150303||In Agrigento a few Cistercian nuns make couscous with pistachio and cocoa. You ring the bell. You wait. You don't ask for the recipe.
Fedde del Cancelliere|d|w|shellp:#e3c48c|140401||'The Chancellor's...' slices, let's say. Almond paste, apricot jam and blancmange, from a convent in Palermo named after him. The nuns knew exactly.
Nucatoli|d|o|crescent:#cfa46a|141204||Dried figs, almonds and honey in the shape of an S. The word is from the Arabic for dried fruit, and the shape is from the convent.
'Mpanatigghi|d|o|crescent:#b98a58|230303|M|Modica: a biscuit with chocolate, almonds, and beef. They say the nuns felt sorry for the preachers in Lent, and hid it.
Susumelle|d|o|diamond:#5a3a2c|130204||Honey and spice, under chocolate. On the coast of Calabria, and in Napoli, at Christmas, next to the crib.
Divino amore|d|o|diamond:#e0a0a4|141302||Pink almond cakes, named, they say, after the convent in Napoli where they were made. 'Divine love', it says on the box.
Dita degli apostoli|d|g|wrap:#f6ecd0:#fbf8f0|131401|f|'The fingers of the apostles': white crêpes filled with ricotta. In Puglia, at Carnival or at Easter. There are usually more than twelve.
Rame di Napoli|d|o|round:#4a3026|140302||From Catania, not Napoli: soft cocoa biscuits for the dead of November. One story says they're named after a copper coin.
Sospiri di Bisceglie|d|w|dome:#f3cfd0|030401||'Sighs': sponge, custard, pink glaze. The nuns were baking for a wedding, they say, and the groom never came.
Biscotti di San Martino|d|o|balls:#b9854c:3|130105||Aniseed, and so hard that they need Moscato. Palermo, 11 November, when the new wine is opened.
#Oltremare
Fainá|a|o|round:#d9ae55|320303||Farinata, on another ocean. In Buenos Aires they put it ON the pizza. A slice on a slice. In Genova you have to sit down when you hear it.
Fugazzeta|a|o|pizza:#e6d3a0|432503|f|Pizza stuffed with cheese, under a kilo of onions. The Bancheros came from Genova to La Boca, and the focaccia grew.
Pascualina|a|o|cake:#8fa36c|331303|ef|The Easter pie of Liguria, but every day of the year, in every bakery between Montevideo and Mendoza.
Muffuletta|a|k|bun:#c9964e:#7f7a3c|544204|fM|New Orleans, 1906: the Sicilians at the market ate salame, cheese, olives and bread off their knees. Salvatore Lupo said: why not all in one?
Barbagiuan|a|f|crescent:#cf9a44|331314|ef|'Uncle John', fried, with chard and cheese. Monaco eats him on the national day. He was from down the road.
Sorrentinos|p|p|!ravioli|431403|ofM|Round, fat, ham and mozzarella. Invented in Mar del Plata. In Sorrento they've never seen one.
Ñoquis del 29|p|p|!gnocco|432402|o|On the 29th of the month the money's gone, and there are potatoes. You put a banknote under the plate, for luck.
Spaghetti with meatballs|p|p|!strands:round|532302|oM|In Italy the meatballs were tiny, and came on Sunday. In New York meat was cheap. Everything got bigger, the memory too.
Fettuccine Alfredo|p|p|!nest|420502|f|Rome, for a wife who had just had a baby. Two film stars took it home from their honeymoon, and left him a golden fork and spoon.
Penne alla vodka|p|p|!tube:penne|433422|ok|New York, Bologna, Rome: four people have sworn that they invented it. The nineteen-eighties are the only witness.
Wedding soup|p|s|bowl:#a9a868|431302|M|Nobody gets married in it. 'Maritata': the greens and the meat go well together. Pennsylvania understood something else, and was happy.
Milanesa a la napolitana|s|f|cutlet:#c4703c|532403|ofM|From neither Milano nor Napoli. The restaurant in Buenos Aires was called Nápoli. One evening a cutlet got burnt, and they covered it up.
Chicken parmigiana|s|f|cutlet:#b5543c|532403|ofM|There were no good aubergines, but there was chicken, every day, as if every day were a feast. It was, compared.
Cioppino|s|s|bowl:#a83f2c|543212|mo|San Francisco's fishermen came from Genova, and so did 'ciuppin'. It isn't what you'd get if you 'chip in'. But it's a nice story.
Galeto al primo canto|s|g|steak:#c48a4a:#a5643c|551103|M|Southern Brazil: families from the Veneto used to catch small birds, they say. Then it was forbidden, and they took chickens, before their first crow.
Rainbow cookies|d|o|block:#c94a48|140301||Three layers of almond, in green, white and red. Italian Americans baked their flag, so as not to forget it.
Spumoni|d|w|block:#a9c08a|141501||Three flavours in one block: cherry, pistachio, chocolate. It left Napoli as spumone, and came through customs in the plural.
Pan dulce|d|o|dome:#b9824a|143303||Christmas in Buenos Aires: thirty-four degrees, fireworks, and a panettone. Nobody would dream of leaving it out.
#Lazio
Bruschetta|a|g|toast:#d8c98a|322104|e|Yesterday's bread over the coals, garlic rubbed in while it's hot, oil, salt. 'Bruscare' is Roman for scorching. Tomato is allowed. 'Brushetta' isn't.
#Toscana
Fettunta|a|g|toast:#b9b45a|432104|e|'Oily slice'. Bread, fire, garlic, and the new oil in November. In Toscana don't call it bruschetta.
#Basilicata
Fedda rossa|a|g|toast:#c2543f|343105|oe|'Red slice': the bread of Matera, toasted, with tomato, garlic, oil and oregano.
#Piemonte
Sòma d'aj|a|g|toast:#eadfc4|421104|e|'A load of garlic'. The name says what it is, and everybody around you will know for two days.`;
{ const TY={o:'pomodoro',e:'pesto',m:'mare',f:'formaggio',k:'piccante',t:'tartufo'}, CK={p:[3,3],f:[1,3],g:[2,3],s:[5,3],o:[4,3],k:[1,3],w:[2,3]}, AXN=['sav','aro','aci','cre','hot','bit'];
  // the pasta that was here before
  for(const s of SP){ s.course='p'; s.how=/al forno|gratinati|ripieni|Timballo|Vincisgrassi|Lasagn/.test(s.n)?'o':'p'; s.pasta=1; s.meat=/ragù|amatriciana|pallottine|campidanese|bolognese|'nduja|Cappelletti|Tortell|Agnolotti|Casoncelli|Vincisgrassi|molisana|Timballo|arrabbiata alla/.test(s.n)?1:0; }
  let reg=''; for(const l of PIATTI.split('\n')){ if(l[0]==='#'){ reg=l.slice(1); continue; } const [n,course,how,art,p,t,fact]=l.split('|'), pasta=art[0]==='!', shape=pasta?art.slice(1):'plate:'+art, id=SP.length, types=[...t].filter(c=>TY[c]).map(c=>TY[c]).slice(0,2); if(!types.length) types.push('grano');
    const P={}; AXN.forEach((a,i)=>P[a]=+p[i]); LINES.push([[n],types,[],[96,96,96,84],CK[how],pasta?'fresca':'piatto',shape,fact,reg]); LINE_OF[n]=id;
    SP.push({id,n,types,b:[96,96,96,84],cook:CK[how],trait:pasta?(/ravioli|halfmoon|tortellino/.test(shape)?'ripiena':/strands/.test(shape)?'lunga':'fresca'):'piatto',shape,fact,reg,line:LINES.length-1,stage:2,st:0,evo:null,legend:false,xp:156,learn:SP[0].learn,course,how,p:P,pasta:pasta?1:0,meat:t.includes('M')?1:0}); } }
