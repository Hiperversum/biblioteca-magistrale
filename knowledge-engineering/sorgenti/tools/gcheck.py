"""Controllo automatico delle sovrapposizioni negli schemi <!--G ... G-->."""
import re,json,math,sys,glob,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import graph
def geom(spec):
    graph.CW=9.8 if spec.get('theme')=='hero' else 8.2
    N={n['id']:n for n in spec['nodes']};boxes={}
    for n in spec['nodes']:
        hw,hh=graph.size(n);boxes[n['id']]=(n['x']-hw,n['y']-hh,n['x']+hw,n['y']+hh)
    edges=[];labels=[]
    for i,e in enumerate(spec['edges']):
        a,b=N[e['f']],N[e['t']];ca,cb=(a['x'],a['y']),(b['x'],b['y'])
        if e['f']==e['t']:
            hw,hh=graph.size(a);x,y=ca;s=-1 if e.get('loop','up')=='up' else 1
            pts=[(x+dx,y+s*(hh+dy)) for dx,dy in [(-14,0),(-30,30),(0,46),(30,30),(14,0)]];lx,ly=x,y+s*(hh+48)
        else:
            c=e.get('c',0);mx,my=(ca[0]+cb[0])/2,(ca[1]+cb[1])/2;dx,dy=cb[0]-ca[0],cb[1]-ca[1];L=math.hypot(dx,dy) or 1;nx,ny=-dy/L,dx/L
            ctrl=(mx+nx*c*2,my+ny*c*2);ha,hb=graph.size(a),graph.size(b)
            p1=graph.edge_pt(ca,*ha,*(ctrl if c else cb),a.get('k','iri'));p2=graph.edge_pt(cb,*hb,*(ctrl if c else ca),b.get('k','iri'))
            pts=[((1-t)**2*p1[0]+2*(1-t)*t*ctrl[0]+t*t*p2[0],(1-t)**2*p1[1]+2*(1-t)*t*ctrl[1]+t*t*p2[1]) if c else (p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t) for t in [k/40 for k in range(41)]]
            lx,ly=(mx+nx*c,my+ny*c) if c else (mx,my)
        lx+=e.get('lx',0);ly+=e.get('ly',0)
        edges.append((i,e,pts))
        if e.get('l'):w=len(e['l'])*7.4+12;labels.append((i,e,(lx-w/2,ly-11,lx+w/2,ly+11)))
    return N,boxes,edges,labels
def ov(r,s,m=0):return r[0]<s[2]-m and s[0]<r[2]-m and r[1]<s[3]-m and s[1]<r[3]-m
def inside(p,r,m=0):return r[0]+m<p[0]<r[2]-m and r[1]+m<p[1]<r[3]-m
def check(spec):
    N,boxes,edges,labels=geom(spec);W,H=spec.get('w',600),spec.get('h',260);P=[]
    ids=list(boxes)
    for k,a in enumerate(ids):
        r=boxes[a]
        if r[0]<0 or r[1]<0 or r[2]>W or r[3]>H:P.append(f'nodo {a} fuori dal disegno')
        for b in ids[k+1:]:
            if ov(r,boxes[b],-4):P.append(f'nodi {a} e {b} sovrapposti')
    for i,e,r in labels:
        if r[0]<0 or r[2]>W or r[1]<0 or r[3]>H:P.append(f'etichetta "{e["l"]}" fuori')
        for a,b in boxes.items():
            if ov(r,b,-5):P.append(f'etichetta "{e["l"]}" sopra il nodo {a}')
        for j,e2,pts in edges:
            if j==i:continue
            if any(inside(p,r,-5) for p in pts):P.append(f'etichetta "{e["l"]}" attraversata dall\'arco {e2["f"]}→{e2["t"]}')
    for k,(i,e,r) in enumerate(labels):
        for j,e2,r2 in labels[k+1:]:
            if ov(r,r2,-2):P.append(f'etichette "{e["l"]}" e "{e2["l"]}" sovrapposte')
    for i,e,pts in edges:
        for a,b in boxes.items():
            if a in (e['f'],e['t']):continue
            if any(inside(p,b,-3) for p in pts):P.append(f'arco {e["f"]}→{e["t"]} passa sul nodo {a}')
    return P
if __name__=='__main__':
    tot=0
    for f in sorted(glob.glob(sys.argv[1] if len(sys.argv)>1 else 'src/*.html')):
        s=open(f).read()
        for gi,m in enumerate(re.finditer(r'<!--G(.*?)G-->',s,re.S)):
            spec=json.loads(m.group(1));P=check(spec)
            if P:tot+=1;print(f'== {os.path.basename(f)} #{gi} ({spec.get("cap","")[:60]})');[print('   ',p) for p in sorted(set(P))]
    print('grafi con problemi:',tot)
