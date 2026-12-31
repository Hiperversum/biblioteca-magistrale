"""Formule DL leggibili: avvolge ogni formula nel testo in <span class="dl"> e i simboli in <i class="op">."""
import re
INF='⊑⊒≡⊓⊔∘∋'; PRE='∃∀¬≥≤'; ALL=INF+PRE+'⊥⊤⁻'
NAMES={'⊑':'è sottoclasse di (subClassOf)','⊒':'è superclasse di','≡':'equivale a (equivalentClass)','⊓':'e (intersectionOf)','⊔':'oppure (unionOf)','∘':'seguita da (catena di proprietà)',
'∃':'almeno un valore (someValuesFrom)','∀':'solo valori (allValuesFrom)','¬':'non (complementOf)','≥':'almeno n (minCardinality)','≤':'al più n (maxCardinality)','⊥':'classe vuota (owl:Nothing)','∋':'ha il valore (owl:hasValue)','⁻':'inversa (owl:inverseOf)','⊤':'tutto (owl:Thing)'}
TOK=re.compile(r"[^\s]+")
OKCH=re.compile(r"^[\w:.{}()\[\],≥≤=⊑⊒≡⊓⊔∘∋∃∀¬⊥⊤⁻…\"@'\-]+$")
def ops(f):
    return ''.join(f'<i class="op" title="{NAMES[c]}">{c}</i>' if c in NAMES else c for c in f)
PUN=',;:.'
def isop(w):
    w=w.rstrip(PUN);return bool(w) and any(c in w for c in ALL) and bool(OKCH.match(w))
def isid(w):
    w=w.rstrip(PUN)
    if not w or not OKCH.match(w) or w in ('e','o','a','i'):return False
    return bool(re.match(r"^[(\[{]*([A-Z]|\w*[a-z][A-Z]|[\w-]+:|[a-z]$|\d+$)",w) or re.search(r"[)}\]]$",w))
def wrap_text(t):
    if not any(c in t for c in ALL):return t
    toks=[(m.start(),m.end(),m.group()) for m in TOK.finditer(t)]
    out=[];last=0;i=0;n=len(toks)
    while i<n:
        if not isop(toks[i][2]):i+=1;continue
        # estendi in avanti su op/id, fermandoti dopo un token con punteggiatura finale
        a=i;b=i
        leftid=a>0 and isid(toks[a-1][2]) and toks[a-1][2][-1] not in PUN
        def infx(w):w=w.rstrip(PUN);return bool(w) and (w in INF or w[-1] in INF or w in('≥','≤','='))
        while b+1<n and not toks[b][2][-1] in PUN:
            nw=toks[b+1][2]
            if isop(nw) or isid(nw) or nw.rstrip(PUN)=='=':b+=1;continue
            if (leftid or any(re.search(r'[A-Za-z]',x[2]) for x in toks[a:b+1])) and infx(toks[b][2]) and OKCH.match(nw.rstrip(PUN)):b+=1;continue
            break
        # dopo l'ultimo operatore tieni solo ciò che serve
        lastop=max(k for k in range(a,b+1) if isop(toks[k][2]) or toks[k][2].rstrip(PUN)=='=')
        w=toks[lastop][2].rstrip(PUN)
        keep=0
        if w in INF or w[-1] in INF:keep=1
        if w in ('≥','≤','='):keep=2
        b=min(b,lastop+keep)
        # prima del primo operatore: un identificatore se l'operatore è infisso
        w0=toks[a][2]
        if w0[0] in INF and a>0 and isid(toks[a-1][2]) and toks[a-1][2][-1] not in PUN:a-=1
        seg_toks=[x[2] for x in toks[a:b+1]]
        fs,fe=toks[a][0],toks[b][1];seg=t[fs:fe]
        mm=re.search(r'[,;:.]+$',seg)
        if mm:fe-=len(mm.group());seg=t[fs:fe]
        while seg.count(')')>seg.count('(') and seg.endswith(')'):fe-=1;seg=t[fs:fe]
        while seg.count('(')>seg.count(')') and seg.startswith('('):fs+=1;seg=t[fs:fe]
        while seg.count('}')>seg.count('{') and seg.endswith('}'):fe-=1;seg=t[fs:fe]
        while seg.count('{')>seg.count('}') and seg.startswith('{'):fs+=1;seg=t[fs:fe]
        st=seg.strip()
        bare=all(x.rstrip(PUN) in NAMES for x in seg_toks) or st[-1] in INF or st[0] in INF
        opsin=set(c for c in seg if c in ALL)
        if opsin<=set('≥≤') and not re.search(r'[A-Za-z]{2,}',seg):
            i=b+1;continue
        out.append(t[last:fs])
        out.append(ops(seg) if bare else f'<span class="dl" tabindex="0">{ops(seg)}</span>')
        last=fe;i=b+1
    out.append(t[last:]);return ''.join(out)
PROT=re.compile(r'<(pre|code|svg|script|style|textarea|title)\b.*?</\1>|<[^>]+>',re.S)
def dlwrap(h):
    out=[];last=0
    for m in PROT.finditer(h):
        out.append(wrap_text(h[last:m.start()]));out.append(m.group());last=m.end()
    out.append(wrap_text(h[last:]));return ''.join(out)
if __name__=='__main__':
    for x in ["cioè in DL Director ≡ Person ⊓ ∃headOf.Program (capitolo 05). Le","In DL: <b>∀hasParent.Human</b>. Att","w : ¬(∃y.{z}), con","FrontDoor ⊓ RearDoor ⊑ ⊥, FrontDoor","MadreDiDueFiglie ≡ Female ⊓ ≥ 2 hasChild.Female","skosxl:prefLabel ∘ skosxl:literalForm ⊑ skos:prefLabel <span>","(I simboli ⊑, ⊓ e ∀ saranno","il simbolo ≡ della slide","l'assioma <b>C ⊑ A ⊓ ∀p.B</b>. Da"]:
        print(dlwrap(x).replace('<i class="op" title=','<').replace('</i>',''))
