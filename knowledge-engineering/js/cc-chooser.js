/* Scelta di una licenza Creative Commons (deck 02, slide 29-30) */
(function(){
const L={
 'BY':['CC BY','Attribuzione','Chiunque può copiare, distribuire, modificare e usare l\'opera anche a fini commerciali, purché citi l\'autore.',true],
 'BY-SA':['CC BY-SA','Attribuzione - Condividi allo stesso modo','Come CC BY, ma le opere derivate vanno distribuite con la stessa licenza: l\'apertura si conserva lungo tutta la catena dei riusi.',true],
 'BY-ND':['CC BY-ND','Attribuzione - Non opere derivate','L\'opera si può ridistribuire, anche a fini commerciali, ma solo così com\'è: niente modifiche, niente opere derivate.',false],
 'BY-NC':['CC BY-NC','Attribuzione - Non commerciale','Si può modificare e ridistribuire, ma non per fini commerciali.',false],
 'BY-NC-SA':['CC BY-NC-SA','Attribuzione - Non commerciale - Condividi allo stesso modo','Modifiche ammesse se le derivate hanno la stessa licenza; nessun uso commerciale.',false],
 'BY-NC-ND':['CC BY-NC-ND','Attribuzione - Non commerciale - Non opere derivate','La licenza più restrittiva: solo ridistribuzione dell\'opera originale, citando l\'autore, senza fini commerciali.',false]
};
const C={BY:'BY: va sempre citato l\'autore.',SA:'SA (share-alike): chi crea un\'opera derivata deve rilasciarla con la stessa licenza.',ND:'ND (no derivatives): non si possono creare opere derivate.',NC:'NC (non commercial): nessun uso commerciale.'};
function mount(box){
  box.innerHTML='<div class="labhead"><b>Scegli una licenza</b><span>Le due domande della slide 29. Cambia le risposte e guarda quale licenza ne esce, quali clausole contiene e se i dati restano aperti secondo la Open Definition (slide 16).</span></div>'+
  '<div class="labgrid"><div class="ccq"><p><b>1. Consenti la condivisione di adattamenti della tua opera?</b></p>'+
  [['y','Sì'],['sa','Sì, purché gli altri condividano allo stesso modo'],['n','No']].map((o,i)=>'<label><input type="radio" name="ccA" value="'+o[0]+'"'+(i==0?' checked':'')+'> '+o[1]+'</label>').join('')+
  '<p><b>2. Consenti usi commerciali della tua opera?</b></p>'+[['y','Sì'],['n','No']].map((o,i)=>'<label><input type="radio" name="ccC" value="'+o[0]+'"'+(i==0?' checked':'')+'> '+o[1]+'</label>').join('')+
  '</div><div class="ccout" aria-live="polite"></div></div>';
  const out=box.querySelector('.ccout');
  const upd=()=>{const a=box.querySelector('input[name=ccA]:checked').value,c=box.querySelector('input[name=ccC]:checked').value;
    const k='BY'+(c==='n'?'-NC':'')+(a==='sa'?'-SA':a==='n'?'-ND':''),l=L[k],cl=k.split('-');
    out.innerHTML='<p class="cclic">'+cl.map(x=>'<span class="ccb">'+x+'</span>').join('')+'</p><p><b>'+l[0]+'</b>: '+l[1]+'</p><p>'+l[2]+'</p><ul>'+cl.map(x=>'<li>'+C[x]+'</li>').join('')+'</ul>'+
    (l[3]?'<p class="gres good"><b>Aperta</b> secondo la Open Definition: chiede al massimo attribuzione e stessa licenza.</p>':'<p class="gres err"><b>Non aperta</b> secondo la Open Definition: '+(cl.includes('NC')?'vieta gli usi commerciali':'')+(cl.includes('NC')&&cl.includes('ND')?' e ':'')+(cl.includes('ND')?'vieta le modifiche':'')+'. Per l\'art. 68 del CAD un dato pubblico aperto deve poter essere usato da chiunque, anche a fini commerciali.</p>')};
  box.querySelectorAll('input').forEach(i=>i.addEventListener('change',upd));upd();
}
for(const b of document.querySelectorAll('.lab.cc'))mount(b);
})();
