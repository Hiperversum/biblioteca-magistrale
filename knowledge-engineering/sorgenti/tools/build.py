import re, json, html, os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from graph import render
_gid=[0]
def graphs(t):
    def r(m):
        _gid[0]+=1
        return render(json.loads(m.group(1)),_gid[0])
    return re.sub(r'<!--G(.*?)G-->',r,t,flags=re.S)
B=sys.argv[1]
O=sys.argv[2] if len(sys.argv)>2 else B
S=lambda n: graphs(open(os.path.join(B,'src',n),encoding='utf-8').read())
FULL=set(json.load(open(os.path.join(B,'src','full.json'))))
CAPS=[("02","Open Data"),("03","Web Semantico"),("04","RDF e RDFS"),("05","OWL"),("06","Linked Open Data"),("07","OWL 2"),("08","SPARQL"),("09","SPARQL 1.1"),("10","Tesauri con SKOS"),("11","SKOS"),("12","OntoLex-Lemon"),("13","RDF4J"),("14","GraphDB e LOV"),("15","Esercizi di reasoning"),("16","SHACL"),("17","Protégé e VocBench")]
# Pagine: i capitoli che continuano lo stesso argomento stanno in una pagina sola
PAGES=[("02-open-data",["02"],"Open Data",None),("03-web-semantico",["03"],"Web Semantico",None),("04-rdf-rdfs",["04"],"RDF e RDFS",None),
 ("05-07-owl",["05","07"],"OWL e OWL 2","Questa pagina riunisce i due deck su OWL. Il capitolo 05 presenta OWL 1: sottolinguaggi, descrizioni di classe, assiomi e caratteristiche delle proprietà. Il capitolo 07 presenta OWL 2, che è retrocompatibile e aggiunge zucchero sintattico e nuova espressività, soprattutto sulle proprietà. Si leggono in fila: ogni costrutto di OWL 2 parte da qualcosa che OWL 1 già aveva o non poteva dire."),
 ("06-linked-open-data",["06"],"Linked Open Data",None),
 ("08-09-sparql",["08","09"],"SPARQL e SPARQL 1.1","Questa pagina riunisce i due deck su SPARQL. Il capitolo 08 presenta il linguaggio di interrogazione: pattern di triple, filtri, OPTIONAL, UNION, ordinamento e le quattro forme di query. Il capitolo 09 presenta SPARQL 1.1, che aggiunge aggregazioni, subquery, negazione, property path e l'update dei dati. È la parte che serve per il secondo esercizio dello scritto."),
 ("10-11-skos",["10","11"],"SKOS e tesauri","Questa pagina riunisce i due deck su SKOS. Il capitolo 10 spiega che cosa sono i tesauri e come si costruiscono con SKOS; il capitolo 11 presenta il modello SKOS nel dettaglio: concetti, etichette, note, relazioni semantiche, schemi e mapping. Il primo dà il perché, il secondo il come."),
 ("12-ontolex-lemon",["12"],"OntoLex-Lemon",None),("13-rdf4j",["13"],"RDF4J",None),("14-graphdb-lov",["14"],"GraphDB e LOV",None),("15-esercizi-reasoning",["15"],"Esercizi di reasoning",None),("16-shacl",["16"],"SHACL",None),("17-protege-vocbench",["17"],"Protégé e VocBench",None)]
GROUPS=[("Le basi",["02-open-data","03-web-semantico"]),("Rappresentare la conoscenza",["04-rdf-rdfs","05-07-owl"]),("Pubblicare e interrogare i dati",["06-linked-open-data","08-09-sparql"]),("Vocabolari e lessici",["10-11-skos","12-ontolex-lemon"]),("Strumenti e pratica",["13-rdf4j","14-graphdb-lov","15-esercizi-reasoning","16-shacl","17-protege-vocbench"])]

head=S('part-head'); hot=S('part-hot')
LABS=[('class="lab"','sparql-lab.js'),('class="skoscheck"','skos-check.js'),('class="lab r4j"','rdf4j-sim.js'),('class="lab rank"','rank-sim.js'),('class="lab shacl"','shacl-quiz.js'),('class="lab giust"','giust.js'),('class="lab cc"','cc-chooser.js'),('class="lab cwa"','cwa.js'),('class="lab restr"','restr.js'),('class="lab venn"','venn.js'),('class="lab simple"','simple.js'),('class="lab lod"','lod.js'),('class="lab sx"','sparqlx.js')]
def page(title,body,pre,search=False):
    h=re.sub(r'<title>.*?</title>',f'<title>{html.escape(title)}</title>',head)
    extra=f'<script src="{pre}js/indice.js"></script>' if search else ''
    for k,js in LABS:
        if k in body: extra+=f'<script src="{pre}js/{js}"></script>'
    return f'<!DOCTYPE html>\n<html lang="it">\n<head>{h}<link rel="stylesheet" href="{pre}css/libro.css">\n</head>\n<body>\n{body}\n{extra}<script src="{pre}js/libro.js"></script>\n{hot}\n</body>\n</html>\n'
has=lambda n: os.path.exists(os.path.join(B,'src',f'cap-{n}.html'))
PAGES=[(f,[n for n in ns if has(n)],t,intro) for f,ns,t,intro in PAGES]
PAGES_AV=[pg for pg in PAGES if pg[1]]
PBY={pg[0]:pg for pg in PAGES_AV}
def plabel(pg):
    f,ns,t,_=pg; return (' + '.join(ns))+' · '+t
def secs(art):
    out=[]
    for m in re.finditer(r'<section class="sec" id="([^"]+)"><h3><span class="sl">([^<]*)</span>(.*?)</h3>(.*?)</section>',art,re.S):
        out.append((m.group(1),m.group(2),re.sub('<[^>]+>','',m.group(3)),m.group(4)))
    return out
ARTS={}
for f,ns,t,_ in PAGES_AV:
    for n in ns: ARTS[n]=S(f'cap-{n}.html')
def h2of(art): return re.sub('<[^>]+>','',re.search(r'<h2>(.*?)</h2>',art).group(1))
def drawer(cur,pre):
    cp='' if pre=='' else ''
    href=lambda f: (f'{f}.html' if pre else f'capitoli/{f}.html')
    home=f'{pre}index.html'
    o=[f'<aside id="menu" class="drawer" aria-label="Indice del libro"><div class="dhead"><a class="dhome" href="{home}">Knowledge Engineering</a><button type="button" class="dclose" aria-label="Chiudi il menu">✕</button></div>',
       f'<nav class="dlinks"><a href="{home}#indice">Indice</a><a href="{home}#esame">Esame</a><a href="{home}#cerca">Cerca</a><a href="{home}#glossario">Glossario</a></nav>']
    for g,fs in GROUPS:
        o.append(f'<div class="dgrp"><b class="dg">{html.escape(g)}</b>')
        for f in fs:
            if f not in PBY: continue
            pg=PBY[f]; ids=' '.join('cap-'+n for n in pg[1]); iscur=f==cur
            inner=''
            for n in pg[1]:
                art=ARTS[n]
                inner+=f'<li class="dch"><a href="{href(f)}#cap-{n}" data-cap="cap-{n}">{n} · {html.escape(h2of(art))}</a><ol>'+''.join(f'<li><a href="{href(f)}#{sid}">{html.escape(tt)}</a></li>' for sid,sl,tt,_ in secs(art))+'</ol></li>'
            o.append(f'<details class="dpage{" cur" if iscur else ""}"{" open" if iscur else ""}><summary data-cap="{ids}">{html.escape(plabel(pg))}</summary><ol>{inner}</ol></details>')
        o.append('</div>')
    o.append('</aside><div class="scrim" hidden></div>')
    return ''.join(o)
def topbar(cur,pre):
    title=html.escape(PBY[cur][2]) if cur else 'Indice'
    return (f'<header class="topbar"><button type="button" class="burger" aria-label="Apri l\'indice" aria-controls="menu" aria-expanded="false"><span></span><span></span><span></span></button>'
            f'<a class="home" href="{pre}index.html">Libro KE</a><span class="where">{title}</span>'
            f'<a class="tsearch" href="{pre}index.html#cerca">Cerca</a></header>'+drawer(cur,pre))
index=[]; toc=[]; tn=dict(CAPS)
for g,fs in GROUPS:
    gl_items=[]
    for f in fs:
        if f not in PBY: continue
        pg=PBY[f]; _,ns,t,intro=pg
        arts=[]; ptoc=[]
        for n in ns:
            art=ARTS[n]; ss=secs(art); h2=h2of(art)
            st='<span class="st ok">Completo</span>' if n in FULL else '<span class="st go">Versione breve</span>'
            items=''.join(f'<li><a href="capitoli/{f}.html#{sid}">{html.escape(tt)}</a> <span class="sl2">{html.escape(sl)}</span></li>' for sid,sl,tt,_ in ss)
            ptoc.append(f'<li data-cap="cap-{n}"><div class="tt"><a href="capitoli/{f}.html#cap-{n}">{n} · {html.escape(h2)}</a>{st}</div><ol>{items}</ol></li>')
            for sid,sl,tt,body in ss:
                index.append({"u":f"capitoli/{f}.html#{sid}","t":tt,"c":f"Cap. {n} · {sl}","x":re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',body)))})
            intoc='<nav class="intoc" aria-label="In questo capitolo"><b>In questo capitolo</b><ol>'+''.join(f'<li><a href="#{sid}">{html.escape(tt)}</a> <span class="sl2">{html.escape(sl)}</span></li>' for sid,sl,tt,_ in ss)+'</ol></nav>'
            art2=re.sub(r'(</p>)',r'\1'+intoc.replace('\\','\\\\'),art,count=1) if 'class="filo"' in art else art
            arts.append(art2)
        if len(ns)>1:
            gl_items.append(f'<li class="grp"><div class="tt"><a href="capitoli/{f}.html">{html.escape(t)}</a><span class="sl2">capitoli {" e ".join(ns)}, una pagina</span></div><ol class="toc sub">{"".join(ptoc)}</ol></li>')
            ptxt='<nav class="intoc" aria-label="In questa pagina"><b>In questa pagina</b><ol>'+''.join(f'<li><a href="#cap-{n}">Capitolo {n} · {html.escape(tn[n])}</a></li>' for n in ns)+'</ol></nav>'
            phead=f'<section class="band phead"><div class="wrap"><div class="text"><span class="num">Capitoli {" e ".join(ns)}</span><h2>{html.escape(t)}</h2><p>{html.escape(intro)}</p>{ptxt}</div></div></section>'
        else:
            gl_items.append(ptoc[0]); phead=''
        j=PAGES_AV.index(pg); prv=PAGES_AV[j-1] if j>0 else None; nxt=PAGES_AV[j+1] if j+1<len(PAGES_AV) else None
        pn='<nav class="pn band" aria-label="Pagine vicine"><div class="wrap pn">'+(f'<a href="{prv[0]}.html"><small>Pagina precedente</small>{html.escape(plabel(prv))}</a>' if prv else '<a href="../index.html"><small>Torna a</small>Indice</a>')+(f'<a href="{nxt[0]}.html" style="text-align:right"><small>Pagina successiva</small>{html.escape(plabel(nxt))}</a>' if nxt else '<a href="../index.html#indice" style="text-align:right"><small>Torna a</small>Indice</a>')+'</div></nav>'
        os.makedirs(os.path.join(O,'capitoli'),exist_ok=True)
        open(os.path.join(O,'capitoli',f'{f}.html'),'w',encoding='utf-8').write(page(f'{t} · Libro di Knowledge Engineering','<div class="layout">'+topbar(f,'../')+'<main class="content">'+phead+''.join(arts)+pn+'</main></div>','../'))
    toc.append(f'<li class="tgrp"><h3>{html.escape(g)}</h3><ol class="toc">{"".join(gl_items)}</ol></li>')
avail=[n for pg in PAGES_AV for n in pg[1]]
open(os.path.join(O,'js','indice.js'),'w',encoding='utf-8').write('window.KE_INDEX='+json.dumps(index,ensure_ascii=False)+';')
decks=json.loads(S('part-decks.js')); glo=json.loads(S('part-glo.js'))
mp=''.join(f'<div><b>{d[0]}</b><span>{d[1]}</span><span class="st {d[2]}">{d[3]}</span></div>' for d in decks)
esame=S('part-esame').replace('<div class="map" id="map"></div>',f'<div class="map">{mp}</div>')
gl=''.join(f'<dt>{html.escape(a)}</dt><dd>{html.escape(b)}</dd>' for a,b in glo)
tools=f'''<section class="band" id="cerca" aria-label="Cerca e avanzamento"><div class="wrap"><div class="tools">
<input id="q" type="search" placeholder="Cerca un concetto in tutto il libro, es. allValuesFrom" aria-label="Cerca nel libro">
<div class="prog"><div class="bar" aria-hidden="true"><i id="pbar" data-tot="{len(CAPS)}"></i></div><span id="ptxt" class="hint"></span></div></div>
<ul class="results" id="qres"></ul>
<p class="hint" style="margin-top:10px">Ogni capitolo segue le slide in ordine: il filo del discorso, la spiegazione di ogni slide collegata alle altre, il box "Da copiare" per gli appunti e le domande di verifica. Ciò che non viene dalle slide è segnato come <span class="add">Osservazione</span>. Il menu in alto a sinistra apre l'indice da ogni pagina.</p></div></section>'''
indice=f'<section id="indice" class="band exam"><div class="wrap"><h2>Indice</h2><ol class="tgrps">{"".join(toc)}</ol></div></section>'
glos=f'<section id="glossario" class="band"><div class="wrap"><h2>Glossario</h2><dl class="glo">{gl}</dl></div></section>'
foot='<footer class="band"><div class="wrap text"><p>Libro di studio costruito sulle slide del corso, deck per deck. Le parti segnate come <span class="add">Osservazione</span> non vengono dalle slide ma servono a chiarire. Il segno di "studiato" resta salvato solo in questo browser.</p></div></footer>'
open(os.path.join(O,'index.html'),'w',encoding='utf-8').write(page('Libro di Knowledge Engineering','<div class="layout">'+topbar(None,'')+'<main class="content">'+S('part-hero')+tools+indice+esame+glos+foot+'</main></div>','',search=True))
for old in [f for f in os.listdir(O) if f.endswith('.html') and f!='index.html']: os.remove(os.path.join(O,old))
print('built',avail,len(index))
