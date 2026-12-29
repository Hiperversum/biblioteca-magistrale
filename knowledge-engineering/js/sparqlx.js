/* SPARQL: tabella dei casting (slide 15), dataset e default graph (slide 19), modificatori di sequenza (slide 23-26) */
(function(){
const T=['str','flt','dbl','dec','int','dT','bool'],TN={str:'xsd:string',flt:'xsd:float',dbl:'xsd:double',dec:'xsd:decimal',int:'xsd:integer',dT:'xsd:dateTime',bool:'xsd:boolean',IRI:'IRI',ltrl:'letterale semplice'};
const C={str:'YMMMMMM',flt:'YYYMMNY',dbl:'YYYMMNY',dec:'YYYYYNY',int:'YYYYYNY',dT:'YNNNNYN',bool:'YYYYYNY',IRI:'YNNNNNN',ltrl:'YMMMMMM'};
const EX={str:'"42"',flt:'"3.5"^^xsd:float',dbl:'"3.5e0"^^xsd:double',dec:'"3.5"^^xsd:decimal',int:'"42"^^xsd:integer',dT:'"2026-12-29T10:00:00"^^xsd:dateTime',bool:'"true"^^xsd:boolean',IRI:'&lt;http://example.org/a&gt;',ltrl:'"42"'};
function why(f,t,v){
  if(v==='Y')return f===t?'Stesso tipo: il casting è sempre possibile.':'Ammesso per ogni valore.';
  if(v==='N')return f==='IRI'?'Un IRI si può convertire solo in stringa, con str().':f==='dT'||t==='dT'?'Una data e ora non ha nulla in comune con numeri e booleani: non permesso.':'Non permesso.';
  if(f==='str'||f==='ltrl')return 'Dipende dalla stringa: funziona solo se è interpretabile come valore di '+TN[t]+' ("42" verso xsd:integer sì, "ciao" no). È l\'esempio della slide.';
  return 'Dipende dal valore. <span class="add">Osservazione</span> Per esempio un float o un double che vale NaN o infinito non ha un corrispondente decimale o intero.';
}
function cast(box){
  box.innerHTML='<div class="labhead"><b>La tabella dei casting della slide 15</b><span>Righe: il tipo di partenza (From). Colonne: il tipo di arrivo (To). Clicca una casella.</span></div><div class="ctab"><table><tr><th>From \\ To</th>'+T.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+
  Object.keys(C).map(f=>'<tr><th>'+f+'</th>'+[...C[f]].map((v,i)=>'<td><button type="button" class="cv '+v+'" data-f="'+f+'" data-t="'+T[i]+'">'+v+'</button></td>').join('')+'</tr>').join('')+'</table></div><p class="ctx" aria-live="polite">Y = ammesso, N = non permesso, M = dipende dal valore.</p>';
  box.addEventListener('click',e=>{const b=e.target.closest('.cv');if(!b)return;box.querySelectorAll('.cv.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');const f=b.dataset.f,t=b.dataset.t,v=b.textContent;
    box.querySelector('.ctx').innerHTML='<b>Da '+TN[f]+' a '+TN[t]+': '+v+'.</b> '+why(f,t,v)+' <br>In SPARQL si scrive con il nome del tipo come funzione: <code>'+(t==='str'?'str(':TN[t]+'(')+EX[f]+')</code>.'});
}
const GA=['ex:alice foaf:name "Alice"','ex:alice foaf:knows ex:bob'],GB=['ex:bob foaf:name "Bob"','ex:bob foaf:mbox &lt;mailto:bob@example.org&gt;'],GU=['ex:store dc:title "Triple store di prova"'];
function ds(box){
  box.innerHTML='<div class="labhead"><b>Che dataset vede la mia query?</b><span>Le regole della slide 19. Nel triple store ci sono il grafo senza nome e due named graph, &lt;alice&gt; e &lt;bob&gt;. Spunta le clausole della query.</span></div>'+
  '<div class="labgrid"><div class="ccq"><p><b>Clausole della query</b></p>'+[['fa','FROM &lt;alice&gt;'],['fb','FROM &lt;bob&gt;'],['na','FROM NAMED &lt;alice&gt;'],['nb','FROM NAMED &lt;bob&gt;']].map(c=>'<label><input type="checkbox" value="'+c[0]+'"> <code>'+c[1]+'</code></label>').join('')+
  '<p><b>Nel triple store</b></p><ul class="rfacts"><li>grafo senza nome: <code>'+GU[0]+'</code></li><li>&lt;alice&gt;: <code>'+GA.join(' . ')+'</code></li><li>&lt;bob&gt;: <code>'+GB.join(' . ')+'</code></li></ul></div><div class="ccout" aria-live="polite"></div></div>';
  const out=box.querySelector('.ccout');
  const upd=()=>{const on=new Set([...box.querySelectorAll('input:checked')].map(i=>i.value));const F=['fa','fb'].filter(x=>on.has(x)),NN=['na','nb'].filter(x=>on.has(x));
    let dg,named,rule;
    if(!F.length&&!NN.length){dg=GA.concat(GB);named=['alice','bob'];rule='Nessuna clausola: per SPARQL Query il default graph è l\'RDF merge di tutti i named graph (regola 1.1). <span class="add">Osservazione</span> Restano interrogabili con GRAPH anche i named graph; alcuni triple store usano invece il grafo senza nome come default.'}
    else{dg=[].concat(...F.map(x=>x==='fa'?GA:GB));named=NN.map(x=>x==='na'?'alice':'bob');
      rule=(F.length?'Il default graph è l\'RDF merge dinamico dei grafi indicati con FROM (regola 1.2).':'C\'è almeno una FROM NAMED e nessuna FROM: il default graph è vuoto (nota 2.1).')+' '+(NN.length?'I named graph visibili sono solo quelli indicati con FROM NAMED.':'C\'è almeno una FROM e nessuna FROM NAMED: zero named graph riferibili con GRAPH (nota 2.2, verificata dal professore su alcune implementazioni).')}
    out.innerHTML='<p>'+rule+'</p><p><b>Default graph</b> (quello su cui lavora il pattern fuori da GRAPH):</p>'+(dg.length?'<ul class="rfacts">'+dg.map(t=>'<li><code>'+t+'</code></li>').join('')+'</ul>':'<p class="sm">vuoto: <code>SELECT * WHERE { ?s ?p ?o }</code> non dà risultati.</p>')+
    '<p><b>Named graph</b> (raggiungibili con <code>GRAPH ?g { ... }</code>): '+(named.length?named.map(n=>'<code>&lt;'+n+'&gt;</code>').join(', '):'nessuno')+'</p><p class="sm">Il grafo senza nome non si può nominare in una query (nota 1).</p>'};
  box.addEventListener('change',upd);upd();
}
const SOL=[['"Carla"',47],['"Anna"',52],['"Bruno"',34],['"Anna"',52],['"Dario"',23]];
function seq(box){
  box.innerHTML='<div class="labhead"><b>I modificatori di sequenza, uno dopo l\'altro</b><span>Le soluzioni del pattern { ?x :name ?name ; :age ?age } su un piccolo grafo (Osservazione: una persona compare due volte, per esempio perché è descritta in due grafi). Scegli i modificatori: sotto vedi la sequenza dopo ogni passo, nell\'ordine della slide 23.</span></div>'+
  '<div class="sqc"><label>ORDER BY <select data-k="ord"><option value="">nessuno</option><option value="n">?name</option><option value="a">DESC(?age)</option></select></label><label>Proiezione <select data-k="pro"><option value="*">SELECT *</option><option value="n">SELECT ?name</option></select></label><label><input type="checkbox" data-k="dis"> DISTINCT</label><label>OFFSET <select data-k="off"><option>0</option><option>1</option><option>2</option></select></label><label>LIMIT <select data-k="lim"><option value="">nessuno</option><option>2</option><option>3</option></select></label></div><div class="sqout" aria-live="polite"></div>';
  const g=k=>box.querySelector('[data-k='+k+']');
  const tb=(rows,cols)=>'<table class="mini"><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+(rows.length?rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+cols.length+'">nessuna soluzione</td></tr>')+'</table>';
  const upd=()=>{let r=SOL.map(x=>x.slice()),cols=['?name','?age'],st=[['Soluzioni del pattern (ordine non garantito)',r,cols]];
    const o=g('ord').value;if(o){r=r.slice().sort(o==='n'?(a,b)=>a[0].localeCompare(b[0]):(a,b)=>b[1]-a[1]);st.push(['ORDER BY '+(o==='n'?'?name':'DESC(?age)'),r,cols])}
    if(g('pro').value==='n'){r=r.map(x=>[x[0]]);cols=['?name'];st.push(['Proiezione: SELECT ?name',r,cols])}
    if(g('dis').checked){const seen=new Set();r=r.filter(x=>{const k=x.join('|');if(seen.has(k))return false;seen.add(k);return true});st.push(['DISTINCT: tolte le soluzioni identiche',r,cols])}
    const of=+g('off').value;if(of){r=r.slice(of);st.push(['OFFSET '+of+': saltate le prime '+of,r,cols])}
    const li=g('lim').value;if(li){r=r.slice(0,+li);st.push(['LIMIT '+li+': al massimo '+li,r,cols])}
    let warn=(of||li)&&!o?'<p class="sm err">Senza ORDER BY, OFFSET e LIMIT lavorano su un ordine non garantito: il risultato può cambiare da un\'esecuzione all\'altra (slide 26).</p>':'';
    if(g('dis').checked&&g('pro').value==='*')warn+='<p class="sm">Con SELECT * le due righe di Anna sono identiche su tutte le variabili, quindi DISTINCT le unisce. Prova anche con SELECT ?name.</p>';
    box.querySelector('.sqout').innerHTML='<div class="sqst">'+st.map((s,i)=>'<div><p><b>'+(i+1)+'.</b> '+s[0]+'</p>'+tb(s[1],s[2])+'</div>').join('<span class="sqar">→</span>')+'</div>'+warn};
  box.addEventListener('change',upd);upd();
}
const AG=[[':a',4],[':a',8],[':b',12],[':b',20],[':c',11]];
function agg(box){
  box.innerHTML='<div class="labhead"><b>GROUP BY e HAVING, passo per passo</b><span>La query della slide 5 su cinque soluzioni di esempio (Osservazione). Cambia la funzione di aggregazione e la soglia di HAVING.</span></div>'+
  '<div class="sqc"><label>Funzione <select data-k="f"><option>AVG</option><option>COUNT</option><option>SUM</option><option>MIN</option><option>MAX</option></select></label><label>HAVING(… &gt; <select data-k="t"><option>0</option><option>5</option><option selected>10</option><option>15</option></select>)</label></div><pre class="agq"></pre><div class="sqout" aria-live="polite"></div>';
  const g=k=>box.querySelector('[data-k='+k+']');
  const tb=(rows,cols)=>'<table class="mini"><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+(rows.length?rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+cols.length+'">nessun gruppo</td></tr>')+'</table>';
  const F={AVG:a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)/100,COUNT:a=>a.length,SUM:a=>a.reduce((x,y)=>x+y,0),MIN:a=>Math.min(...a),MAX:a=>Math.max(...a)};
  const upd=()=>{const f=g('f').value,t=+g('t').value;
    box.querySelector('.agq').textContent='SELECT ?x ('+f+'(?size) AS ?asize)\nWHERE { ?x :size ?size }\nGROUP BY ?x\nHAVING('+f+'(?size) > '+t+')';
    const grp={};AG.forEach(([x,v])=>(grp[x]=grp[x]||[]).push(v));
    const st=[['Soluzioni del WHERE',AG,['?x','?size']],['GROUP BY ?x: un gruppo per ogni valore di ?x',Object.keys(grp).map(k=>[k,grp[k].join(', ')]),['?x','?size nel gruppo']],
      [f+'(?size) per ogni gruppo',Object.keys(grp).map(k=>[k,F[f](grp[k])]),['?x','?asize']],
      ['HAVING: restano i gruppi con '+f+' > '+t,Object.keys(grp).filter(k=>F[f](grp[k])>t).map(k=>[k,F[f](grp[k])]),['?x','?asize']]];
    box.querySelector('.sqout').innerHTML='<div class="sqst">'+st.map((s,i)=>'<div><p><b>'+(i+1)+'.</b> '+s[0]+'</p>'+tb(s[1],s[2])+'</div>').join('<span class="sqar">→</span>')+'</div><p class="sm">HAVING filtra i gruppi dopo l\'aggregazione; FILTER, dentro il WHERE, filtrerebbe le singole soluzioni prima (slide 4).</p>'};
  box.addEventListener('change',upd);upd();
}
document.querySelectorAll('.lab.sx').forEach(b=>({cast,ds,seq,agg})[b.dataset.kind](b));
})();
