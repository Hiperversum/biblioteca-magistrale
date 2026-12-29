"""Riorganizza i paragrafi in elenchi puntati.
- frase "Intro: a; b; c." (almeno 3 voci) -> intro + ul.pts
- box "Da copiare": ogni frase diventa un punto (con sotto-punti se ha voci con ;)
Uso: python3 tools/punti.py src/cap-*.html"""
import re,sys
ABBR=('es','cap','ecc','cfr','p','pag','vs','ad','e.g','i.e','sez','n','fig','art','ca','min','max','etc')
def atoms(s):
    """posizioni 'protette' (dentro tag, code, pre, parentesi)"""
    prot=[False]*len(s);i=0;depth=0
    for m in re.finditer(r'<code\b.*?</code>|<pre\b.*?</pre>|<[^>]+>',s,re.S):
        for k in range(m.start(),m.end()):prot[k]=True
    for k,c in enumerate(s):
        if prot[k]:continue
        if c=='(':depth+=1
        elif c==')':depth=max(0,depth-1)
        elif depth>0:prot[k]=True
    return prot
def sentences(s):
    prot=atoms(s);out=[];st=0
    for k,c in enumerate(s):
        if prot[k] or c not in '.?!':continue
        nxt=s[k+1:k+3]
        if not(k+1==len(s) or (nxt[:1]==' ' and (nxt[1:2].isupper() or nxt[1:2] in '<"«'))):continue
        w=re.search(r'([\w.]+)$',s[st:k]);w=w.group(1).lower() if w else ''
        if w in ABBR or re.fullmatch(r'\d+',w) and False:continue
        if len(w)==1 and w.isalpha():continue
        out.append(s[st:k+1].strip());st=k+1
    if s[st:].strip():out.append(s[st:].strip())
    return out
def items(sent):
    """se la frase e' 'intro: a; b; c.' restituisce (intro, [voci])"""
    prot=atoms(sent)
    semis=[k for k,c in enumerate(sent) if c==';' and not prot[k]]
    if len(semis)<2:return None
    cols=[k for k,c in enumerate(sent[:semis[0]]) if c==':' and not prot[k] and sent[k+1:k+2] in (' ','\n')]
    if not cols:return None
    c=cols[-1];intro=sent[:c+1].strip();body=sent[c+1:].strip()
    if len(re.sub('<.*?>','',intro))<3:return None
    end=''
    if body.endswith('.'):body=body[:-1]
    cuts=[k-(c+1)-(len(sent[c+1:])-len(sent[c+1:].lstrip())) for k in semis]
    parts=[];prev=0
    for k in cuts:parts.append(body[prev:k]);prev=k+1
    parts.append(body[prev:])
    parts=[re.sub(r'^(e poi|ed|e|o|oppure|infine)\s+','',p.strip()) for p in parts]
    if any(not re.sub('<.*?>','',p).strip() for p in parts):return None
    return intro,parts
def ul(parts):return '<ul class="pts">'+''.join(f'<li>{p}</li>' for p in parts)+'</ul>'
def body_p(inner):
    lead='';m=re.match(r'\s*(<span class="sn">.*?</span>)',inner)
    if m:lead=m.group(1);inner=inner[m.end():]
    ss=sentences(inner.strip());out=[];buf=[];hit=False
    for x in ss:
        r=items(x)
        if r:
            hit=True;intro,parts=r
            out.append('<p>'+(lead if not out and lead else '')+' '.join(buf+[intro])+'</p>'+ul(parts));buf=[]
            if lead and len(out)==1:lead=''
        else:buf.append(x)
    if not hit:return None
    if buf:out.append('<p>'+' '.join(buf)+'</p>')
    return '\n'.join(out)
def syn_p(inner):
    ss=sentences(inner.strip())
    if len(ss)<2 and not items(ss[0] if ss else ''):return None
    li=[]
    for x in ss:
        r=items(x)
        li.append(f'<li>{r[0]}'+ul(r[1])+'</li>' if r else f'<li>{x}</li>')
    return '<ul class="pts syl">'+''.join(li)+'</ul>'
def run(s):
    n=[0,0]
    def syn(m):
        def rp(mm):
            r=syn_p(mm.group(1))
            if r is None:return mm.group(0)
            n[1]+=1;return r
        return m.group(1)+re.sub(r'<p>(.*?)</p>',rp,m.group(2),flags=re.S)+m.group(3)
    s=re.sub(r'(<div class="syntxt">)(.*?)(</div>)',syn,s,flags=re.S)
    def bp(m):
        r=body_p(m.group(1))
        if r is None:return m.group(0)
        n[0]+=1;return r
    parts=re.split(r'(<div class="syntxt">.*?</div>|<ul class="quiz">.*?</ul>|<div class="how">.*?</div>)',s,flags=re.S)
    for i in range(0,len(parts),2):parts[i]=re.sub(r'<p>(.*?)</p>',bp,parts[i],flags=re.S)
    return ''.join(parts),n
if __name__=='__main__':
    for f in sys.argv[1:]:
        s=open(f).read();t,n=run(s);open(f,'w').write(t);print(f,'paragrafi',n[0],'box',n[1])
