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
S=lambda n: graphs(open(os.path.join(B,'src',n),encoding='utf-8').read())
FULL=set(json.load(open(os.path.join(B,'src','full.json'))))
CAPS=[("02","Open Data"),("03","Web Semantico"),("04","RDF e RDFS"),("05","OWL"),("06","Linked Open Data"),("07","OWL 2"),("08","SPARQL"),("09","SPARQL 1.1"),("10","Tesauri con SKOS"),("11","SKOS"),("12","OntoLex-Lemon"),("13","RDF4J"),("14","GraphDB e LOV"),("15","Esercizi di reasoning"),("16","SHACL"),("17","Protégé e VocBench")]
head=S('part-head'); hot=S('part-hot')
def page(title,body,search=False):
    h=re.sub(r'<title>.*?</title>',f'<title>{html.escape(title)}</title>',head)
    extra='<script src="js/indice.js"></script>' if search else ''
    if 'class="lab"' in body: extra+='<script src="js/sparql-lab.js"></script>'
    if 'class="skoscheck"' in body: extra+='<script src="js/skos-check.js"></script>'
    if 'class="lab r4j"' in body: extra+='<script src="js/rdf4j-sim.js"></script>'
    if 'class="lab rank"' in body: extra+='<script src="js/rank-sim.js"></script>'
    if 'class="lab shacl"' in body: extra+='<script src="js/shacl-quiz.js"></script>'
    if 'class="lab giust"' in body: extra+='<script src="js/giust.js"></script>'
    return f'<!DOCTYPE html>\n<html lang="it">\n<head>{h}<link rel="stylesheet" href="css/libro.css">\n</head>\n<body>\n{body}\n{extra}<script src="js/libro.js"></script>\n{hot}\n</body>\n</html>\n'
# Pagine: i capitoli che continuano lo stesso argomento stanno in una pagina sola
PAGES=[("cap-02",["02"],"Open Data",None),("cap-03",["03"],"Web Semantico",None),("cap-04",["04"],"RDF e RDFS",None),
 ("owl",["05","07"],"OWL e OWL 2","Questa pagina riunisce i due deck su OWL. Il capitolo 05 presenta OWL 1: sottolinguaggi, descrizioni di classe, assiomi e caratteristiche delle proprietà. Il capitolo 07 presenta OWL 2, che è retrocompatibile e aggiunge zucchero sintattico e nuova espressività, soprattutto sulle proprietà. Si leggono in fila: ogni costrutto di OWL 2 parte da qualcosa che OWL 1 già aveva o non poteva dire."),
 ("cap-06",["06"],"Linked Open Data",None),
 ("sparql",["08","09"],"SPARQL e SPARQL 1.1","Questa pagina riunisce i due deck su SPARQL. Il capitolo 08 presenta il linguaggio di interrogazione: pattern di triple, filtri, OPTIONAL, UNION, ordinamento e le quattro forme di query. Il capitolo 09 presenta SPARQL 1.1, che aggiunge aggregazioni, subquery, negazione, property path e l'update dei dati. È la parte che serve per il secondo esercizio dello scritto."),
 ("skos",["10","11"],"SKOS e tesauri","Questa pagina riunisce i due deck su SKOS. Il capitolo 10 spiega che cosa sono i tesauri e come si costruiscono con SKOS; il capitolo 11 presenta il modello SKOS nel dettaglio: concetti, etichette, note, relazioni semantiche, schemi e mapping. Il primo dà il perché, il secondo il come."),
 ("cap-12",["12"],"OntoLex-Lemon",None),("cap-13",["13"],"RDF4J",None),("cap-14",["14"],"GraphDB e LOV",None),("cap-15",["15"],"Esercizi di reasoning",None),("cap-16",["16"],"SHACL",None),("cap-17",["17"],"Protégé e VocBench",None)]
has=lambda n: os.path.exists(os.path.join(B,'src',f'cap-{n}.html'))
PAGES=[(f,[n for n in ns if has(n)],t,intro) for f,ns,t,intro in PAGES]
PAGES_AV=[pg for pg in PAGES if pg[1]]
def plabel(pg):
    f,ns,t,_=pg; return (' + '.join(ns))+' '+t
def topbar(cur=None):
    links=['<a class="home" href="index.html">Libro KE</a>','<a href="index.html#indice">Indice</a>','<a href="index.html#esame">Esame</a>']
    for pg in PAGES_AV:
        f,ns,t,_=pg; ids=' '.join('cap-'+n for n in ns)
        links.append(f'<a href="{f}.html" data-cap="{ids}"{" class=\"cur\"" if f==cur else ""}>{html.escape(plabel(pg))}</a>')
    links.append('<a href="index.html#glossario">Glossario</a>')
    return '<nav class="topbar" aria-label="Capitoli"><div class="row scroll">'+''.join(links)+'</div></nav>'
def secs(art):
    out=[]
    for m in re.finditer(r'<section class="sec" id="([^"]+)"><h3><span class="sl">([^<]*)</span>(.*?)</h3>(.*?)</section>',art,re.S):
        out.append((m.group(1),m.group(2),re.sub('<[^>]+>','',m.group(3)),m.group(4)))
    return out
index=[]; toc=[]; tn=dict(CAPS)
for pi,pg in enumerate(PAGES):
    f,ns,t,intro=pg
    if not ns:
        n=f.split('-')[1]
        toc.append(f'<li><div class="tt"><span class="sl2">Capitolo {n}</span><span style="font-family:Literata,serif;font-size:21px;font-weight:700;color:var(--mute)">{t}</span><span class="st no">Da studiare</span></div></li>'); continue
    arts=[]; ptoc=[]
    for n in ns:
        art=S(f'cap-{n}.html'); ss=secs(art)
        h2=re.sub('<[^>]+>','',re.search(r'<h2>(.*?)</h2>',art).group(1))
        st='<span class="st ok">Completo</span>' if n in FULL else '<span class="st go">Versione breve, in riscrittura</span>'
        items=''.join(f'<li><a href="{f}.html#{sid}">{html.escape(tt)}</a> <span class="sl2">{html.escape(sl)}</span></li>' for sid,sl,tt,_ in ss)
        ptoc.append(f'<li data-cap="cap-{n}"><div class="tt"><a href="{f}.html#cap-{n}">{n} · {html.escape(h2)}</a>{st}</div><ol>{items}</ol></li>')
        for sid,sl,tt,body in ss:
            index.append({"u":f"{f}.html#{sid}","t":tt,"c":f"Cap. {n} · {sl}","x":re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',body)))})
        intoc='<nav class="intoc" aria-label="In questo capitolo"><b>In questo capitolo</b><ol>'+''.join(f'<li><a href="#{sid}">{html.escape(tt)}</a> <span class="sl2">{html.escape(sl)}</span></li>' for sid,sl,tt,_ in ss)+'</ol></nav>'
        art2=re.sub(r'(</p>)',r'\1'+intoc.replace('\\','\\\\'),art,count=1) if 'class="filo"' in art else art
        if n not in FULL:
            art2=art2.replace(intoc,intoc+'<p class="note">Questo capitolo è ancora nella versione breve. Lo sto riscrivendo in versione completa, slide per slide, come il capitolo 02.</p>',1)
        arts.append(art2)
    if len(ns)>1:
        toc.append(f'<li class="grp"><div class="tt"><a href="{f}.html">Pagina · {html.escape(t)}</a><span class="sl2">capitoli {" e ".join(ns)}</span></div><ol class="toc sub">{"".join(ptoc)}</ol></li>')
        ptxt='<nav class="intoc" aria-label="In questa pagina"><b>In questa pagina</b><ol>'+''.join(f'<li><a href="#cap-{n}">Capitolo {n} · {html.escape(tn[n])}</a></li>' for n in ns)+'</ol></nav>'
        phead=f'<section class="band phead"><div class="wrap"><div class="text"><span class="num">Capitoli {" e ".join(ns)}</span><h2>{html.escape(t)}</h2><p>{html.escape(intro)}</p>{ptxt}</div></div></section>'
    else:
        toc.append(ptoc[0]); phead=''
    j=PAGES_AV.index(pg); prv=PAGES_AV[j-1] if j>0 else None; nxt=PAGES_AV[j+1] if j+1<len(PAGES_AV) else None
    pn='<nav class="pn band" aria-label="Pagine vicine"><div class="wrap pn">'+(f'<a href="{prv[0]}.html"><small>Pagina precedente</small>{html.escape(plabel(prv))}</a>' if prv else '<a href="index.html"><small>Torna a</small>Indice</a>')+(f'<a href="{nxt[0]}.html" style="text-align:right"><small>Pagina successiva</small>{html.escape(plabel(nxt))}</a>' if nxt else '<a href="index.html#indice" style="text-align:right"><small>Torna a</small>Indice</a>')+'</div></nav>'
    open(os.path.join(B,f'{f}.html'),'w',encoding='utf-8').write(page(f'{t} · Libro di Knowledge Engineering',topbar(f)+phead+''.join(arts)+pn))
avail=[n for pg in PAGES_AV for n in pg[1]]
open(os.path.join(B,'js','indice.js'),'w',encoding='utf-8').write('window.KE_INDEX='+json.dumps(index,ensure_ascii=False)+';')
decks=json.loads(S('part-decks.js')); glo=json.loads(S('part-glo.js'))
mp=''.join(f'<div><b>{d[0]}</b><span>{d[1]}</span><span class="st {d[2]}">{d[3]}</span></div>' for d in decks)
esame=S('part-esame').replace('<div class="map" id="map"></div>',f'<div class="map">{mp}</div>')
gl=''.join(f'<dt>{html.escape(a)}</dt><dd>{html.escape(b)}</dd>' for a,b in glo)
tools=f'''<section class="band" id="cerca" aria-label="Cerca e avanzamento"><div class="wrap"><div class="tools">
<input id="q" type="search" placeholder="Cerca un concetto in tutto il libro, es. allValuesFrom" aria-label="Cerca nel libro">
<div class="prog"><div class="bar" aria-hidden="true"><i id="pbar" data-tot="{len(CAPS)}"></i></div><span id="ptxt" class="hint"></span></div></div>
<ul class="results" id="qres"></ul>
<p class="hint" style="margin-top:10px">Ogni capitolo segue le slide in ordine: il filo del discorso, la spiegazione di ogni slide collegata alle altre, il box "Da copiare" per gli appunti e le domande di verifica. Ciò che non viene dalle slide è segnato con <span class="add">aggiunta</span>.</p></div></section>'''
indice=f'<section id="indice" class="band exam"><div class="wrap"><h2>Indice</h2><ol class="toc">{"".join(toc)}</ol></div></section>'
glos=f'<section id="glossario" class="band"><div class="wrap"><h2>Glossario</h2><dl class="glo">{gl}</dl></div></section>'
foot='<footer class="band"><div class="wrap text"><p>Libro di studio costruito sulle slide del corso, deck per deck. Le parti segnate come <span class="add">aggiunta</span> non vengono dalle slide ma servono a chiarire. Il segno di "studiato" resta salvato solo in questo browser.</p></div></footer>'
open(os.path.join(B,'index.html'),'w',encoding='utf-8').write(page('Libro di Knowledge Engineering',S('part-hero')+topbar()+tools+indice+esame+glos+foot,search=True))
print('built',avail,len(index))
