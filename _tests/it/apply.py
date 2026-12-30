# apply.py worklist answers out.txt: joins "number|English" with "number|Italian". Lines with " => " are kept as they are
import sys
W=dict(l.rstrip('\n').split('|',1) for l in open(sys.argv[1])); O=[]; U=set()
for l in open(sys.argv[2]):
    l=l.rstrip('\n')
    if ' => ' in l or l.startswith('#'): O.append(l); continue
    if '|' not in l: continue
    n,t=l.split('|',1)
    if n in W and t:
        if W[n].startswith('|'):   # a person of a region: only the three things they say
            E=[p for p in W[n].split('|') if ' ' in p or p[:1].isupper() or p[:1]=='(']; I=t.split('|')
            if len(E)!=len(I): print('PARTS',n,len(E),len(I)); continue
            O+=[e+' => '+i for e,i in zip(E,I)]
        else: O.append(W[n]+' => '+t)
        U.add(n)
open(sys.argv[3],'a').write('\n'.join(O)+'\n'); print(len(O),'left:',' '.join(sorted(set(W)-U,key=int)))
