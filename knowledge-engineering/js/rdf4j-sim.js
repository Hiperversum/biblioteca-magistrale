/* Simulatore delle chiamate RDF4J con wildcard null e contesti, sui dati del deck 13 (slide 50) */
(function(){
const D=[
 {s:'Socrates',p:'RDF.TYPE',o:'FOAF.PERSON',c:'g1'},
 {s:'Socrates',p:'RDFS.LABEL',o:'"Socrates"@en',c:'g1'},
 {s:'Chaerephon',p:'RDF.TYPE',o:'FOAF.PERSON',c:'g2'},
 {s:'Chaerephon',p:'RDFS.LABEL',o:'"Chaerephon"@en',c:'g2'},
 {s:'Socrates',p:'FOAF.KNOWS',o:'Chaerephon',c:null},
 {s:'Chaerephon',p:'FOAF.KNOWS',o:'Socrates',c:null}
];
const FULL={'Socrates':'http://example.org#Socrates','Chaerephon':'http://example.org#Chaerephon','RDF.TYPE':'http://www.w3.org/1999/02/22-rdf-syntax-ns#type','RDFS.LABEL':'http://www.w3.org/2000/01/rdf-schema#label','FOAF.KNOWS':'http://xmlns.com/foaf/0.1/knows','FOAF.PERSON':'http://xmlns.com/foaf/0.1/Person','g1':'http://example.org/g1','g2':'http://example.org/g2'};
const OPT={s:['null','Socrates','Chaerephon'],p:['null','RDF.TYPE','RDFS.LABEL','FOAF.KNOWS'],o:['null','FOAF.PERSON','Socrates','Chaerephon','"Socrates"@en','"Chaerephon"@en']};
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lit=v=>v.startsWith('"')?'vf.createLiteral('+v.replace(/^"([^"]*)"@(\w+)$/,'"$1", "$2"')+')':v;
const full=v=>v===null?'null':(FULL[v]||v);
const PRES={
 'Tutti gli statement di Socrates (slide 56)':{m:'getStatements',s:'Socrates',p:'null',o:'null',c:[]},
 'Solo nel contesto g1 (slide 55)':{m:'getStatements',s:'Socrates',p:'null',o:'null',c:['g1']},
 'Statement senza contesto':{m:'contains',s:'null',p:'null',o:'null',c:['(Resource)null']},
 'Chi è una persona?':{m:'filter',s:'null',p:'RDF.TYPE',o:'FOAF.PERSON',c:[]},
 'Rimuovi g1 e g2 (slide 23)':{m:'remove',s:'null',p:'null',o:'null',c:['g1','g2']},
 'Socrates conosce qualcuno in g1?':{m:'contains',s:'Socrates',p:'FOAF.KNOWS',o:'null',c:['g1']}
};
function mount(box){
  const sel=(k)=>'<select data-k="'+k+'" aria-label="'+({s:'soggetto',p:'predicato',o:'oggetto'})[k]+'">'+OPT[k].map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>';
  box.innerHTML='<div class="labhead"><b>Prova le chiamate RDF4J</b><span>Sei statement, quattro in due named graph e due senza contesto, come nella slide 50. Scegli il metodo, i tre componenti (null fa da jolly) e i contesti.</span></div>'+
  '<div class="labq">'+Object.keys(PRES).map((n,i)=>'<button type="button" data-p="'+i+'" aria-pressed="false">'+esc(n)+'</button>').join('')+'</div>'+
  '<div class="labgrid"><div class="labdata"><b>Il repository</b><table><thead><tr><th>soggetto</th><th>predicato</th><th>oggetto</th><th>contesto</th></tr></thead><tbody>'+
  D.map((t,i)=>'<tr data-t="'+i+'"><td>'+esc(t.s)+'</td><td>'+esc(t.p)+'</td><td>'+esc(t.o)+'</td><td>'+(t.c||'nessuno')+'</td></tr>').join('')+'</tbody></table></div>'+
  '<div><p class="r4jrow"><label>Metodo <select data-k="m"><option value="getStatements">conn.getStatements</option><option value="contains">model.contains</option><option value="filter">model.filter</option><option value="remove">model.remove</option></select></label></p>'+
  '<p class="r4jrow"><label>soggetto '+sel('s')+'</label> <label>predicato '+sel('p')+'</label> <label>oggetto '+sel('o')+'</label></p>'+
  '<p class="r4jrow">contesti: '+['g1','g2','(Resource)null'].map(c=>'<label><input type="checkbox" data-c="'+c+'"> '+esc(c)+'</label>').join(' ')+'</p>'+
  '<pre class="r4jcall"><code></code></pre><div class="r4jout" aria-live="polite"></div></div></div>';
  const q=k=>box.querySelector('[data-k="'+k+'"]');
  function run(){
    const m=q('m').value,s=q('s').value,p=q('p').value,o=q('o').value;
    const cs=[...box.querySelectorAll('[data-c]')].filter(x=>x.checked).map(x=>x.dataset.c);
    const ok=t=>(s==='null'||t.s===s)&&(p==='null'||t.p===p)&&(o==='null'||t.o===o)&&(cs.length===0||cs.some(c=>c==='(Resource)null'?t.c===null:t.c===c));
    const hits=D.map((t,i)=>ok(t)?i:-1).filter(i=>i>=0);
    const args=[s,p,lit(o)].concat(cs).join(', ');
    const call={getStatements:'try (RepositoryResult<Statement> r = conn.getStatements('+args+')) {\n  QueryResults.stream(r).forEach(System.out::println);\n}',contains:'model.contains('+args+')',filter:'Model filtered = model.filter('+args+');',remove:'model.remove('+args+');'}[m];
    box.querySelector('.r4jcall code').textContent=call;
    for(const r of box.querySelectorAll('.labdata tr[data-t]'))r.classList.toggle('hit',hits.includes(+r.dataset.t));
    const line=t=>'('+full(t.s)+', '+full(t.p)+', '+(t.o.startsWith('"')?t.o:full(t.o))+') ['+full(t.c)+']';
    let h='';
    if(m==='contains')h='<p class="labres">Risultato: <b>'+(hits.length?'true':'false')+'</b>'+(hits.length?', perché almeno uno statement corrisponde (evidenziato).':', nessuno statement corrisponde.')+'</p>';
    else if(m==='remove')h='<p class="labres">Verrebbero rimossi <b>'+hits.length+'</b> statement (evidenziati)'+(cs.length===0?'. Senza contesti, il metodo opera sull\'intero repository.':'.')+'</p>';
    else if(m==='filter')h='<p class="labres">La vista contiene <b>'+hits.length+'</b> statement. È una vista: le modifiche al modello si riflettono su di essa e viceversa.</p>';
    else h='<p class="labres">Stampa '+hits.length+' statement'+(hits.length?':':'.')+'</p>'+(hits.length?'<pre><code>'+esc(hits.map(i=>line(D[i])).join('\n'))+'</code></pre>':'');
    if(cs.length===0&&m!=='remove')h+='<p class="labtrace">Nessun contesto indicato: si cercano gli statement in tutti i contesti, compresi quelli senza contesto.</p>';
    if(cs.includes('(Resource)null'))h+='<p class="labtrace">(Resource)null indica gli statement senza contesto, che si stampano con [null].</p>';
    box.querySelector('.r4jout').innerHTML=h;
  }
  box.addEventListener('change',run);
  for(const b of box.querySelectorAll('.labq button'))b.addEventListener('click',()=>{
    const P=PRES[Object.keys(PRES)[+b.dataset.p]];
    q('m').value=P.m;q('s').value=P.s;q('p').value=P.p;q('o').value=P.o;
    for(const x of box.querySelectorAll('[data-c]'))x.checked=P.c.includes(x.dataset.c);
    for(const y of box.querySelectorAll('.labq button'))y.setAttribute('aria-pressed',y===b);
    run();
  });
  box.querySelector('.labq button').click();
}
for(const box of document.querySelectorAll('.r4j'))mount(box);
})();
