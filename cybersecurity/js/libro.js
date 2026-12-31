{
const KEY='cyber-libro-studiati';
let done=[];try{done=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){done=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};
for(const b of document.querySelectorAll('input.done')){
  b.checked=done.includes(b.dataset.id);
  b.addEventListener('change',()=>{done=done.filter(x=>x!==b.dataset.id);if(b.checked)done.push(b.dataset.id);save();paint()});
}
const paint=()=>{
  for(const el of document.querySelectorAll('[data-cap]'))el.classList.toggle('isdone',el.dataset.cap.split(' ').every(x=>done.includes(x)));
  const bar=document.getElementById('pbar'),txt=document.getElementById('ptxt');
  if(bar){const tot=+bar.dataset.tot||1,n=done.length;bar.style.width=Math.min(100,n/tot*100)+'%';txt.textContent=n+' di '+tot+' capitoli segnati come studiati'}
};
paint();
for(const btn of document.querySelectorAll('.cp')){
  btn.addEventListener('click',async()=>{
    const t=btn.closest('.syn').querySelector('.syntxt').innerText.trim();
    try{await navigator.clipboard.writeText(t);btn.textContent='Copiato'}catch(e){btn.textContent='Seleziona e copia'}
    setTimeout(()=>btn.textContent='Copia',1800);
  });
}
const q=document.getElementById('q');
if(q&&window.CY_INDEX){
  const out=document.getElementById('qres'),esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  q.addEventListener('input',()=>{
    const s=q.value.trim().toLowerCase();
    if(s.length<2){out.innerHTML='';return}
    const hits=CY_INDEX.filter(r=>(r.t+' '+r.x).toLowerCase().includes(s)).slice(0,40);
    out.innerHTML=hits.length?hits.map(r=>`<li><a href="${r.u}">${esc(r.t)}</a> <small>${esc(r.c)}</small></li>`).join(''):'<li>Nessun risultato.</li>';
  });
}
}
for(const b of document.querySelectorAll('.infbtn')){
  b.addEventListener('click',()=>{const f=b.closest('.gfig'),on=!f.classList.contains('showinf');f.classList.toggle('showinf',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Nascondi le inferenze':'Mostra le inferenze'});
}

for(const b of document.querySelectorAll('.stepbtn')){
  const f=b.closest('.gfig'),n=+b.dataset.n,msgs=JSON.parse(b.dataset.msgs||'[]'),st=f.querySelector('.gstep'),start=st?st.textContent:'';let k=0;
  const show=()=>{for(const el of f.querySelectorAll('[data-s]'))el.classList.toggle('on',!k||+el.dataset.s<=k);for(const el of f.querySelectorAll('[data-h]'))el.classList.toggle('hl',k>0&&+el.dataset.h<=k);
    if(st)st.textContent=k?(msgs[k-1]||('Passo '+k)):start;b.textContent=!k?'Guarda passo per passo':k>=n?'Mostra tutto':'Passo '+(k+1)+' di '+n};
  b.addEventListener('click',()=>{k=k>=n?0:k+1;show()});show();
}

/* menu ad hamburger (sovrapposto a ogni larghezza), indice della pagina e avanzamento */
(function(){
const b=document.body,burger=document.querySelector('.burger'),dr=document.getElementById('menu'),scrim=document.querySelector('.scrim');if(!burger||!dr)return;
const find=dr.querySelector('.dfind input');let last=null;
const open=()=>{last=document.activeElement;dr.hidden=false;scrim.hidden=false;requestAnimationFrame(()=>b.classList.add('menu-open'));burger.setAttribute('aria-expanded','true');
  const c=dr.querySelector('.dp.cur');if(c)c.scrollIntoView({block:'center'});setTimeout(()=>{(matchMedia('(pointer:fine)').matches&&find?find:dr.querySelector('.dclose')).focus({preventScroll:true})},60)};
const close=()=>{b.classList.remove('menu-open');burger.setAttribute('aria-expanded','false');scrim.hidden=true;setTimeout(()=>{if(!b.classList.contains('menu-open'))dr.hidden=true},230);if(last&&last.focus)last.focus({preventScroll:true})};
burger.addEventListener('click',()=>b.classList.contains('menu-open')?close():open());
dr.querySelector('.dclose').addEventListener('click',close);scrim.addEventListener('click',close);
addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu-open'))close();if(e.key==='m'&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){b.classList.contains('menu-open')?close():open()}});
dr.addEventListener('click',e=>{const x=e.target.closest('.dexp');if(x){const ol=x.closest('.dp').querySelector('.dsec'),on=x.getAttribute('aria-expanded')!=='true';x.setAttribute('aria-expanded',on);ol.hidden=!on;return}
  const a=e.target.closest('a');if(a&&a.pathname===location.pathname&&a.hash)close()});
if(find)find.addEventListener('input',()=>{const q=find.value.trim().toLowerCase();let any=false;
  dr.querySelectorAll('.dp').forEach(p=>{const t=p.querySelector('.dpl').textContent.toLowerCase(),secs=[...p.querySelectorAll('.dsec li:not(.dsub)')];let hit=false;
    secs.forEach(li=>{const m=!q||li.textContent.toLowerCase().includes(q);li.hidden=!m&&!t.includes(q);if(q&&m)hit=true});
    const show=!q||t.includes(q)||hit;p.hidden=!show;if(show)any=true;
    const ol=p.querySelector('.dsec'),x=p.querySelector('.dexp');if(q){ol.hidden=!hit;x.setAttribute('aria-expanded',hit)}else{const c=p.classList.contains('cur');ol.hidden=!c;x.setAttribute('aria-expanded',c);secs.forEach(li=>li.hidden=false)}});
  dr.querySelectorAll('.dgrp').forEach(g=>g.hidden=![...g.querySelectorAll('.dp')].some(p=>!p.hidden));dr.querySelector('.dnone').hidden=any});
/* indice della pagina (a destra sugli schermi larghi) ed evidenziazione del paragrafo corrente */
const otp=document.querySelector('.otp');if(otp)b.classList.add('has-otp');
const groups=[...(otp?otp.querySelectorAll('a'):[]),...dr.querySelectorAll('.dp.cur .dsec a')];
const by=new Map();groups.forEach(a=>{const id=a.hash.slice(1);if(!by.has(id))by.set(id,[]);by.get(id).push(a)});
const mark=id=>{groups.forEach(a=>a.classList.remove('here'));(by.get(id)||[]).forEach(a=>{a.classList.add('here');const box=a.closest('.otp');if(box){const r=a.getBoundingClientRect(),R=box.getBoundingClientRect();if(r.top<R.top+30||r.bottom>R.bottom-10)box.scrollTop+=r.top-R.top-R.height/3}})};
if('IntersectionObserver' in window&&by.size){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)mark(e.target.id)},{rootMargin:'-15% 0px -75% 0px'});for(const id of by.keys()){const el=document.getElementById(id);if(el)io.observe(el)}}
/* barra di avanzamento della lettura */
const pr=document.querySelector('.tprog');if(pr){const u=()=>{const h=document.documentElement,m=h.scrollHeight-h.clientHeight;pr.style.transform='scaleX('+(m>0?Math.min(1,h.scrollTop/m):0)+')'};addEventListener('scroll',u,{passive:true});u()}
})();

/* schede (tabs): <div class="tabs"><div class="tabbar"><button>..</button></div><div class="tabpanel">..</div>...</div> */
for(const t of document.querySelectorAll('.tabs')){
  const bs=[...t.querySelectorAll(':scope > .tabbar > button')],ps=[...t.querySelectorAll(':scope > .tabpanel')];
  bs.forEach((b,i)=>{b.setAttribute('role','tab');b.setAttribute('type','button');b.addEventListener('click',()=>show(i))});
  const show=i=>{bs.forEach((b,j)=>b.setAttribute('aria-selected',j===i));ps.forEach((p,j)=>p.hidden=j!==i)};
  show(+(t.dataset.start||0));
}

/* schemi cliccabili: .pick con elementi [data-p] e .pickout con .pinfo[data-p] */
for(const pk of document.querySelectorAll('.pick')){
  pk.addEventListener('click',ev=>{const b=ev.target.closest('[data-p]');if(!b||b.classList.contains('pinfo'))return;
    for(const x of pk.querySelectorAll('[data-p].on'))x.classList.remove('on');b.classList.add('on');
    for(const x of pk.querySelectorAll('.pinfo'))x.hidden=x.dataset.p!==b.dataset.p;});
  const t=pk.querySelector('.fasibtn'),s=pk.querySelector('.stk'),lg=pk.querySelector('.fasileg');
  if(t&&s)t.addEventListener('click',()=>{const on=s.classList.toggle('fasi');t.setAttribute('aria-pressed',on);t.textContent=on?'Nascondi le fasi':'Mostra le fasi della slide';if(lg)lg.hidden=!on;});
}

/* parole del glossario: clic per la definizione */
(function(){const G=window.CY_GLO;if(!G)return;let pop=null;const pre=document.body.dataset.pre||'';
const shut=()=>{if(pop){pop.remove();pop=null}};
document.addEventListener('click',e=>{const b=e.target.closest('.gt');if(!b){if(!e.target.closest('.gpop'))shut();return}
 const g=G[+b.dataset.g];shut();pop=document.createElement('div');pop.className='gpop';pop.setAttribute('role','note');
 const t=document.createElement('b');t.textContent=g[0];const d=document.createElement('span');d.textContent=g[1]+' ';const a=document.createElement('a');a.href=pre+g[2];a.textContent=g[3];
 pop.append(t,d,document.createElement('br'),a);document.body.append(pop);
 const r=b.getBoundingClientRect(),w=pop.offsetWidth;pop.style.left=Math.max(12,Math.min(r.left+scrollX,innerWidth-w-12))+'px';pop.style.top=(r.bottom+scrollY+8)+'px'});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()})})();
/* simulatore di orale */
(function(){const o=document.querySelector('.oral');if(!o||!window.CY_ORAL)return;const sel=o.querySelector('select'),q=o.querySelector('.oq'),a=o.querySelector('.oa'),c=o.querySelector('.oc');let last=-1;
const next=()=>{const p=CY_ORAL.map((x,i)=>i).filter(i=>(!sel.value||CY_ORAL[i][0]===sel.value)&&i!==last);if(!p.length)return;last=p[Math.floor(Math.random()*p.length)];const x=CY_ORAL[last];c.textContent=x[1];q.textContent=x[2];a.innerHTML=x[3];a.hidden=true};
o.querySelector('.on').addEventListener('click',next);o.querySelector('.or').addEventListener('click',()=>{a.hidden=!a.hidden});sel.addEventListener('change',next);next()})();
