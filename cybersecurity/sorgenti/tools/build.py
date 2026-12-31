#!/usr/bin/env python3
"""Genera il libro: python3 tools/build.py <cartella del libro> [cartella di uscita]
Ogni src/cap-NN.txt e' un capitolo nel formato descritto in src/FORMATO.md."""
import sys,os,re,json,html
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from graph import render
from gcheck import check as gcheck
B=sys.argv[1];O=sys.argv[2] if len(sys.argv)>2 else B
E=html.escape
def rd(n):return open(os.path.join(B,'src',n),encoding='utf-8').read()
STRUCT=json.loads(rd('struttura.json'))   # [{"parte":..,"cap":[["01","slug"],..]}]
warn=[]
def inl(s):
    codes=[]
    def c(m):codes.append('<code>'+E(m.group(1))+'</code>');return f'\0{len(codes)-1}\0'
    s=re.sub(r'`([^`]+)`',c,s);s=E(s,quote=False)
    s=re.sub(r'\{\{(.+?)\}\}',r'<span class="sn">\1</span>',s)
    s=re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+|[\w./#-]+)\)',r'<a href="\2">\1</a>',s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);s=re.sub(r'(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])',r'<i>\1</i>',s)
    return re.sub('\0(\\d+)\0',lambda m:codes[int(m.group(1))],s)
GLO=[];gid=[0]
def graph(j,cap):
    sp=json.loads(j);sp.setdefault('legend',False);gid[0]+=1
    for p in sorted(set(gcheck(sp))):warn.append(f'cap {cap} schema "{sp.get("cap","")[:45]}": {p}')
    return render(sp,gid[0])
def alt(al):
    """gli altri nomi da mostrare accanto al termine, senza plurali e doppioni"""
    n=al[0].lower();o=[]
    for a in al[1:]:
        l=a.lower()
        if l==n or (len(l.split())==len(n.split())==1 and l[:5]==n[:5]) or (l in n.split()) or l=='header, il':continue
        o.append(a)
    return o
def altH(al):
    o=alt(al);return ''.join(f'<small> · {E(a)}</small>' for a in o)
# parole troppo comuni in italiano: restano nel glossario ma non diventano link nel testo
NOLINK=set('canale registro consenso grado funzione procedura configurazione completo esecuzione raggiungibile gravità priorità precisione processo dipendenza porta generatore lettore controller supervisione osservabile downgrade blocco partizione volume dominio attributi fattori origine evidenza richiamo riduzione transizione rotazione macro root comunità chiusura livello severità conformità custode scope recovery discovery'.split())
def seq(L):
    """spezza "1. a 2. b 3. c" e "(A) a (B) b" scritti su una riga in un elenco vero"""
    o=[];code=False
    for l in L:
        if l.strip().startswith('```'):code=not code
        if code or not l.strip() or l.lstrip()[0] in '|!#~`' or l.startswith('  ') or ' :: ' in l or '||' in l:o.append(l);continue
        done=False
        for pat,num in ((r'(?:^|(?<=[.?!:;)"*`»] ))%s\. ',lambda k:str(k+1)),(r'(?:^|(?<=[.?!:;)"*`»] ))\(%s\) ',lambda k:chr(65+k))):
            pos=[];k=0;at=0
            while True:
                m=re.compile(pat%num(k)).search(l,at)
                if not m:break
                pos.append(m);at=m.end();k+=1
            if len(pos)>1:
                if l[:pos[0].start()].strip():o.append(l[:pos[0].start()].strip())
                for a,m in enumerate(pos):
                    t=l[m.end():pos[a+1].start() if a+1<len(pos) else None].strip()
                    o.append(f'{a+1}. {t}' if pat.endswith('\\. ') else f'- **{chr(65+a)}.** {t}')
                done=True;break
        if not done:o.append(l)
    return o
def blocks(L,cap):
    L=seq(L)
    out=[];i=0;n=len(L)
    def until():
        nonlocal i
        b=[];i+=1;d=0
        while i<n:
            if L[i].strip()=='!!':
                if d==0:break
                d-=1
            elif re.match(r'!(c|n|f|k|x|tabs)( |$)',L[i]):d+=1
            b.append(L[i]);i+=1
        else:raise SystemExit(f'cap {cap}: blocco non chiuso: {b[:1]}')
        i+=1;return b
    while i<n:
        l=L[i];s=l.strip()
        if not s:i+=1;continue
        if s.startswith('```'):
            i+=1;b=[]
            while not L[i].strip().startswith('```'):b.append(L[i]);i+=1
            i+=1;out.append('<pre><code>'+E('\n'.join(b))+'</code></pre>');continue
        if s.startswith('- ') or re.match(r'\d+\. ',s):
            tag='ol' if s[0].isdigit() else 'ul';it=[]
            while i<n and L[i].strip() and (re.match(r'(- |\d+\. )',L[i].strip()) or L[i].startswith('  ')):
                t=L[i]
                if t.startswith('  - '):it[-1]+='\1'+t.strip()[2:]
                else:it.append(re.sub(r'^(- |\d+\. )','',t.strip()))
                i+=1
            h=''
            for x in it:
                p=x.split('\1');h+='<li>'+inl(p[0])+('<ul>'+''.join('<li>'+inl(y)+'</li>' for y in p[1:])+'</ul>' if p[1:] else '')+'</li>'
            out.append(f'<{tag} class="pts">{h}</{tag}>');continue
        if s.startswith('|'):
            rows=[]
            while i<n and L[i].strip().startswith('|'):rows.append([c.strip() for c in L[i].strip().strip('|').split('|')]);i+=1
            w=len(rows[0])
            for r in rows:
                if len(r)!=w:warn.append(f'cap {cap} tabella con colonne diverse: {r[0][:40]}')
            hd=rows[0]
            out.append('<table class="tb stack"><thead><tr>'+''.join(f'<th>{inl(c)}</th>' for c in hd)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td data-l="{E(re.sub("[*`]","",hd[k] if k<len(hd) else ""))}">{inl(c)}</td>' for k,c in enumerate(r))+'</tr>' for r in rows[1:])+'</tbody></table>');continue
        if s.startswith('!t '):
            it=[]
            while i<n and L[i].strip().startswith('!t '):
                m=re.match(r'!t (.+?) :: (.+)',L[i].strip())
                if not m:raise SystemExit(f'cap {cap}: termine malformato: {L[i]}')
                nm,df=m.groups();al=[a.strip() for a in nm.split('|')];nm=al[0]
                GLO.append(dict(n=nm,al=al,d=re.sub(r'[*`]','',df),cap=cap));it.append((al,df));i+=1
            out.append(f'<aside class="terms"><b>{"Parole nuove" if len(it)>1 else "Parola nuova"}</b><dl>'+''.join(f'<div><dt>{inl(a[0])}{altH(a)}</dt><dd>{inl(b)}</dd></div>' for a,b in it)+'</dl></aside>');continue
        if s.startswith('!o '):out.append(f'<div class="note oss"><span class="add">Osservazione</span> {inl(s[3:])}</div>');i+=1;continue
        if s.startswith('!G '):out.append(graph(s[3:],cap));i+=1;continue
        if s=='!c':
            b=[x.strip()[2:] for x in until() if x.strip()]
            out.append('<div class="syn"><header><b>Da copiare</b><button class="cp">Copia</button></header><div class="syntxt"><ul class="pts syl">'+''.join(f'<li>{inl(x)}</li>' for x in b)+'</ul></div></div>');continue
        if s.startswith('!n '):
            t=s[3:];out.append(f'<div class="how"><b>{inl(t)}</b>'+blocks(until(),cap)+'</div>');continue
        if s.startswith('!x '):
            t=s[3:];b=until();k=next((j for j,x in enumerate(b) if x.strip()=='!s'),len(b))
            out.append(f'<div class="exe"><b>{inl(t)}</b>'+blocks(b[:k],cap)+(f'<details class="solu"><summary>Mostra la soluzione</summary><div>{blocks(b[k+1:],cap)}</div></details>' if k<len(b) else '')+'</div>');continue
        if s.startswith('!f ') or s.startswith('!k '):
            fl=s[1]=='f';t=s[3:];it=[x.split(' :: ',1) for x in until() if x.strip()]
            for x in it:
                if len(x)!=2:raise SystemExit(f'cap {cap}: voce di schema malformata: {x}')
            # voci brevi: si leggono tutte insieme; il clic resta solo dove c'e' davvero qualcosa da aprire
            if sum(len(d) for _,d in it)/len(it)<(150 if fl else 125):
                tg='ol' if fl else 'ul'
                out.append(f'<div class="defs"><p class="ptit">{inl(t)}</p><{tg}>'+''.join(f'<li><span class="dn">{inl(a)}</span><span class="dd">{inl(d)}</span></li>' for a,d in it)+f'</{tg}></div>');continue
            sep='<i aria-hidden="true">→</i>' if fl else ''
            out.append(f'<div class="pick"><p class="ptit">{inl(t)}</p><div class="flow{"" if fl else " cards"}">'+sep.join(f'<button type="button" data-p="{k}"{" class=on" if k==1 else ""}>{inl(a)}</button>' for k,(a,_) in enumerate(it,1))+'</div><div class="pickout" aria-live="polite"><p class="phint">Clicca i riquadri per aprire le altre spiegazioni.</p>'+''.join(f'<div class="pinfo" data-p="{k}"{" hidden" if k>1 else ""}><h4>{inl(a)}</h4>{inl(d)}</div>' for k,(a,d) in enumerate(it,1))+'</div></div>');continue
        if s.startswith('!tabs'):
            t=s[5:].strip();b=until();tabs=[]
            for x in b:
                if x.startswith('=== '):tabs.append((x[4:],[]))
                else:tabs[-1][1].append(x)
            out.append('<div class="tabs">'+(f'<div class="tabhead">{inl(t)}</div>' if t else '')+'<div class="tabbar">'+''.join(f'<button type="button">{inl(a)}</button>' for a,_ in tabs)+'</div>'+''.join(f'<div class="tabpanel">{blocks(b,cap)}</div>' for _,b in tabs)+'</div>');continue
        if s.startswith('### '):out.append(f'<h4>{inl(s[4:])}</h4>');i+=1;continue
        if s.startswith('!'):raise SystemExit(f'cap {cap}: comando sconosciuto: {s[:60]}')
        out.append('<p>'+inl(s)+'</p>');i+=1
    return ''.join(out)
def parse(num):
    L=rd(f'cap-{num}.txt').split('\n');m=re.match(r'# (.+?) \| (.+)',L[0]);C=dict(num=num,t=m.group(1),src=m.group(2),filo='',secs=[],q=[])
    cur=None
    for l in L[1:]:
        if l.startswith('~ '):C['filo']+=l[2:]+' '
        elif l.startswith('## '):
            a=[x.strip() for x in l[3:].split('|')];cur=[f'c{num}-{a[0]}',a[1],a[2],[]];C['secs'].append(cur)
        elif l.startswith('!q '):
            p=l[3:].split(' || ');assert len(p)==2,(num,l[:60]);C['q'].append((p[0],p[1]))
        elif cur:cur[3].append(l)
        elif l.strip():raise SystemExit(f'cap {num}: testo prima della prima sezione: {l[:50]}')
    for s in C['secs']:s.append(blocks(s[3],num))
    ids=[s[0] for s in C['secs']];assert len(ids)==len(set(ids)),(num,'id ripetuti')
    return C
PARTS=[];CH={}
for p in STRUCT:
    cs=[c for c in p['cap'] if os.path.exists(os.path.join(B,'src',f'cap-{c[0]}.txt'))]
    for n,slug in cs:CH[n]=parse(n);CH[n]['slug']=f'{n}-{slug}';CH[n]['parte']=p['parte']
    if cs:PARTS.append((p['parte'],p.get('intro',''),[c[0] for c in cs]))
ORD=[n for _,_,ns in PARTS for n in ns]
# glossario: duplicati e collegamenti
seen={};G2=[]
for g in GLO:
    k=g['n'].lower()
    if k in seen:warn.append(f'termine definito due volte: {g["n"]} (cap {seen[k]} e {g["cap"]})');continue
    seen[k]=g['cap'];G2.append(g)
GLO=G2
AL={}
for i,g in enumerate(GLO):
    for a in g['al']:
        if a.lower() not in NOLINK:AL.setdefault(a.lower(),i)
rx=re.compile(r'(?<![\w/.-])('+'|'.join(re.escape(a) for a in sorted(AL,key=len,reverse=True))+r')(?![\w-])',re.I) if AL else None
def exact(a,m):   # le sigle corte solo se scritte uguali
    return m==a if (a.isupper() or len(a)<=4) else True
ORIG={}
for g in GLO:
    for a in g['al']:ORIG[a.lower()]=a
def link(h,num,done):
    out=[];skip=0
    for tk in re.split(r'(<[^>]+>)',h):
        if tk.startswith('<'):
            m=re.match(r'<(/?)(a|button|code|pre|h[1-6]|svg|dt|summary|header|figcaption|th)\b',tk)
            if m:skip+=-1 if m.group(1) else 1
            if tk.startswith('<aside class="terms"'):skip+=1
            if tk=='</aside>':skip-=1
            out.append(tk);continue
        if skip==0 and rx:
            def r(m):
                i=AL[m.group(1).lower()]
                if i in done or GLO[i]['cap']>=num and GLO[i]['cap']==num:return m.group(0)
                if not exact(ORIG[m.group(1).lower()],m.group(1)):return m.group(0)
                done.add(i);return f'<button type="button" class="gt" data-g="{i}">{m.group(0)}</button>'
            tk=rx.sub(r,tk)
        out.append(tk)
    return ''.join(out)
HEAD='''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,500;7..72,700&family=Source+Sans+3:wght@400;600;700&family=Source+Code+Pro:wght@400;600&display=swap">'''
META='<meta name="claude:search" content="Libro di studio in italiano del corso di Cybersecurity: 47 capitoli in ordine, dalle basi alla blockchain e al progetto d\'esame (WAF DCSSF e Hyperledger Fabric), con glossario, schemi, esercizi con soluzione e domande per discutere il progetto.">'
def page(title,body,pre,extra=()):
    js=''.join(f'<script src="{pre}js/{x}"></script>' for x in ('glossario.js',)+tuple(extra)+('libro.js',))
    return f'<!DOCTYPE html>\n<html lang="it">\n<head>{HEAD%E(title)}<link rel="stylesheet" href="{pre}css/libro.css">\n{META if not pre else ''}</head>\n<body data-pre="{pre}">\n<div class="layout">{body}</div>\n{js}\n</body>\n</html>\n'
def drawer(cur,pre):
    hr=lambda n:(f'{CH[n]["slug"]}.html' if pre else f'capitoli/{CH[n]["slug"]}.html');home=f'{pre}index.html';rip='domande.html' if pre else 'capitoli/domande.html'
    o=[f'<aside id="menu" class="drawer" aria-label="Indice del libro" hidden><div class="dtop"><a class="dhome" href="{home}"><span class="dlogo">CY</span><span>Cybersecurity<small>Libro del corso</small></span></a><button type="button" class="dclose" aria-label="Chiudi il menu">✕</button></div><div class="dfind"><input type="search" placeholder="Filtra capitoli e paragrafi" aria-label="Filtra il menu"></div><nav class="dquick" aria-label="Sezioni del libro"><a href="{home}#indice">Indice</a><a href="{home}#esame">Esame</a><a href="{rip}">Domande</a><a href="{home}#glossario">Glossario</a><a href="{home}#cerca">Cerca</a></nav><nav class="dnav">']
    for p,_,ns in PARTS:
        o.append(f'<section class="dgrp"><h3>{E(p)}</h3><ul>')
        for n in ns:
            c=CH[n];ic=n==cur
            o.append(f'<li class="dp{" cur" if ic else ""}"><div class="dprow"><a class="dpl" href="{hr(n)}" data-cap="cap-{n}"{" aria-current=page" if ic else ""}><span class="dnum">{n}</span><span class="dpt">{E(c["t"])}</span></a><button type="button" class="dexp" aria-expanded="{"true" if ic else "false"}" aria-label="Paragrafi di {E(c["t"])}"><i></i></button></div><ol class="dsec"{"" if ic else " hidden"}>'+''.join(f'<li><a href="{hr(n)}#{s[0]}"><span>{E(s[2])}</span></a></li>' for s in c['secs'])+'</ol></li>')
        o.append('</ul></section>')
    return ''.join(o)+'<p class="dnone" hidden>Nessun risultato nel menu.</p></nav></aside><div class="scrim" hidden></div>'
def topbar(cur,pre,label='Indice e guida all\'esame'):
    pn=''
    if cur:
        j=ORD.index(cur);pv=ORD[j-1] if j else None;nx=ORD[j+1] if j+1<len(ORD) else None
        cr=f'<span class="crumb"><span class="cg">{E(CH[cur]["parte"])}</span><span class="cp">{E(CH[cur]["t"])}</span></span>'
        a=lambda n,s,t:f'<a class="tnav" href="{CH[n]["slug"]}.html" aria-label="{t}" title="{t}">{s}</a>' if n else f'<span class="tnav off">{s}</span>'
        pn=a(pv,'‹','Pagina precedente')+a(nx,'›','Pagina successiva')
    else:cr=f'<span class="crumb"><span class="cp">{E(label)}</span></span>'
    otp=''
    if cur:otp='<aside class="otp" aria-label="In questa pagina"><b>In questa pagina</b><ol>'+''.join(f'<li><a href="#{s[0]}">{E(s[2])}</a></li>' for s in CH[cur]['secs'])+'</ol></aside>'
    return f'<header class="topbar"><button type="button" class="burger" aria-label="Apri l\'indice" aria-controls="menu" aria-expanded="false"><span></span><span></span><span></span></button><a class="home" href="{pre}index.html">Libro Cyber</a>{cr}<span class="tsp"></span>{pn}<a class="tsearch" href="{pre}index.html#cerca" aria-label="Cerca nel libro"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span>Cerca</span></a><i class="tprog" aria-hidden="true"></i></header>'+drawer(cur,pre)+otp
os.makedirs(os.path.join(O,'capitoli'),exist_ok=True);os.makedirs(os.path.join(O,'js'),exist_ok=True)
for f in os.listdir(os.path.join(O,'capitoli')):os.remove(os.path.join(O,'capitoli',f))
def w(p,s):open(os.path.join(O,p),'w',encoding='utf-8').write(s)
index=[];oral=[]
for j,n in enumerate(ORD):
    c=CH[n];done=set();b=[]
    for sid,sl,t,_,h in c['secs']:
        b.append(f'<section class="sec" id="{sid}"><h3><span class="sl">{E(sl)}</span>{inl(t)}</h3>{link(h,n,done)}</section>')
        index.append(dict(u=f'capitoli/{c["slug"]}.html#{sid}',t=t,c=f'Cap. {n}',x=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',h)))))
    if c['q']:b.append('<section class="sec" id="c%s-verifica"><h3>Domande</h3><p class="hint">Prova a rispondere prima di aprire la traccia.</p><ul class="quiz">'%n+''.join(f'<li><details><summary>{inl(q)}</summary><div>{inl(a)}</div></details></li>' for q,a in c['q'])+'</ul></section>')
    for q,a in c['q']:oral.append([n,f'Capitolo {n} · {c["t"]}',re.sub('[*`]','',q),inl(a)])
    toc='<nav class="intoc" aria-label="In questo capitolo"><b>In questo capitolo</b><ol>'+''.join(f'<li><a href="#{s[0]}">{E(s[2])}</a></li>' for s in c['secs'])+'</ol></nav>'
    pv=ORD[j-1] if j else None;nx=ORD[j+1] if j+1<len(ORD) else None
    lk=lambda n,l,st='':f'<a href="{CH[n]["slug"]}.html"{st}><small>{l}</small>{n} · {E(CH[n]["t"])}</a>'
    pn='<nav class="pn band" aria-label="Pagine vicine"><div class="wrap pn">'+(lk(pv,'Capitolo precedente') if pv else '<a href="../index.html"><small>Torna a</small>Indice</a>')+(lk(nx,'Capitolo successivo',' style="text-align:right"') if nx else '<a href="domande.html" style="text-align:right"><small>Vai alle</small>Domande a caso</a>')+'</div></nav>'
    art=f'<article id="cap-{n}" class="chap band"><div class="wrap"><div class="text"><div class="chead"><div><span class="num">Capitolo {n}</span><h2>{E(c["t"])}</h2><span class="deck">{inl(c["src"])}</span></div><label class="check"><input type="checkbox" class="done" data-id="cap-{n}"> Studiato</label></div><p class="filo"><b>Il filo del discorso</b>{inl(c["filo"].strip())}</p>{toc}{"".join(b)}</div></div></article>'
    w(f'capitoli/{c["slug"]}.html',page(f'{c["t"]} · Libro di Cybersecurity',topbar(n,'../')+'<main class="content">'+art+pn+'</main>','../'))
w('js/glossario.js','window.CY_GLO='+json.dumps([[' · '.join([g['al'][0]]+alt(g['al'])),g['d'],f'capitoli/{CH[g["cap"]]["slug"]}.html',f'Capitolo {g["cap"]}'] for g in GLO],ensure_ascii=False)+';')
w('js/indice.js','window.CY_INDEX='+json.dumps(index,ensure_ascii=False)+';')
w('js/orale.js','window.CY_ORAL='+json.dumps(oral,ensure_ascii=False)+';')
opt=''.join(f'<option value="{n}">{n} · {E(CH[n]["t"])}</option>' for n in ORD if CH[n]['q'])
rip=f'<section class="band"><div class="wrap"><div class="text"><h2>Domande</h2><p>Una domanda a caso, su tutto il libro o su un capitolo. Servono per ripassare e per prepararsi a discutere le scelte del progetto. Sono {len(oral)}, prese dalle verifiche del materiale o costruite sui suoi contenuti.</p><div class="oral"><div class="row"><label>Argomento <select><option value="">Tutto il programma</option>{opt}</select></label></div><p class="hint oc"></p><p class="oq"></p><div class="row"><button type="button" class="or">Mostra o nascondi la traccia</button><button type="button" class="on">Un\'altra domanda</button></div><div class="oa" hidden></div></div><h3>Tutte le domande, capitolo per capitolo</h3>'+''.join(f'<details><summary>{n} · {E(CH[n]["t"])} ({len(CH[n]["q"])})</summary><div><ol class="pts">'+''.join(f'<li>{inl(q)}</li>' for q,_ in CH[n]['q'])+f'</ol><a href="{CH[n]["slug"]}.html#c{n}-verifica">Vai alle risposte</a></div></details>' for n in ORD if CH[n]['q'])+'</div></div></section>'
w('capitoli/domande.html',page('Domande · Libro di Cybersecurity',topbar(None,'../','Domande')+'<main class="content">'+rip+'</main>','../',('orale.js',)))
toc=''.join(f'<li class="tgrp"><h3>{E(p)}</h3>'+(f'<p>{inl(it)}</p>' if it else '')+'<ol class="toc">'+''.join(f'<li data-cap="cap-{n}"><div class="tt"><a href="capitoli/{CH[n]["slug"]}.html">{n} · {E(CH[n]["t"])}</a></div><ol>'+''.join(f'<li><a href="capitoli/{CH[n]["slug"]}.html#{s[0]}">{E(s[2])}</a></li>' for s in CH[n]['secs'])+'</ol></li>' for n in ns)+'</ol></li>' for p,it,ns in PARTS)
gl=''.join(f'<dt>{E(g["al"][0])}{altH(g["al"])}</dt><dd>{E(g["d"])} <a class="hint" href="capitoli/{CH[g["cap"]]["slug"]}.html">cap. {g["cap"]}</a></dd>' for g in sorted(GLO,key=lambda g:g['n'].lower()))
def frag(f):   # parti dell'indice: html con <!--G json G-->
    return re.sub(r'<!--G(.*?)G-->',lambda m:graph(m.group(1),'indice'),rd(f),flags=re.S).replace('%NCAP%',str(len(ORD))).replace('%NGLO%',str(len(GLO))).replace('%NORAL%',str(len(oral)))
cerca=f'<section class="band" id="cerca" aria-label="Cerca e avanzamento"><div class="wrap"><div class="tools"><input id="q" type="search" placeholder="Cerca un concetto in tutto il libro, es. firewall" aria-label="Cerca nel libro"><div class="prog"><div class="bar" aria-hidden="true"><i id="pbar" data-tot="{len(ORD)}"></i></div><span id="ptxt" class="hint"></span></div></div><ul class="results" id="qres"></ul></div></section>'
body=topbar(None,'')+'<main class="content">'+frag('hero.html')+cerca+frag('guida.html')+frag('esame.html')+f'<section id="indice" class="band exam"><div class="wrap"><h2>Indice</h2><ol class="tgrps">{toc}</ol></div></section>'+f'<section id="glossario" class="band"><div class="wrap"><h2>Glossario</h2><dl class="glo">{gl}</dl></div></section>'+frag('piede.html')+'</main>'
w('index.html',page('Libro di Cybersecurity',body,'',('indice.js',)))
print('capitoli',len(ORD),'| paragrafi',len(index),'| termini',len(GLO),'| domande',len(oral))
for x in warn:print('ATTENZIONE',x)
