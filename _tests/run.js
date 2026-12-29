// node _tests/run.js [prefix ...] [--root dir]
const http=require('http'),fs=require('fs'),path=require('path'),{chromium,devices}=require('playwright');
const A=process.argv.slice(2), ri=A.indexOf('--root'), ROOT=path.resolve(ri>=0?A.splice(ri,2)[1]:path.join(__dirname,'..'));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{ let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0])); if(f.endsWith('/')) f+='index.html'; fs.readFile(f,(e,d)=>{ if(e){ r.writeHead(404); return r.end(); } r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'}); r.end(d); }); });
const T=[]; global.test=(name,fn,opt)=>T.push({name,fn,opt:opt||{}});
for(const f of fs.readdirSync(__dirname).filter(f=>/^t_.*\.js$/.test(f)).sort()) require('./'+f);
(async()=>{ await new Promise(r=>srv.listen(0,r)); const url=`http://localhost:${srv.address().port}/pasta/`, b=await chromium.launch(), L=T.filter(t=>!A.length||A.some(a=>t.name.startsWith(a))), out=[]; let k=0;
  const one=async t=>{ const ctx=await b.newContext({...devices['Pixel 7'],...(t.opt.size?{viewport:{width:t.opt.size[0],height:t.opt.size[1]}}:{}),deviceScaleFactor:1,serviceWorkers:t.opt.sw?'allow':'block',...(t.opt.dark?{colorScheme:'dark'}:{})}), errs=[]; let p;
    const page=async()=>{ const q=await ctx.newPage(); q.setDefaultTimeout(6000); q.on('pageerror',e=>errs.push(e.message)); if(!t.opt.slow) await q.addInitScript(()=>{ window.FAST=1; }); await q.addInitScript(()=>{ window.NORIT=1; }); await q.goto(url); await q.waitForFunction(()=>typeof rvSay==='function'&&!document.querySelector('#title').hidden); await q.addScriptTag({path:path.join(__dirname,'fixture.js')}); return q; };
    try{ p=await page(); await Promise.race([t.fn(p,{page,ctx,url}),new Promise((_,r)=>setTimeout(()=>r(Error('took too long')),t.opt.ms||40000))]); if(errs.length) throw Error('page error: '+errs[0]); out.push([t.name,1]); }catch(e){ out.push([t.name,0,e.message.split('\n')[0].slice(0,220)]); } await ctx.close().catch(()=>{}); };
  await Promise.all([...Array(3)].map(async()=>{ while(k<L.length) await one(L[k++]); })); await b.close(); srv.close();
  out.sort((x,y)=>x[0]<y[0]?-1:1).forEach(([n,ok,m])=>console.log((ok?'ok    ':'FAIL  ')+n+(m?'\n        '+m:''))); const bad=out.filter(q=>!q[1]).length; console.log(`${out.length-bad} of ${out.length} passed`); process.exit(bad?1:0); })();
