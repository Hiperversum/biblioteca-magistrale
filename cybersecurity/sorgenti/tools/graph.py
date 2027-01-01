import json, math, html
CW=8.2  # approx char width at 15px
def size(n):
    t=n['t']; k=n.get('k','iri')
    if k=='bn': return (18,18) if not t else (max(22,len(t)*CW/2+10),18)
    w=max(len(t)*CW+28,48); return (w/2,17)
def edge_pt(c,hw,hh,tx,ty,k):
    dx,dy=tx-c[0],ty-c[1]
    if dx==0 and dy==0: return c
    if k=='bn':
        d=math.hypot(dx,dy); r=hh; return (c[0]+dx/d*r,c[1]+dy/d*r)
    t=min(hw/abs(dx) if dx else 1e9, hh/abs(dy) if dy else 1e9)
    return (c[0]+dx*t,c[1]+dy*t)
def render(spec, uid):
    global CW
    CW=9.8 if spec.get('theme')=='hero' else 8.2
    W,H=spec.get('w',600),spec.get('h',260); hero=spec.get('theme')=='hero'
    N={n['id']:n for n in spec['nodes']}
    out=[f'<svg class="gsvg{" hero" if hero else ""}" viewBox="0 0 {W} {H}"{"" if hero else f' style="max-width:{round(W*1.25)}px"'} role="img" aria-label="{html.escape(spec.get("alt",spec.get("cap","Grafo")))}">',
         f'<defs><marker id="a{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker>'
         f'<marker id="b{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahi"/></marker></defs>']
    for g in spec.get('groups',[]):
        out.append(f'<g class="grp"><rect x="{g["x"]}" y="{g["y"]}" width="{g["w"]}" height="{g["h"]}" rx="12"/><text x="{g["x"]+12}" y="{g["y"]+20}">{html.escape(g["l"])}</text></g>')
    labels=[]; arrows=[]
    def arrow(tip,frm,inf,ds):
        dx,dy=tip[0]-frm[0],tip[1]-frm[1]; L=math.hypot(dx,dy) or 1; ux,uy=dx/L,dy/L
        bx,by=tip[0]-ux*13,tip[1]-uy*13; px,py=-uy*5.5,ux*5.5
        arrows.append(f'<path class="arr{" inf" if inf else ""}"{ds} d="M{tip[0]:.1f} {tip[1]:.1f}L{bx+px:.1f} {by+py:.1f}L{bx-px:.1f} {by-py:.1f}z"/>')
    for e in spec['edges']:
        a,b=N[e['f']],N[e['t']]; ca,cb=(a['x'],a['y']),(b['x'],b['y'])
        inf=e.get('inf') or ('s' in e); cls='edge inf' if inf else 'edge'; mk=f'b{uid}' if inf else f'a{uid}'
        ds=f' data-s="{e["s"]}"' if 's' in e else ''
        if 'h' in e: ds+=f' data-h="{e["h"]}"'
        if e['f']==e['t']:
            hw,hh=size(a); x,y=ca; up=e.get('loop','up')
            if up=='up':
                d=f'M{x-14:.1f} {y-hh:.1f} C{x-46:.1f} {y-hh-62:.1f} {x+46:.1f} {y-hh-62:.1f} {x+14:.1f} {y-hh:.1f}'; lx,ly=x,y-hh-48; arrow((x+14,y-hh),(x+30,y-hh-31),inf,ds)
            else:
                d=f'M{x-14:.1f} {y+hh:.1f} C{x-46:.1f} {y+hh+62:.1f} {x+46:.1f} {y+hh+62:.1f} {x+14:.1f} {y+hh:.1f}'; lx,ly=x,y+hh+48; arrow((x+14,y+hh),(x+30,y+hh+31),inf,ds)
            lx+=e.get('lx',0); ly+=e.get('ly',0)
            out.append(f'<path class="{cls}"{ds} d="{d}"/>')
            if e.get('l'): labels.append((lx,ly,e['l'],inf,ds))
            continue
        c=e.get('c',0); mx,my=(ca[0]+cb[0])/2,(ca[1]+cb[1])/2
        dx,dy=cb[0]-ca[0],cb[1]-ca[1]; L=math.hypot(dx,dy) or 1; nx,ny=-dy/L,dx/L
        ctrl=(mx+nx*c*2,my+ny*c*2)
        ha,hb=size(a),size(b)
        p1=edge_pt(ca,*ha,*(ctrl if c else cb),a.get('k','iri')); p2=edge_pt(cb,*hb,*(ctrl if c else ca),b.get('k','iri'))
        if c: d=f'M{p1[0]:.1f} {p1[1]:.1f} Q{ctrl[0]:.1f} {ctrl[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'; lx,ly=mx+nx*c,my+ny*c
        else: d=f'M{p1[0]:.1f} {p1[1]:.1f} L{p2[0]:.1f} {p2[1]:.1f}'; lx,ly=mx,my
        lx+=e.get('lx',0); ly+=e.get('ly',0)
        out.append(f'<path class="{cls}"{ds} d="{d}"/>')
        arrow(p2,ctrl if c else p1,inf,ds)
        if e.get('l'): labels.append((lx,ly,e['l'],inf,ds))
    for n in spec['nodes']:
        k=n.get('k','iri'); hw,hh=size(n); x,y=n['x'],n['y']; t=html.escape(n['t'])
        dh=f' data-h="{n["h"]}"' if 'h' in n else ''
        if k=='bn':
            out.append(f'<g class="node bn"{dh}><ellipse cx="{x}" cy="{y}" rx="{hw}" ry="{hh}"/><text x="{x}" y="{y+5}">{t}</text></g>')
        else:
            rx=3 if k=='lit' else hh
            out.append(f'<g class="node {k}"{dh}><rect x="{x-hw:.1f}" y="{y-hh}" width="{2*hw:.1f}" height="{2*hh}" rx="{rx}"/><text x="{x}" y="{y+5}">{t}</text></g>')
    for lx,ly,l,inf,ds in labels:
        w=len(l)*7.4+12
        out.append(f'<g class="elab{" inf" if inf else ""}"{ds}><rect x="{lx-w/2:.1f}" y="{ly-11}" width="{w:.1f}" height="22" rx="5"/><text x="{lx:.1f}" y="{ly+4.5:.1f}">{html.escape(l)}</text></g>')
    out.extend(arrows)
    out.append('</svg>')
    svg=''.join(out)
    if hero: return svg
    has_inf=any(e.get('inf') or 's' in e for e in spec['edges'])
    nst=max([e['s'] for e in spec['edges'] if 's' in e]+[x['h'] for x in spec['edges']+spec['nodes'] if 'h' in x]+[spec.get('nsteps',0)])
    if nst:
        st=spec.get('steps',[])
        msgs=html.escape(json.dumps(st,ensure_ascii=False))
        btn=f'<button class="stepbtn" type="button" data-n="{nst}" data-msgs="{msgs}">Guarda passo per passo</button><span class="gstep" aria-live="polite">{html.escape(spec.get("start","Schema completo. Il pulsante lo ricostruisce un passo alla volta."))}</span>'
    else:
        btn=f'<button class="infbtn" type="button" aria-pressed="false">Mostra le inferenze</button>' if has_inf else ''
    leg=spec.get('legend', True)
    legend='<span class="glegend"><i class="li iri"></i>risorsa (IRI) <i class="li lit"></i>letterale <i class="li bn"></i>blank node'+(' <i class="li inf"></i>tripla inferita' if has_inf else '')+'</span>' if leg else ''
    cap=f'<figcaption>{spec.get("cap","")}{(" "+legend) if legend else ""}</figcaption>'
    return f'<figure class="gfig">{svg}<div class="gbar">{btn}</div>{cap}</figure>'
