/* Giustificazioni (deck 17, slide 14-16): quali insiemi di assiomi bastano per Director ⊑ Employee? */
(function(){
const A=[
 [1,':Director EquivalentTo :Person and (:headOf some :Program)'],
 [2,':headOf SubPropertyOf :worksFor'],
 [3,':Program SubClassOf :Organization'],
 [4,':Employee EquivalentTo :Person and (:worksFor some :Organization)'],
 [5,':worksFor SubPropertyOf :memberOf'],
 [6,':member InverseOf :memberOf'],
 [7,':member Domain :Organization']
];
const J=[{n:'Explanation 1',s:[1,2,3,4],why:'Director è una Person che è headOf di un Program (1); headOf è una sotto-proprietà di worksFor (2), quindi Director worksFor some Program; ogni Program è una Organization (3), quindi Director worksFor some Organization; ed essere Person e worksFor some Organization è proprio la definizione di Employee (4).'},
         {n:'Explanation 2',s:[1,2,5,6,7,4],why:'Come prima, Director worksFor some Program (1, 2). worksFor è sotto-proprietà di memberOf (5), che è l\'inversa di member (6); il dominio di member è Organization (7), quindi il codominio di memberOf, e di worksFor, è Organization: chi lavora per qualcosa lavora per una Organization. Con la definizione di Employee (4) si conclude, senza usare l\'assioma 3.'}];
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(box){
  box.innerHTML='<div class="labhead"><b>Togli un assioma: l\'inferenza regge?</b><span>Gli assiomi delle due giustificazioni della slide 14 per :Director SubClassOf :Employee. Spunta quelli che vuoi tenere nell\'ontologia: il riquadro dice se l\'inferenza segue ancora e da quale giustificazione.</span></div>'+
  '<div class="labgrid"><div><ul class="gax">'+A.map(a=>'<li><label><input type="checkbox" data-a="'+a[0]+'" checked> <span class="gn">'+a[0]+'</span> <code>'+esc(a[1])+'</code></label></li>').join('')+'</ul>'+
  '<div class="labq"><button type="button" data-p="all">Tutti</button><button type="button" data-p="j1">Solo explanation 1</button><button type="button" data-p="j2">Solo explanation 2</button><button type="button" data-p="no3">Senza l\'assioma 3</button><button type="button" data-p="no2">Senza l\'assioma 2</button></div></div>'+
  '<div class="gout" aria-live="polite"></div></div>';
  const boxes=[...box.querySelectorAll('input[data-a]')],out=box.querySelector('.gout');
  function upd(){
    const on=new Set(boxes.filter(b=>b.checked).map(b=>+b.dataset.a));
    const ok=J.filter(j=>j.s.every(x=>on.has(x)));
    let h='';
    if(ok.length){
      h+='<p class="gres good"><b>Segue</b> :Director SubClassOf :Employee.</p>';
      for(const j of ok)h+='<p><b>'+j.n+'</b> (assiomi '+j.s.join(', ')+') è contenuta negli assiomi scelti. '+esc(j.why)+'</p>';
      const extra=[...on].filter(x=>!ok.some(j=>j.s.includes(x)));
      if(ok.length===1&&on.size===ok[0].s.length)h+='<p>L\'insieme scelto è <b>minimale</b>: togliendo un qualsiasi assioma l\'inferenza non segue più. È esattamente una giustificazione.</p>';
      else h+='<p>L\'insieme scelto <b>non è minimale</b>'+(extra.length?': gli assiomi '+extra.join(', ')+' non servono a nessuna giustificazione':': contiene più di una giustificazione')+'.</p>';
    }else{
      h+='<p class="gres err"><b>Non segue</b> più :Director SubClassOf :Employee.</p>';
      for(const j of J){const miss=j.s.filter(x=>!on.has(x));h+='<p>'+j.n+' manca degli assiomi '+miss.join(', ')+'.</p>';}
    }
    h+='<p class="gnote">Gli assiomi 1, 2 e 4 stanno in entrambe le giustificazioni: nella finestra di Protégé sono segnati "In ALL other justifications". Gli altri sono segnati "In NO other justifications".</p>';
    out.innerHTML=h;
  }
  boxes.forEach(b=>b.addEventListener('change',upd));
  const P={all:[1,2,3,4,5,6,7],j1:J[0].s,j2:J[1].s,no3:[1,2,4,5,6,7],no2:[1,3,4,5,6,7]};
  for(const b of box.querySelectorAll('.labq button'))b.addEventListener('click',()=>{const s=P[b.dataset.p];boxes.forEach(x=>x.checked=s.includes(+x.dataset.a));upd();});
  upd();
}
for(const b of document.querySelectorAll('.giust'))mount(b);
})();
