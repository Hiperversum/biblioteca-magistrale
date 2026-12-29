/* Restrizioni OWL su dati concreti, mondo aperto contro lettura a mondo chiuso (deck 05, slide 14-19) */
(function(){
const F=['anna hasParent bruno','anna hasParent carla','bruno differentFrom carla','dario hasParent clinton','elena hasParent fabio','elena hasParent gino','elena hasParent hilde','fabio, gino, hilde: AllDifferent','ivo hasParent luca','ivo hasParent mara','bruno, carla, clinton, fabio, gino, hilde: Human','bruno, luca: Physician'];
const Y='sì',N='no',U='non si sa';
const R={
 all:['∀hasParent.Human','owl:allValuesFrom (slide 14)',{
  anna:[U,'bruno e carla sono Human, ma anna potrebbe avere altri genitori non scritti, magari non Human.',Y,'tutti i genitori scritti sono Human.'],
  dario:[U,'clinton è Human, ma potrebbero esserci altri genitori.',Y,'l\'unico genitore scritto è Human.'],
  elena:[U,'i tre genitori scritti sono Human, ma la lista potrebbe non essere completa.',Y,'tutti i genitori scritti sono Human.'],
  ivo:[U,'mara non risulta Human, ma non risulta nemmeno non-Human: potrebbe esserlo.',N,'mara non è scritta come Human.']}],
 some:['∃hasParent.Physician','owl:someValuesFrom (slide 15)',{
  anna:[Y,'bruno è un genitore ed è Physician: basta uno.',Y,'bruno è Physician.'],
  dario:[U,'nessun genitore scritto è Physician, ma un altro genitore potrebbe esserlo.',N,'nessun genitore scritto è Physician.'],
  elena:[U,'come per dario.',N,'nessun genitore scritto è Physician.'],
  ivo:[Y,'luca è un genitore ed è Physician.',Y,'luca è Physician.']}],
 val:['hasParent ∋ clinton','owl:hasValue (slide 16)',{
  anna:[U,'clinton non è tra i genitori scritti, ma bruno o carla potrebbero essere clinton con un altro nome.',N,'clinton non compare.'],
  dario:[Y,'ha clinton come genitore.',Y,'ha clinton come genitore.'],
  elena:[U,'fabio, gino o hilde potrebbero essere clinton sotto un altro nome.',N,'clinton non compare.'],
  ivo:[U,'luca o mara potrebbero essere clinton.',N,'clinton non compare.']}],
 max:['≤ 2 hasParent','owl:maxCardinality (slide 17)',{
  anna:[U,'ne ha due diversi, ma potrebbe averne un terzo non scritto.',Y,'ha due genitori.'],
  dario:[U,'ne ha uno, ma potrebbe averne altri non scritti.',Y,'ha un genitore.'],
  elena:[N,'ha tre genitori dichiarati tutti diversi: è certo che ne ha più di due.',N,'ha tre genitori.'],
  ivo:[U,'luca e mara potrebbero essere la stessa persona, ma potrebbero esserci altri genitori.',Y,'ha due genitori.']}],
 min:['≥ 2 hasParent','owl:minCardinality (slide 18)',{
  anna:[Y,'bruno e carla sono dichiarati diversi: almeno due valori distinti.',Y,'ha due genitori.'],
  dario:[U,'ne ha uno scritto; un secondo potrebbe esistere altrove.',N,'ha un solo genitore.'],
  elena:[Y,'tre genitori tutti diversi: almeno due.',Y,'ha tre genitori.'],
  ivo:[U,'luca e mara non sono dichiarati diversi: per la No Unique Name Assumption potrebbero essere la stessa persona.',Y,'nomi diversi, quindi persone diverse.']}],
 eq:['= 2 hasParent','owl:cardinality (slide 19)',{
  anna:[U,'≥ 2 è certo, ma ≤ 2 non si sa: potrebbe esserci un terzo genitore.',Y,'ha esattamente due genitori.'],
  dario:[U,'non si sa né ≥ 2 né ≤ 2.',N,'ha un solo genitore.'],
  elena:[N,'ne ha almeno tre, quindi non esattamente due.',N,'ha tre genitori.'],
  ivo:[U,'potrebbero essere uno solo (luca = mara) o più di due.',Y,'ha due genitori.']}]
};
const P=['anna','dario','elena','ivo'];
function cell(v,w){const c=v===Y?'good':v===N?'err':'unk';return '<td><b class="'+c+'">'+v+'</b><br><span>'+w+'</span></td>'}
function mount(box){
  box.innerHTML='<div class="labhead"><b>Le restrizioni sui dati: chi appartiene alla classe?</b><span>Scegli una restrizione. Per ogni individuo vedi che cosa può concludere un ragionatore OWL (mondo aperto, nessun nome unico) e che cosa direbbe invece un database che legge solo i dati scritti (mondo chiuso). I dati sono un\'Osservazione costruita sugli esempi hasParent, Human, Physician e clinton delle slide.</span></div>'+
  '<div class="labgrid"><div><p><b>Fatti scritti</b></p><ul class="rfacts">'+F.map(f=>'<li><code>'+f+'</code></li>').join('')+'</ul></div><div><p><b>Restrizione</b></p><div class="rbtns">'+Object.keys(R).map(k=>'<button type="button" data-k="'+k+'">'+R[k][0]+'</button>').join('')+'</div><p class="rsub"></p></div></div><div class="rout" aria-live="polite"></div>';
  const out=box.querySelector('.rout'),sub=box.querySelector('.rsub');
  const show=k=>{box.querySelectorAll('.rbtns button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));const r=R[k];sub.textContent=r[1];
    out.innerHTML='<table class="rtab"><tr><th>Individuo</th><th>Ragionatore OWL (mondo aperto)</th><th>Database (mondo chiuso)</th></tr>'+P.map(p=>{const v=r[2][p];return '<tr><td><code>'+p+'</code></td>'+cell(v[0],v[1])+cell(v[2],v[3])+'</tr>'}).join('')+'</table>'};
  box.addEventListener('click',e=>{const b=e.target.closest('.rbtns button');if(b)show(b.dataset.k)});show('all');
}
document.querySelectorAll('.lab.restr').forEach(mount);
})();
