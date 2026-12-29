/* Rio, parsing "push" (deck 13, slide 31-33): il parser legge example.ttl e chiama l'handler */
(function(){
const L=['@prefix ex: &lt;http://example.org/&gt; .','@prefix foaf: &lt;http://xmlns.com/foaf/0.1/&gt; .','','ex:Socrates a foaf:Person ;','    foaf:knows ex:Chaerephon .'];
const EV=[
 [-1,'startRDF()','Il parser avvisa l\'handler che il documento comincia.',0],
 [0,'handleNamespace("ex", "http://example.org/")','Ha letto la dichiarazione di prefisso ex.',0],
 [1,'handleNamespace("foaf", "http://xmlns.com/foaf/0.1/")','Ha letto la dichiarazione di prefisso foaf.',0],
 [3,'handleStatement(ex:Socrates rdf:type foaf:Person)','Prima tripla. "a" è già diventato l\'IRI completo di rdf:type.',1],
 [4,'handleStatement(ex:Socrates foaf:knows ex:Chaerephon)','Seconda tripla: il ";" ripete il soggetto ex:Socrates.',2],
 [-1,'endRDF()','Il documento è finito.',2]];
function mount(box){
 box.innerHTML='<div class="labhead"><b>Prova: il parser chiama l\'handler</b><span>Il file example.ttl della slide 32. Premi "Passo" e guarda quale metodo dell\'RDFHandler il TurtleParser chiama, e che cosa raccoglie uno StatementCollector (slide 33).</span></div>'+
 '<div class="labgrid"><div><p><b>example.ttl</b></p><pre class="rioin"></pre><p class="cwbtn"><button type="button" data-n>Passo ›</button> <button type="button" data-r>Ricomincia</button></p></div>'+
 '<div class="ccout" aria-live="polite"><p><b>Chiamate all\'handler</b></p><ol class="cwlog rioev"></ol><p class="riom"></p></div></div>';
 const pre=box.querySelector('.rioin'),ev=box.querySelector('.rioev'),m=box.querySelector('.riom'),nb=box.querySelector('[data-n]');let k=0;
 const draw=()=>{const cur=k>0?EV[k-1][0]:-2;pre.innerHTML=L.map((l,i)=>'<span class="'+(i===cur?'rion':'')+'">'+(l||' ')+'</span>').join('\n');
  ev.innerHTML=k?EV.slice(0,k).map((e,i)=>'<li'+(i===k-1?' class="good"':'')+'><code>'+e[1]+'</code><br><small>'+e[2]+'</small></li>').join(''):'<li class="cwhint">Ancora nessuna chiamata.</li>';
  const n=k?EV[k-1][3]:0;m.innerHTML='StatementCollector: <b>'+n+'</b> statement nel Model'+(k===EV.length?' · finito: il Model è quello che restituisce <code>Rio.parse(...)</code>.':'');nb.disabled=k===EV.length};
 nb.onclick=()=>{if(k<EV.length)k++;draw()};box.querySelector('[data-r]').onclick=()=>{k=0;draw()};draw();
}
document.querySelectorAll('.lab.rio').forEach(mount);
})();
