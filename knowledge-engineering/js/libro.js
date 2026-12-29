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
  b.addEventListener('click',()=>{k=k>=n?0:k+1;for(const el of f.querySelectorAll('[data-s]'))el.classList.toggle('on',+el.dataset.s<=k);
    if(st)st.textContent=k?(msgs[k-1]||('Passo '+k)):start;b.textContent=k>=n?'Ricomincia':'Applica il passo '+(k+1)+' di '+n});
}
