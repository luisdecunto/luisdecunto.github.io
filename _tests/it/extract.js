// node _tests/it/extract.js file.js [...]: the English phrases in a file that have no Italian yet
const fs=require('fs'),P=__dirname+'/../../pasta/';
function strings(src){ const out=[]; const n=src.length; let i=0;
  const esc=(q,j)=>{ let b=''; while(j<n&&src[j]!==q){ if(src[j]==='\\'){ const c=src[j+1]; if(c==='u'){ const m=src.slice(j).match(/^\\u(?:\{([0-9A-Fa-f]+)\}|([0-9A-Fa-f]{4}))/); b+=String.fromCodePoint(parseInt(m[1]||m[2],16)); j+=m[0].length; } else { b+=c==='n'?'\n':c; j+=2; } } else b+=src[j++]; } return [b,j+1]; };
  function code(stop){ let prev=''; while(i<n){ const c=src[i]; if(stop&&c==='}') { i++; return; } if(c==='{'){ i++; code(true); prev='}'; continue; }
      if(c==='/'&&src[i+1]==='/'){ i=src.indexOf('\n',i); if(i<0) i=n; continue; }
      if(c==='/'&&/[(,=:[!&|?{};\n]/.test(prev||'(')){ let j=i+1,cl=0; while(j<n&&(src[j]!=='/'||cl)){ if(src[j]==='\\') j++; else if(src[j]==='[') cl=1; else if(src[j]===']') cl=0; else if(src[j]==='\n') break; j++; } if(src[j]==='/'){ i=j+1; while(/[a-z]/.test(src[i]||'')) i++; prev='/'; continue; } }
      if(c==="'"||c==='"'){ const [b,j]=esc(c,i+1); out.push(b); i=j; prev=c; continue; }
      if(c==='`'){ i++; let b='',k=0; while(i<n&&src[i]!=='`'){ if(src[i]==='\\'){ b+=src[i+1]; i+=2; continue; } if(src[i]==='$'&&src[i+1]==='{'){ i+=2; b+='\u0001'+(++k)+'\u0002'; code(true); continue; } b+=src[i++]; } i++; out.push(b); prev='`'; continue; }
      if(!/\s/.test(c)) prev=c; i++; } }
  code(false); return out; }
const ent=s=>s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&'); const num=s=>{ let k=0; const m={}; return s.replace(/\u0001(\d+)\u0002/g,(_,d)=>'{'+(m[d]=m[d]||++k)+'}'); };
function phrases(f){ const O=new Set(); for(let s of strings(fs.readFileSync(P+f,'utf8'))){ if(f==='piatti.js'&&s.includes('\n')){ for(const r of s.split('\n')){ const q=r.split('|'); if(q[6]) O.add(q.slice(6).join('|').trim()); } continue; }
    for(let t of s.split(/<[^>]*>|\|\|/)){ for(let u of (/^[^<]*\|/.test(t)&&!/\|\S/.test(t.slice(0,3))?t.split('|'):[t])){ u=num(ent(u)).replace(/\s+/g,' ').trim(); if(!/[A-Za-z]{2}/.test(u.replace(/\{\d\}/g,''))) continue; if(!/ /.test(u)&&!/^[A-Z][a-z]+[.!?]?$/.test(u)) continue; if(/^[a-z-]+:|[;{}=]\s*$|^#|rgba|px |^\.|M\d|^\[|\$\(/.test(u.replace(/\{\d\}/g,'0'))) continue; O.add(u); } } } return [...O]; }
module.exports={phrases,strings};
if(require.main===module) for(const f of process.argv.slice(2)) phrases(f).forEach(p=>console.log(p));
