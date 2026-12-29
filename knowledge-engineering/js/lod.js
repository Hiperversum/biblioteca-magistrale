/* Linked Data: dereferenziazione con content negotiation (deck 06, slide 11) e spettro dei Linked Data Fragments (slide 65) */
(function(){
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const RDF='<rdf:Description rdf:about="http://dbpedia.org/resource/Romano_Mussolini">\n  <dbo:deathPlace rdf:resource="http://dbpedia.org/resource/Rome"/>\n</rdf:Description>\n<rdf:Description rdf:about="http://dbpedia.org/resource/Rome">\n  <rdf:type rdf:resource="http://dbpedia.org/class/yago/WikicatRomanTownsAndCities"/>\n  <rdf:type rdf:resource="http://dbpedia.org/class/yago/WikicatMuseumsInRome"/>\n  <rdf:type rdf:resource="http://dbpedia.org/class/yago/WikicatCapitalsInEurope"/>\n  <rdf:type rdf:resource="http://dbpedia.org/class/yago/WikicatWorldHeritageSitesInItaly"/>\n  ...';
const HTML='DBpedia · About: Roma\nRoma (AFI: /ˈroma/) è un comune italiano di ...\n\nProperty            Value\ndbo:populationTotal ...\n...';
function deref(box){
  box.innerHTML='<div class="labhead"><b>Prova: chiedi lo stesso URI come browser o come programma</b><span>Il caso della slide 11. Scegli chi fa la richiesta e premi Invia: vedi le due richieste HTTP e che cosa torna indietro.</span></div>'+
  '<div class="ccq"><p><b>URI</b> <code>http://dbpedia.org/resource/Rome</code></p><label><input type="radio" name="dra" value="h" checked> Un browser: <code>Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8</code></label><label><input type="radio" name="dra" value="r"> Un programma: <code>Accept: application/rdf+xml</code></label><p class="cwbtn"><button type="button">Invia la richiesta</button></p></div><ol class="drsteps" aria-live="polite"></ol>';
  const ol=box.querySelector('.drsteps');
  box.querySelector('button').addEventListener('click',()=>{const h=box.querySelector('input[name=dra]:checked').value==='h';
    const to=h?'http://dbpedia.org/page/Rome':'http://dbpedia.org/data/Rome.xml';
    ol.innerHTML='<li><b>Richiesta</b><pre>GET /resource/Rome HTTP/1.1\nHost: dbpedia.org\nAccept: '+(h?'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8':'application/rdf+xml')+'</pre></li>'+
    '<li><b>Il server guarda Accept e reindirizza</b> <span class="add">Osservazione</span> di solito con il codice 303, che significa "la risorsa non è un documento, eccone una descrizione":<pre>HTTP/1.1 303 See Other\nLocation: '+to+'</pre></li>'+
    '<li><b>Seconda richiesta a '+to+'</b>, e la risposta: '+(h?'la pagina HTML per le persone.':'i dati RDF/XML per i programmi (estratto dalla slide).')+'<pre>'+esc(h?HTML:RDF)+'</pre>'+
    (h?'':'<p>Nota la prima tripla: Romano_Mussolini deathPlace Rome. Roma vi compare come <b>oggetto</b>, eppure è nella descrizione di Roma: è la descrizione simmetrica (SCBD) della slide 10.</p>')+'</li>'+
    '<li>La risorsa, Roma, è una sola e ha un solo URI: cambiano solo le rappresentazioni. Prova l\'altra scelta.</li>'});
}
const LDF=[['data dump','Il server offre un file con tutto il dataset. Il server fa pochissimo lavoro; il client deve scaricare e indicizzare tutto, anche se gli serve una tripla sola.'],
 ['subject page','Il server restituisce le triple di un soggetto, come la dereferenziazione di un URI. Poco lavoro per il server, ma il client deve fare molte richieste per rispondere a domande complesse.'],
 ['triple pattern fragment','Il server risponde a un solo triple pattern alla volta, per esempio ?x rdf:type dbo:Restaurant, a pagine, con il conteggio e i link alle altre pagine. Il client scompone la query e unisce i risultati. È il punto di equilibrio della slide.'],
 ['SPARQL query result','Il server esegue qualunque query SPARQL. Il client fa una sola richiesta, ma il server sopporta tutto il carico e deve restare disponibile per query anche molto costose.']];
function ldf(box){
  box.innerHTML='<div class="labhead"><b>Lo spettro dei Linked Data Fragments</b><span>La linea della slide 65: a sinistra il costo è sul client, a destra sul server. Sposta il cursore.</span></div>'+
  '<input type="range" min="0" max="3" step="1" value="2" class="ldfr" aria-label="Tipo di frammento"><div class="ldfl">'+LDF.map(x=>'<span>'+x[0]+'</span>').join('')+'</div>'+
  '<div class="ldfbars"><div><span>Costo per il client</span><i class="cb"></i></div><div><span>Costo per il server</span><i class="sb"></i></div></div><p class="ldft" aria-live="polite"></p>';
  const r=box.querySelector('.ldfr'),cb=box.querySelector('.cb'),sb=box.querySelector('.sb'),t=box.querySelector('.ldft');
  const upd=()=>{const k=+r.value;cb.style.width=(92-k*26)+'%';sb.style.width=(14+k*26)+'%';t.innerHTML='<b>'+LDF[k][0]+'</b>: '+LDF[k][1];box.querySelectorAll('.ldfl span').forEach((s,i)=>s.classList.toggle('on',i===k))};
  r.addEventListener('input',upd);upd();
}
document.querySelectorAll('.lab.lod').forEach(b=>(b.dataset.kind==='ldf'?ldf:deref)(b));
})();
