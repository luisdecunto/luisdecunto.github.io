const V='aldente-29';
const FILES=['./','index.html','style.css','regions.js','data.js','engine.js','world.js','art.js','scopa.js','mini.js','senses.js','book.js','jury.js','contests.js','legends.js','faces.js','people.js','tournament.js','main.js','maps.js','cities.js','locals.js','town.js','townart.js','rules.js','play1.js','play2.js','life.js','ritardo.js','rivals.js','calendar.js','piatti.js','cook.js','oltre.js','goals.js','trip.js','offline.js','fell.woff2','fell-i.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('aldente-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):null)||fetch(e.request)))); });
