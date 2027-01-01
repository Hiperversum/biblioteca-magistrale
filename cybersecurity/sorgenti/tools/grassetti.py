#!/usr/bin/env python3
"""Riduce i grassetti nei capitoli: uno al massimo per riga, corto. Uso: grassetti.py src/cap-*.txt"""
import re,sys
B=re.compile(r'\*\*(.+?)\*\*')
for f in sys.argv[1:]:
    out=[];code=False
    for l in open(f,encoding='utf-8').read().split('\n'):
        if l.startswith('```'):code=not code
        if not code and '**' in l:
            s=l.lstrip()
            if s.startswith(('|','!q','!c','!t','~','!o')):l=B.sub(r'\1',l)
            else:
                k=[0]
                def g(m):
                    lead=m.start()<=2+len(l)-len(s)
                    k[0]+=1
                    if lead and len(m.group(1).split())<=6:return m.group(0)
                    return m.group(0) if k[0]==1 and len(m.group(1).split())<=3 and not s.startswith('- ') else m.group(1)
                l=B.sub(g,l)
        out.append(l)
    open(f,'w',encoding='utf-8').write('\n'.join(out))
