{
const KEY='ke-libro-studiati';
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
if(q&&window.KE_INDEX){
  const out=document.getElementById('qres'),esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  q.addEventListener('input',()=>{
    const s=q.value.trim().toLowerCase();
    if(s.length<2){out.innerHTML='';return}
    const hits=KE_INDEX.filter(r=>(r.t+' '+r.x).toLowerCase().includes(s)).slice(0,40);
    out.innerHTML=hits.length?hits.map(r=>`<li><a href="${r.u}">${esc(r.t)}</a> <small>${esc(r.c)}</small></li>`).join(''):'<li>Nessun risultato.</li>';
  });
}
}
for(const b of document.querySelectorAll('.infbtn')){
  b.addEventListener('click',()=>{const f=b.closest('.gfig'),on=!f.classList.contains('showinf');f.classList.toggle('showinf',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Nascondi le inferenze':'Mostra le inferenze'});
}

for(const b of document.querySelectorAll('.stepbtn')){
  const f=b.closest('.gfig'),n=+b.dataset.n,msgs=JSON.parse(b.dataset.msgs||'[]'),st=f.querySelector('.gstep'),start=st?st.textContent:'';let k=0;
  b.addEventListener('click',()=>{k=k>=n?0:k+1;for(const el of f.querySelectorAll('[data-s]'))el.classList.toggle('on',+el.dataset.s<=k);for(const el of f.querySelectorAll('[data-h]'))el.classList.toggle('hl',k>0&&+el.dataset.h<=k);
    if(st)st.textContent=k?(msgs[k-1]||('Passo '+k)):start;b.textContent=k>=n?'Ricomincia':'Applica il passo '+(k+1)+' di '+n});
}

/* menu ad hamburger */
(function(){
const b=document.body,burger=document.querySelector('.burger'),dr=document.getElementById('menu'),scrim=document.querySelector('.scrim');if(!burger||!dr)return;
const wide=()=>matchMedia('(min-width:1280px)').matches;
let pin=true;try{pin=localStorage.getItem('ke-menu-pin')!=='0'}catch(e){}
const set=open=>{if(wide()){b.classList.toggle('pinned',open);b.classList.remove('menu-open');scrim.hidden=true;try{localStorage.setItem('ke-menu-pin',open?'1':'0')}catch(e){}}
  else{b.classList.toggle('menu-open',open);b.classList.remove('pinned');scrim.hidden=!open}
  burger.setAttribute('aria-expanded',open)};
const isOpen=()=>b.classList.contains('pinned')||b.classList.contains('menu-open');
set(wide()&&pin);
burger.addEventListener('click',()=>set(!isOpen()));
dr.querySelector('.dclose').addEventListener('click',()=>set(false));
scrim.addEventListener('click',()=>set(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu-open'))set(false)});
dr.addEventListener('click',e=>{if(e.target.closest('a')&&!wide())set(false)});
matchMedia('(min-width:1280px)').addEventListener('change',()=>set(wide()&&pin));
const links=[...dr.querySelectorAll('.dpage.cur .dch ol a')],map=new Map(links.map(a=>[a.hash.slice(1),a]));
if('IntersectionObserver' in window&&map.size){
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){links.forEach(a=>a.classList.remove('here'));const a=map.get(e.target.id);if(a){a.classList.add('here');if(b.classList.contains('pinned'))a.scrollIntoView({block:'nearest'})}}},{rootMargin:'-20% 0px -70% 0px'});
  for(const id of map.keys()){const el=document.getElementById(id);if(el)io.observe(el)}
}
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
