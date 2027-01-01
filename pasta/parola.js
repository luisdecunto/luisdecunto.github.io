'use strict';
// The second language. The game speaks English to itself; what reaches the screen is looked up here.
// it.js holds the pairs, one per line: English => Italian. {1} stands for anything, {#1} for a number, {'1} for something that is left as it is.
// "=> -" means that the Italian does not need to say it
const Lang=(()=>{ const K='aldente-lang', WD={Mon:'lun',Tue:'mar',Wed:'mer',Thu:'gio',Fri:'ven',Sat:'sab',Sun:'dom'}, MO={Jan:'gen',Feb:'feb',Mar:'mar',Apr:'apr',May:'mag',Jun:'giu',Jul:'lug',Aug:'ago',Sep:'set',Oct:'ott',Nov:'nov',Dec:'dic'}, ML={Jan:'gennaio',Feb:'febbraio',Mar:'marzo',Apr:'aprile',May:'maggio',Jun:'giugno',Jul:'luglio',Aug:'agosto',Sep:'settembre',Oct:'ottobre',Nov:'novembre',Dec:'dicembre'};
  let l='en'; try{ l=localStorage.getItem(K)||(/^it\b/i.test((typeof navigator==='undefined'?{}:navigator).language||'')?'it':'en'); }catch(e){}
  const D=new Map(), P=[], memo=new Map(), missing=new Set(); let ready=0;
  const flat=s=>s.replace(/\s+/g,' ').trim(), rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  function build(){ ready=1; for(const row of (typeof IT_==='undefined'?'':IT_).split('\n')){ const i=row.indexOf(' => '); if(i<0||row.startsWith('#')) continue; const a=flat(row.slice(0,i)), b=row.slice(i+4).trim(); if(!/\{[#']?\d\}/.test(a)){ D.set(a,b==='-'?'':b); continue; }
      const ks=[], re=a.split(/(\{[#']?\d\})/).map(p=>{ const m=p.match(/^\{([#']?)(\d)\}$/); if(!m) return rx(p); ks.push([m[2],m[1]]); return m[1]==='#'?'([\\d.,/]+)':'(.+?)'; }).join(''); P.push([new RegExp('^'+re+'$'),ks,b==='-'?'':b,a.replace(/\{[#']?\d\}/g,'').length]); } P.sort((x,y)=>y[3]-x[3]); }
  // {da:1}, {di:1}, {in:1}, {a:1}: dalla Campania, del Molise, nelle Marche, all'Aquila
  const IL=/^(Piemonte|Veneto|Friuli-Venezia Giulia|Lazio|Molise|Trentino-Alto Adige)$/, LA=/^(Liguria|Lombardia|Toscana|Campania|Puglia|Basilicata|Calabria|Sicilia|Sardegna|Valle d'Aosta)$/, EL=/^(Emilia-Romagna|Umbria|Abruzzo)$/;
  const prep=(p,x)=>{ if(x==="L'Aquila") return {da:"dall'",di:"dell'",in:"nell'",a:"all'"}[p]+'Aquila'; if(p==='in'&&(IL.test(x)&&x!=='Lazio'&&x!=='Molise'||LA.test(x)||EL.test(x)&&x!=='Abruzzo')) return 'in '+x; const k=IL.test(x)?0:LA.test(x)?1:EL.test(x)?2:x==='Marche'?3:-1; if(k<0) return (p==='in'||p==='a'?/^A/.test(x)?'ad':'a':p)+' '+x; return {da:['dal ','dalla ',"dall'",'dalle '],di:['del ','della ',"dell'",'delle '],in:['nel ','nella ',"nell'",'nelle '],a:['al ','alla ',"all'",'alle ']}[p][k]+x; };
  // Names that are Italian already
  let nm=null; const NM=()=>{ if(nm) return nm; const N=new Set(typeof IT_NAMES==='undefined'?[]:IT_NAMES); N.add('Elia'); let k=0; try{ SP.forEach(s=>N.add(s.n)); Object.values(SPEC).forEach(s=>N.add(s.n)); CITY.forEach(c=>{ N.add(c.n); N.add(c.reg); N.add(c.eat); (c.inn||[]).forEach(q=>typeof q==='string'&&N.add(q)); (c.q||[]).forEach(q=>N.add(q)); }); Object.values(COURSES).flat().forEach(q=>N.add(q)); Object.values(XNAME).forEach(q=>N.add(q)); FESTE.forEach(f=>N.add(f.t)); CHEFS.forEach(c=>N.add(c.who)); NAMES.forEach(n=>N.add(n)); k=1; }catch(e){} if(k) nm=N; return N; };
  // Whole first, then with a shape, then sentence by sentence. What is not there stays as it is
  function find(s,deep){ if(D.has(s)) return D.get(s); if(NM().has(s)||/\.$/.test(s)&&NM().has(s.slice(0,-1))) return s; let m; if(/[^.]\.$/.test(s)&&D.get(s.slice(0,-1))) return D.get(s.slice(0,-1))+'.'; if(/^[a-z]/.test(s)){ const q=D.get(s[0].toUpperCase()+s.slice(1)); if(q) return q[0].toLowerCase()+q.slice(1); }
    if((m=s.match(/^([^:"]+): "(.+)"$/))||(m=s.match(/^([^?]+)(\?)$/))){ const a=find(m[1]), b=m[2]==='?'?'?':find(m[2]); if(a!==null&&b!==null) return b==='?'?a+'?':a+': «'+b+'»'; }
    if(m=s.match(/^(?:(Mon|Tue|Wed|Thu|Fri|Sat|Sun) )?(\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/)) return `${m[1]?WD[m[1]]+' ':''}${m[2]} ${MO[m[3]]}`;
    if(m=s.match(/^(\d+) (January|February|March|April|May|June|July|August|September|October|November|December)$/)) return m[1]+' '+ML[m[2].slice(0,3)];
    if(m=s.match(/^([^A-Za-zÀ-ÿ]+)(.*?)([^A-Za-zÀ-ÿ.!?)…]*)$/)){ if(!m[2]) return s; const q=D.get(m[2]); if(q!==undefined) return m[1]+q+m[3]; }
    for(const [re,ks,out,len] of P){ if(len<12&&s.length>70) continue; const g=s.match(re); if(!g) continue; const v={}; let ok=true; ks.forEach(([n,t],i)=>{ v[n]=t?g[i+1]:sub(g[i+1]); }); if(ok) return out.replace(/\{(?:(da|di|in|a):)?[#']?(\d)\}/g,(_,p,n)=>p?prep(p,v[n]):v[n]); }
    if(deep!==0){ const q=s.split(/(?<=[.!?…"”)]) (?=[A-ZÀ-Ý0-9"“(€])/); if(q.length>1){ const o=[]; let i=0; while(i<q.length){ let j=q.length-(i?0:1), x=null; for(;j>i;j--) if((x=find(q.slice(i,j).join(' '),0))!==null) break; if(x===null) break; o.push(x); i=j; } if(i>=q.length) return o.filter(Boolean).join(' '); } const c=s.split(', '); if(c.length>1){ const o=c.map(x=>find(x,0)); if(o.every(x=>x!==null)) return o.join(', '); } }
    return null; }
  const sub=s=>{ const c=flat(s), q=find(c); if(q===null&&/[A-Za-z]{2}/.test(c)) missing.add(c); return q===null?s:q; };
  // The rival has another name in every journey. In the pairs it is always Elia
  const rn=()=>typeof S!=='undefined'&&S&&S.rival&&S.rival.n||'', swap=(s,a,b)=>a&&b&&a!==b?s.replace(new RegExp('(^|[^\\wÀ-ÿ])'+rx(a)+'(?![\\wÀ-ÿ])','g'),'$1'+b):s;
  function T(s){ if(l==='en'&&!window.L10N||!s||!/[A-Za-z]/.test(s)) return s; if(!ready) build(); const n=rn(), key=n+'\n'+s; if(memo.has(key)) return memo.get(key); const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/), c=swap(flat(m[2]),n,'Elia'); let q=find(c); if(q===null){ missing.add(c); q=s; } else q=m[1]+swap(q,'Elia',n)+m[3]; if(memo.size>6000) memo.clear(); if(l==='en') q=s; memo.set(key,q); return q; }
  const was=new WeakMap(), AT=['aria-label','placeholder'], skip=e=>e&&e.closest&&e.closest('script,style,textarea,.notr,[lang=it]:not(html)');
  function one(n){ if(skip(n.parentElement)) return; const w=was.get(n), s=w&&w[1]===n.data?w[0]:n.data, q=T(s); was.set(n,[s,q]); if(q!==n.data) n.data=q; }
  function attr(e,a){ const s=e.getAttribute(a); if(!s||skip(e)) return; const k=was.get(e)||{}, w=k[a], src=w&&w[1]===s?w[0]:s, q=T(src); k[a]=[src,q]; was.set(e,k); if(q!==s) e.setAttribute(a,q); }
  function walk(r){ if(r.nodeType===3) return one(r); if(r.nodeType!==1) return; const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT); for(let n=w.nextNode();n;n=w.nextNode()) one(n); for(const a of AT){ if(r.hasAttribute(a)) attr(r,a); r.querySelectorAll('['+a+']').forEach(e=>attr(e,a)); } }
  const all=()=>{ memo.clear(); document.documentElement.lang=l; walk(document.body); };
  // Before anything is painted
  new MutationObserver(L=>{ if(l==='en'&&!window.L10N) return; for(const m of L){ if(m.type==='characterData') one(m.target); else if(m.type==='attributes') attr(m.target,m.attributeName); else m.addedNodes.forEach(walk); } }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
  for(const f of ['fillText','strokeText','measureText']){ const o=CanvasRenderingContext2D.prototype[f]; CanvasRenderingContext2D.prototype[f]=function(s,...a){ return o.call(this,typeof s==='string'?T(s):s,...a); }; }
  function set(v){ l=v; try{ localStorage.setItem(K,v); }catch(e){} all(); dispatchEvent(new Event('lang')); }
  if(l!=='en') all();
  return {T,set,missing,get it(){ return l==='it'; },get size(){ if(!ready) build(); return D.size+P.length; }}; })();
