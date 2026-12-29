/* Proprietà semplici e non semplici (deck 07, slide 15-16) */
(function(){
const P={
 hasParent:['nessun assioma speciale',true,'non compare a destra di nessuna catena, non ha sottoproprietà non semplici, la sua inversa non è non semplice.'],
 hasGrandparent:['hasParent ∘ hasParent ⊑ hasGrandparent',false,'è a destra di una catena con n > 1.'],
 hasAncestor:['hasGrandparent ⊑ hasAncestor',false,'ha una sottoproprietà non semplice, hasGrandparent: la non semplicità sale lungo subPropertyOf.'],
 isGrandparentOf:['isGrandparentOf owl:inverseOf hasGrandparent',false,'la sua inversa, hasGrandparent, è non semplice.'],
 partOf:['partOf è transitiva',false,'la transitività è la catena partOf ∘ partOf ⊑ partOf, con n = 2.'],
 startTime:['nessun assioma speciale',true,'non deriva da nessuna catena.']};
const C=[['card','≤ 2 P (cardinalità)',true],['qcard','≥ 1 P.Person (cardinalità qualificata)',true],['self','∃P.Self (restrizione Self)',true],['func','P funzionale',true],['ifunc','P inversa funzionale',true],['irr','P irriflessiva',true],['asym','P asimmetrica',true],['disj','P disgiunta da startTime',true],
 ['some','∃P.Person (someValuesFrom)',false],['all','∀P.Person (allValuesFrom)',false],['trans','P transitiva',false],['sub','P sottoproprietà di un\'altra',false]];
function mount(box){
  box.innerHTML='<div class="labhead"><b>È ammesso in OWL 2 DL?</b><span>Scegli una proprietà e un costrutto. Il verdetto applica le regole delle slide 15-16: alcuni costrutti accettano solo proprietà semplici. Le proprietà sono un\'Osservazione costruita sugli esempi delle slide.</span></div>'+
  '<div class="labgrid"><div class="ccq"><p><b>Proprietà P</b></p>'+Object.keys(P).map((k,i)=>'<label><input type="radio" name="sp" value="'+k+'"'+(i==0?' checked':'')+'> <code>'+k+'</code> <span class="sm">('+P[k][0]+')</span></label>').join('')+
  '<p><b>Costrutto</b></p><select class="sc">'+C.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select></div><div class="ccout" aria-live="polite"></div></div>';
  const out=box.querySelector('.ccout');
  const upd=()=>{const k=box.querySelector('input[name=sp]:checked').value,c=C.find(x=>x[0]===box.querySelector('.sc').value),p=P[k];
    const ok=!c[2]||p[1];
    out.innerHTML='<p><code>'+k+'</code> è <b>'+(p[1]?'semplice':'non semplice')+'</b>: '+p[2]+'</p><p>Il costrutto <b>'+c[1].replace('P',k)+'</b> '+(c[2]?'accetta solo proprietà semplici (slide 16).':'accetta qualunque proprietà.')+'</p>'+
    (ok?'<p class="gres good"><b>Ammesso.</b></p>':'<p class="gres err"><b>Non ammesso in OWL 2 DL.</b> Il motivo, dalla slide 15: evitare ricorsioni che renderebbero il ragionamento indecidibile.</p>')};
  box.addEventListener('change',upd);upd();
}
document.querySelectorAll('.lab.simple').forEach(mount);
})();
