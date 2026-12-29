/* Mondo chiuso contro mondo aperto (deck 04, slide 37-38) */
(function(){
function mount(box){
  box.innerHTML='<div class="labhead"><b>Prova: Prolog (mondo chiuso) contro RDFS/OWL (mondo aperto)</b><span>L\'esempio della slide 38. Scegli il tipo di sistema, fai le due domande, poi aggiungi il fatto e rifai la seconda domanda.</span></div>'+
  '<div class="labgrid"><div class="ccq"><p><b>Sistema</b></p><label><input type="radio" name="cwm" value="c" checked> Mondo chiuso (CWA e negation-as-failure, come Prolog o un database)</label><label><input type="radio" name="cwm" value="o"> Mondo aperto (OWA, come RDFS e OWL)</label>'+
  '<p><b>Base di conoscenza</b></p><ul class="cwkb"></ul>'+
  '<p class="cwbtn"><button type="button" data-q="w">?- woman(MarilynMonroe).</button> <button type="button" data-q="m">?- man(MarilynManson).</button></p>'+
  '<p class="cwbtn"><button type="button" data-a="1">Aggiungi man(MarilynManson)</button> <button type="button" data-r="1">Ricomincia</button></p></div>'+
  '<div class="ccout" aria-live="polite"><ol class="cwlog"></ol></div></div>';
  const kb=box.querySelector('.cwkb'),log=box.querySelector('.cwlog');let facts,last;
  const reset=()=>{facts=['woman(MarilynMonroe)'];last={};log.innerHTML='<li class="cwhint">Le risposte compaiono qui.</li>';draw()};
  const draw=()=>{kb.innerHTML=facts.map(f=>'<li><code>'+f+'.</code></li>').join('');box.querySelector('[data-a]').disabled=facts.length>1};
  const mode=()=>box.querySelector('input[name=cwm]:checked').value;
  const say=h=>{const h0=log.querySelector('.cwhint');if(h0)h0.remove();const li=document.createElement('li');li.innerHTML=h;log.appendChild(li)};
  box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.r){reset();return}
    if(b.dataset.a){facts.push('man(MarilynManson)');draw();say('<i>Aggiunto il fatto</i> <code>man(MarilynManson).</code>');return}
    const f=b.dataset.q==='w'?'woman(MarilynMonroe)':'man(MarilynManson)',m=mode(),yes=facts.includes(f);
    let r,why;
    if(yes){r='sì';why='il fatto è nella base di conoscenza.'}
    else if(m==='c'){r='no';why='non riesco a dimostrarlo, quindi lo considero falso (negation-as-failure).'}
    else{r='non si sa';why='non è scritto, ma nel mondo aperto ciò che manca non è falso: potrebbe esserlo o no.'}
    const k=m+f,prev=last[k];last[k]=r;
    let extra='';
    if(prev&&prev!==r){extra=m==='c'?'<br><b class="err">Prima avevi ottenuto "'+prev+'": aggiungendo un fatto la conclusione è stata ritirata. È la non monotonia.</b>':'<br><b class="good">Prima era "'+prev+'": non è stato ritirato nulla, si è solo aggiunta conoscenza. Il ragionamento resta monotono.</b>'}
    say('<code>?- '+f+'.</code> <b>'+r+'</b>: '+why+extra);
  });
  box.querySelectorAll('input[name=cwm]').forEach(i=>i.addEventListener('change',()=>say('<i>Ora il sistema è a '+(mode()==='c'?'mondo chiuso':'mondo aperto')+'.</i>')));
  reset();
}
document.querySelectorAll('.lab.cwa').forEach(mount);
})();
