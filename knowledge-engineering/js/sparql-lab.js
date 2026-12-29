/* Laboratorio SPARQL: un piccolo motore che valuta query già strutturate su un grafo di esempio.
   Non è un parser SPARQL: ogni query ha il suo testo (mostrato) e la sua struttura (valutata). */
(function(){
const P='http://art.uniroma2.it/ontologies/st_example#';
// Grafo di esempio (persone inventate)
const L=v=>({l:v}), N=v=>({n:v}), LG=(v,g)=>({l:v,lang:g});
const DATA=[
 [':anna','a',':Professor'],[':anna',':name',L('Anna Rossi')],[':anna',':worksIn',':tor_vergata'],[':anna',':age',N(52)],[':anna','foaf:mbox','mailto:anna@example.org'],[':anna','foaf:knows',':bruno'],
 [':bruno','a',':Researcher'],[':bruno',':name',L('Bruno Bianchi')],[':bruno',':worksIn',':tor_vergata'],[':bruno',':age',N(34)],[':bruno','foaf:knows',':anna'],[':bruno','foaf:knows',':carla'],
 [':carla','a',':Professor'],[':carla',':name',L('Carla Verdi')],[':carla',':worksIn',':sapienza'],[':carla',':age',N(47)],[':carla','foaf:mbox','mailto:carla@example.org'],
 [':dario','a',':Student'],[':dario',':name',L('Dario Neri')],[':dario',':age',N(23)],[':dario','foaf:knows',':bruno'],
 [':tor_vergata',':label',LG('Università di Roma Tor Vergata','it')],[':tor_vergata',':label',LG('University of Rome Tor Vergata','en')],
 [':Professor','rdfs:subClassOf',':Staff'],[':Researcher','rdfs:subClassOf',':Staff'],[':Staff','rdfs:subClassOf','foaf:Person'],[':Student','rdfs:subClassOf','foaf:Person']
];
// property path: insieme di coppie [s,o] con gli indici delle triple usate
function pairs(path){
  if(typeof path==='string'){const r=[];DATA.forEach((t,i)=>{if(t[1]===path)r.push([t[0],t[2],[i]])});return r}
  if(path.inv)return pairs(path.inv).map(([a,b,u])=>[b,a,u]);
  if(path.alt)return [].concat(...path.alt.map(pairs));
  if(path.seq){let cur=pairs(path.seq[0]);for(const q of path.seq.slice(1)){const nx=pairs(q),out=[];for(const [a,b,u] of cur)for(const [c,d,w] of nx)if(key(b)===key(c))out.push([a,d,u.concat(w)]);cur=out}return cur}
  if(path.plus||path.star){const base=pairs(path.plus||path.star);const m=new Map();const add=(a,b,u)=>{const k=key(a)+'|'+key(b);if(!m.has(k)){m.set(k,[a,b,u]);return true}return false};
    for(const x of base)add(...x);let changed=true;while(changed){changed=false;for(const [a,b,u] of [...m.values()])for(const [c,d,w] of base)if(key(b)===key(c)&&add(a,d,u.concat(w)))changed=true}
    if(path.star){const nodes=new Set();const ns=[];for(const t of DATA)for(const z of [t[0],t[2]])if(typeof z==='string'&&!nodes.has(z)){nodes.add(z);ns.push(z)}for(const z of ns)add(z,z,[])}
    return [...m.values()]}
  return [];
}
const isVar=t=>typeof t==='string'&&t[0]==='?';
const key=t=>t==null?'∅':typeof t==='string'?t:('n' in t?'n:'+t.n:'l:'+t.l+'@'+(t.lang||''));
const show=t=>{if(t==null)return '';if(typeof t==='string')return t.startsWith('mailto:')?'<'+t+'>':t;if('n' in t)return String(t.n);return '"'+t.l+'"'+(t.lang?'@'+t.lang:'')};
const val=t=>t==null?undefined:typeof t==='string'?t:('n' in t?t.n:t.l);
// valutazione
function matchTriple(pat,b){
  const out=[];
  if(typeof pat[1]==='object'){for(const [a,o,u] of pairs(pat[1])){const nb=Object.assign({},b.v);let ok=true;
    for(const [p,t] of [[pat[0],a],[pat[2],o]]){if(isVar(p)){if(p in nb){if(key(nb[p])!==key(t))ok=false}else nb[p]=t}else if(key(p)!==key(t))ok=false}
    if(ok)out.push({v:nb,u:b.u.concat(u)})}return out}
  DATA.forEach((tr,i)=>{
    const nb=Object.assign({},b.v); let ok=true;
    for(let k=0;k<3&&ok;k++){const p=pat[k],t=tr[k];
      if(isVar(p)){if(p in nb){if(key(nb[p])!==key(t))ok=false}else nb[p]=t}
      else if(key(p)!==key(t))ok=false}
    if(ok)out.push({v:nb,u:b.u.concat([i])});
  });
  return out;
}
function compat(a,b){for(const k in b.v)if(k in a.v&&key(a.v[k])!==key(b.v[k]))return false;return true}
function merge(a,b){return {v:Object.assign({},a.v,b.v),u:a.u.concat(b.u)}}
function evalP(p,sols){
  if(p.bgp){let s=sols;for(const t of p.bgp){const n=[];for(const b of s)n.push(...matchTriple(t,b));s=n}return s}
  if(p.group){let s=sols;const filters=[];
    for(const q of p.group){
      if(q.filter){filters.push(q.filter);continue}
      if(q.bind){s=s.map(b=>{const x=q.bind.f(b.v);const v=Object.assign({},b.v);if(x!==undefined)v[q.bind.as]=x;return {v,u:b.u}});continue}
      if(q.values){const n=[];for(const b of s)for(const val of q.values.list){const r={v:{[q.values.v]:val},u:[]};if(compat(b,r))n.push(merge(b,r))}s=n;continue}
      if(q.optional){const n=[];for(const b of s){const ext=evalP(q.optional,[b]);if(ext.length)n.push(...ext);else n.push(b)}s=n;continue}
      if(q.minus){const right=evalP(q.minus,[{v:{},u:[]}]);s=s.filter(b=>!right.some(r=>{let shared=false;for(const k in r.v)if(k in b.v)shared=true;return shared&&compat(b,r)}));continue}
      s=evalP(q,s)}
    for(const f of filters)s=s.filter(b=>{try{return !!f(b.v,x=>evalP(x,[b]).length>0)}catch(e){return false}});
    return s}
  if(p.union){const n=[];for(const q of p.union)n.push(...evalP(q,sols));return n}
  return sols;
}
function run(q){
  const trace=[];
  let s=evalP(q.where,[{v:{},u:[]}]);
  trace.push(['Unificazione del graph pattern (FILTER compresi)',s.length]);
  if(q.group){const g=new Map();for(const b of s){const k=q.group.map(v=>key(b.v[v])).join('|');if(!g.has(k))g.set(k,[]);g.get(k).push(b)}
    s=[...g.values()].map(rows=>{const v={};q.group.forEach(x=>v[x]=rows[0].v[x]);for(const a of q.agg)v[a.as]=a.f(rows.map(r=>r.v));return {v,u:[].concat(...rows.map(r=>r.u))}});
    if(q.having)s=s.filter(b=>q.having(b.v));
    trace.push(['GROUP BY'+(q.having?' e HAVING':'')+': una riga per gruppo',s.length])}
  if(q.order){s=s.slice().sort((a,b)=>{for(const o of q.order){const x=val(a.v[o.v]),y=val(b.v[o.v]);if(x===y)continue;if(x===undefined)return o.desc?1:-1;if(y===undefined)return o.desc?-1:1;const c=x<y?-1:1;return o.desc?-c:c}return 0});trace.push(['ORDER BY',s.length])}
  if(q.form==='select'){
    const vars=q.vars;
    s=s.map(b=>{const v={};for(const x of vars)v[x]=b.v[x];return {v,u:b.u}});
    trace.push(['Proiezione sulle variabili della SELECT',s.length]);
    if(q.distinct){const seen=new Set();s=s.filter(b=>{const k=vars.map(x=>key(b.v[x])).join('|');if(seen.has(k))return false;seen.add(k);return true});trace.push(['DISTINCT',s.length])}
  }
  if(q.offset){s=s.slice(q.offset);trace.push(['OFFSET '+q.offset,s.length])}
  if(q.limit!=null){s=s.slice(0,q.limit);trace.push(['LIMIT '+q.limit,s.length])}
  return {s,trace};
}
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=(b,v)=>b[v]&&('n' in b[v])?b[v].n:NaN;
const str=(b,v)=>b[v]==null?'':(typeof b[v]==='string'?b[v]:String(b[v].l!=null?b[v].l:b[v].n));
/* ===== Query del capitolo 08 ===== */
const Q08=[
{t:'Un solo triple pattern',sl:'Slide 5',txt:`PREFIX : <${P}>
SELECT ?x
WHERE { ?x :worksIn :tor_vergata . }`,form:'select',vars:['?x'],where:{group:[{bgp:[['?x',':worksIn',':tor_vergata']]}]},
d:'Il pattern ha un solo triple pattern con una variabile. Ogni tripla del grafo che coincide con il pattern, una volta sostituito ?x, dà una soluzione: le triple :worksIn verso :tor_vergata sono due, quindi le soluzioni sono due. Carla lavora alla Sapienza e non unifica.'},
{t:'Due triple pattern sullo stesso soggetto',sl:'Slide 6-7',txt:`SELECT ?x ?nome
WHERE { ?x :worksIn :tor_vergata ;
           :name ?nome . }`,form:'select',vars:['?x','?nome'],where:{group:[{bgp:[['?x',':worksIn',':tor_vergata'],['?x',':name','?nome']]}]},
d:'Il punto e virgola ripete il soggetto: sono due triple pattern che devono valere insieme con lo stesso valore di ?x. La sostituzione S = {?x → :anna, ?nome → "Anna Rossi"} rende entrambe le triple presenti nel grafo, quindi S(GP) è un sottografo di G. Clicca una riga per vedere le triple che la rendono vera.'},
{t:'Join attraverso una variabile',sl:'Slide 6',txt:`SELECT ?a ?c
WHERE { ?a foaf:knows ?b .
        ?b foaf:knows ?c . }`,form:'select',vars:['?a','?c'],where:{group:[{bgp:[['?a','foaf:knows','?b'],['?b','foaf:knows','?c']]}]},
d:'La variabile ?b compare in due triple: in una come oggetto, nell\'altra come soggetto. Così il pattern descrive un cammino di due archi foaf:knows (come una catena di proprietà del capitolo 07, ma calcolata dalla query). Si noti la soluzione ?a = :anna, ?c = :anna: anna conosce bruno che conosce anna. Nulla nel pattern vieta che ?a e ?c coincidano.'},
{t:'Letterale con tag di lingua',sl:'Slide 11',txt:`SELECT ?u
WHERE { ?u :label "Università di Roma Tor Vergata"@it . }`,form:'select',vars:['?u'],where:{group:[{bgp:[['?u',':label',LG('Università di Roma Tor Vergata','it')]]}]},
d:'Un letterale con tag di lingua unifica solo se si indica anche la lingua con @. Senza @it il pattern cercherebbe un letterale semplice e non troverebbe niente: è un errore frequente all\'esame.'},
{t:'FILTER su un numero',sl:'Slide 13-14',txt:`SELECT ?nome ?eta
WHERE { ?x :name ?nome ;
           :age ?eta .
        FILTER (?eta < 40) }`,form:'select',vars:['?nome','?eta'],where:{group:[{bgp:[['?x',':name','?nome'],['?x',':age','?eta']]},{filter:b=>num(b,'?eta')<40}]},
d:'Il pattern da solo dà quattro soluzioni, una per persona. FILTER le scarta tutte tranne quelle in cui il valore di ?eta è minore di 40. Il filtro non aggiunge mai soluzioni, le toglie soltanto. Guarda la traccia: 4 soluzioni prima del filtro, 2 dopo.'},
{t:'FILTER con regex',sl:'Slide 13-14',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        FILTER regex(?nome, "Ver") }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{filter:b=>/Ver/.test(str(b,'?nome'))}]},
d:'regex verifica se il testo contiene un\'espressione regolare (qui la semplice sequenza "Ver"). Con un terzo argomento "i" il confronto ignorerebbe maiuscole e minuscole.'},
{t:'OPTIONAL',sl:'Slide 16',txt:`SELECT ?nome ?mbox
WHERE { ?x :name ?nome .
        OPTIONAL { ?x foaf:mbox ?mbox } }`,form:'select',vars:['?nome','?mbox'],where:{group:[{bgp:[['?x',':name','?nome']]},{optional:{group:[{bgp:[['?x','foaf:mbox','?mbox']]}]}}]},
d:'Restituisce tutti quelli che hanno un nome e, se c\'è, la mailbox. Bruno e Dario non hanno foaf:mbox: senza OPTIONAL sparirebbero dal risultato; con OPTIONAL restano, con ?mbox non istanziata (cella vuota). È il caso della slide 10: una variabile non deve per forza avere un valore.'},
{t:'Negazione per fallimento: OPTIONAL + !BOUND',sl:'Slide 14 e 16',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        OPTIONAL { ?x foaf:mbox ?mbox }
        FILTER (!BOUND(?mbox)) }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{optional:{group:[{bgp:[['?x','foaf:mbox','?mbox']]}]}},{filter:b=>b['?mbox']===undefined}]},
d:'È la "negation-as-failure" segnalata alla slide 14. OPTIONAL porta con sé tutti, con o senza mailbox; FILTER tiene solo le righe in cui ?mbox non è stata istanziata. Risultato: chi non ha una mailbox nel grafo. Attenzione al mondo aperto: la query dice chi non ha una mailbox nei dati, non chi non ce l\'ha nella realtà.'},
{t:'UNION',sl:'Slide 17',txt:`SELECT ?x
WHERE { { ?x a :Professor } UNION { ?x a :Researcher } }`,form:'select',vars:['?x'],where:{group:[{union:[{group:[{bgp:[['?x','a',':Professor']]}]},{group:[{bgp:[['?x','a',':Researcher']]}]}]}]},
d:'Basta che uno dei due pattern unifichi. Le soluzioni sono l\'unione delle soluzioni dei due gruppi: due professori più un ricercatore. Dario, studente, non unifica con nessuno dei due.'},
{t:'DISTINCT',sl:'Slide 25',txt:`SELECT DISTINCT ?u
WHERE { ?x :worksIn ?u . }`,form:'select',distinct:true,vars:['?u'],where:{group:[{bgp:[['?x',':worksIn','?u']]}]},
d:'Il pattern dà tre soluzioni (anna, bruno, carla). Dopo la proiezione su ?u restano :tor_vergata, :tor_vergata, :sapienza; DISTINCT elimina il duplicato. Con REDUCED il motore potrebbe eliminarlo o no.'},
{t:'ORDER BY, OFFSET e LIMIT',sl:'Slide 23-26',txt:`SELECT ?nome ?eta
WHERE { ?x :name ?nome ; :age ?eta . }
ORDER BY DESC(?eta)
LIMIT 2 OFFSET 1`,form:'select',vars:['?nome','?eta'],order:[{v:'?eta',desc:true}],offset:1,limit:2,where:{group:[{bgp:[['?x',':name','?nome'],['?x',':age','?eta']]}]},
d:'I modificatori si applicano nell\'ordine della slide 23: prima l\'ordinamento (dal più anziano), poi la proiezione, poi OFFSET 1 salta la prima soluzione (Anna, 52), infine LIMIT 2 ne tiene due. La traccia mostra il numero di soluzioni dopo ogni passo.'},
{t:'ASK',sl:'Slide 27',txt:`ASK { :dario :worksIn ?u }`,form:'ask',where:{group:[{bgp:[[':dario',':worksIn','?u']]}]},
d:'ASK risponde solo vero o falso: c\'è almeno un\'unificazione? Dario non ha alcuna tripla :worksIn, quindi la risposta è false. Per il mondo aperto, false vuol dire "non risulta nei dati".'},
{t:'CONSTRUCT',sl:'Slide 28',txt:`CONSTRUCT { ?p a foaf:Person }
WHERE { ?p a :Professor }`,form:'construct',tpl:[['?p','a','foaf:Person']],where:{group:[{bgp:[['?p','a',':Professor']]}]},
d:'Per ogni soluzione della WHERE, il template produce una tripla sostituendo le variabili. Il risultato non è una tabella ma un nuovo grafo RDF: qui i professori diventano istanze di foaf:Person, come nell\'esempio della slide 28 con stx:Person.'}
];
/* ===== Query del capitolo 09 (SPARQL 1.1) ===== */
const Q09=[
{t:'COUNT e GROUP BY',sl:'Aggregazione',txt:`SELECT ?u (COUNT(?x) AS ?n)
WHERE { ?x :worksIn ?u . }
GROUP BY ?u`,form:'select',vars:['?u','?n'],group:['?u'],agg:[{as:'?n',f:rows=>N(rows.length)}],where:{group:[{bgp:[['?x',':worksIn','?u']]}]},
d:'Le soluzioni del pattern (tre) vengono divise in gruppi con lo stesso valore di ?u; per ogni gruppo COUNT conta le righe. Il risultato ha una riga per gruppo.'},
{t:'AVG con HAVING',sl:'Aggregazione',txt:`SELECT ?u (AVG(?eta) AS ?media)
WHERE { ?x :worksIn ?u ; :age ?eta . }
GROUP BY ?u
HAVING (AVG(?eta) > 45)`,form:'select',vars:['?u','?media'],group:['?u'],agg:[{as:'?media',f:rows=>N(rows.reduce((s,r)=>s+r['?eta'].n,0)/rows.length)}],having:b=>b['?media'].n>45,where:{group:[{bgp:[['?x',':worksIn','?u'],['?x',':age','?eta']]}]},
d:'HAVING è il FILTER dei gruppi: si applica dopo l\'aggregazione. Tor Vergata ha media (52+34)/2 = 43 e viene scartata; la Sapienza ha 47 e resta.'},
{t:'FILTER NOT EXISTS',sl:'Negazione',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        FILTER NOT EXISTS { ?x foaf:mbox ?m } }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{filter:(b,exists)=>!exists({group:[{bgp:[['?x','foaf:mbox','?m']]}]})}]},
d:'Lo stesso risultato della negazione per fallimento del capitolo 08, scritto in modo diretto: per ogni soluzione si controlla che il pattern interno, con le variabili già sostituite, non abbia soluzioni.'},
{t:'MINUS',sl:'Negazione',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        MINUS { ?x foaf:mbox ?m } }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{minus:{group:[{bgp:[['?x','foaf:mbox','?m']]}]}}]},
d:'MINUS calcola a parte le soluzioni del pattern di destra e toglie da sinistra quelle compatibili che condividono almeno una variabile (qui ?x). In questo caso il risultato coincide con NOT EXISTS.'},
{t:'MINUS senza variabili in comune',sl:'Negazione',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        MINUS { ?y foaf:mbox ?m } }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{minus:{group:[{bgp:[['?y','foaf:mbox','?m']]}]}}]},
d:'Qui il pattern di destra non ha variabili in comune con quello di sinistra: MINUS non toglie niente e tornano tutte e quattro le persone. Con FILTER NOT EXISTS { ?y foaf:mbox ?m } invece il risultato sarebbe vuoto, perché qualcuno con una mailbox esiste. È la differenza tra le due negazioni.'},
{t:'FILTER NOT EXISTS senza variabili in comune',sl:'Negazione',txt:`SELECT ?nome
WHERE { ?x :name ?nome .
        FILTER NOT EXISTS { ?y foaf:mbox ?m } }`,form:'select',vars:['?nome'],where:{group:[{bgp:[['?x',':name','?nome']]},{filter:(b,exists)=>!exists({group:[{bgp:[['?y','foaf:mbox','?m']]}]})}]},
d:'Confronta con la query precedente: il pattern interno ha soluzioni (anna e carla hanno una mailbox) indipendentemente da ?x, quindi NOT EXISTS è falso per ogni riga e il risultato è vuoto.'}
,{t:'Property path: foaf:knows+',sl:'Slide 16',txt:`SELECT DISTINCT ?nome
WHERE { :dario foaf:knows+/:name ?nome . }`,form:'select',distinct:true,vars:['?nome'],where:{group:[{bgp:[[':dario',{seq:[{plus:'foaf:knows'},':name']},'?nome']]}]},
d:'Il nome di tutti quelli raggiungibili da dario con uno o più archi foaf:knows, e poi un arco :name. Dario conosce solo Bruno, ma Bruno conosce Anna e Carla, e Anna conosce di nuovo Bruno: il path li raccoglie tutti. Con una query 1.0 servirebbe una UNION per ogni lunghezza possibile, senza sapere quando fermarsi.'},
{t:'Property path: rdf:type/rdfs:subClassOf*',sl:'Slide 16',txt:`SELECT ?x ?type
WHERE { ?x rdf:type/rdfs:subClassOf* ?type . }
ORDER BY ?x`,form:'select',vars:['?x','?type'],order:[{v:'?x'}],where:{group:[{bgp:[['?x',{seq:['a',{star:'rdfs:subClassOf'}]},'?type']]}]},
d:'Per ogni istanza, tutte le sue classi, anche quelle che si dedurrebbero dalla gerarchia: zero passi di subClassOf danno la classe dichiarata, uno o più passi le superclassi. È il ragionamento RDFS del capitolo 04 calcolato da una query, senza ragionatore.'},
{t:'Property path inverso: ^',sl:'Slide 15',txt:`SELECT ?x ?y
WHERE { ?x foaf:knows/^foaf:knows ?y .
        FILTER (?x != ?y) }`,form:'select',vars:['?x','?y'],where:{group:[{bgp:[['?x',{seq:['foaf:knows',{inv:'foaf:knows'}]},'?y']]},{filter:b=>key(b['?x'])!==key(b['?y'])}]},
d:'Coppie di persone diverse che conoscono qualcuno in comune: si va avanti con foaf:knows e si torna indietro con ^foaf:knows. È l\'esempio della slide 15, con ?gen1 sostituita dal path.'},
{t:'BIND',sl:'Slide 18',txt:`SELECT ?nome ?fra10
WHERE { ?x :name ?nome ; :age ?eta .
        BIND (?eta + 10 AS ?fra10)
        FILTER (?fra10 > 50) }`,form:'select',vars:['?nome','?fra10'],where:{group:[{bgp:[['?x',':name','?nome'],['?x',':age','?eta']]},{bind:{as:'?fra10',f:b=>b['?eta']?N(b['?eta'].n+10):undefined}},{filter:b=>b['?fra10']&&b['?fra10'].n>50}]},
d:'BIND calcola un\'espressione e ne assegna il valore a una variabile nuova, che si può poi usare nel FILTER, come ?price nella slide 18. La variabile non deve essere già usata prima nella query.'},
{t:'VALUES',sl:'Slide 19',txt:`SELECT ?x ?nome
WHERE { VALUES ?x { :anna :dario }
        ?x :name ?nome . }`,form:'select',vars:['?x','?nome'],where:{group:[{values:{v:'?x',list:[':anna',':dario']}},{bgp:[['?x',':name','?nome']]}]},
d:'VALUES dà alla variabile un elenco di valori: ?x vale prima :anna e poi :dario, e il resto del pattern viene unificato per ciascuno, come :book1 e :book3 nella slide 19.'},
{t:'DELETE + INSERT',sl:'Slide 23',txt:`DELETE { ?x :worksIn :tor_vergata }
INSERT { ?x :worksIn :uniroma2 }
WHERE  { ?x :worksIn :tor_vergata }`,form:'update',del:[['?x',':worksIn',':tor_vergata']],ins:[['?x',':worksIn',':uniroma2']],where:{group:[{bgp:[['?x',':worksIn',':tor_vergata']]}]},
d:'Un rename come nella slide 23: la WHERE trova le soluzioni, poi per ognuna si cancellano le triple del template DELETE e si inseriscono quelle del template INSERT, con le stesse sostituzioni.'}
];
function table(vars,rows){
  return '<table class="labres"><thead><tr>'+vars.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+
    (rows.length?rows.map((r,i)=>'<tr data-i="'+i+'" tabindex="0">'+vars.map(v=>'<td>'+(r.v[v]==null?'<span class="unb">non istanziata</span>':esc(show(r.v[v])))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+vars.length+'"><i>Nessuna soluzione</i></td></tr>')+'</tbody></table>';
}
function mount(box){
  const Q=box.dataset.lab==='09'?Q09:Q08;
  const dataRows=DATA.map((t,i)=>'<tr data-t="'+i+'"><td>'+esc(show(t[0]))+'</td><td>'+esc(show(t[1]))+'</td><td>'+esc(show(t[2]))+'</td></tr>').join('');
  box.innerHTML='<div class="labhead"><b>Laboratorio SPARQL</b><span>Scegli una query: il risultato è calcolato qui, sul grafo a destra. Clicca una riga del risultato per vedere quali triple la rendono vera.</span></div>'+
   '<div class="labq" role="group" aria-label="Query">'+Q.map((q,i)=>'<button type="button" data-q="'+i+'">'+esc(q.t)+'</button>').join('')+'</div>'+
   '<div class="labgrid"><div class="labmain"><pre class="labtxt"><code></code></pre><p class="labd"></p><div class="labout"></div><ol class="labtrace"></ol></div>'+
   '<div class="labdata"><b>Grafo interrogato</b> <small>(dati di esempio, prefisso : = st_example#)</small><table><thead><tr><th>soggetto</th><th>predicato</th><th>oggetto</th></tr></thead><tbody>'+dataRows+'</tbody></table></div></div>';
  const code=box.querySelector('.labtxt code'),d=box.querySelector('.labd'),out=box.querySelector('.labout'),tr=box.querySelector('.labtrace');
  const hi=u=>{for(const r of box.querySelectorAll('.labdata tr[data-t]'))r.classList.toggle('hit',u.includes(+r.dataset.t))};
  function pick(i){
    for(const b of box.querySelectorAll('.labq button'))b.setAttribute('aria-pressed',b.dataset.q==i);
    const q=Q[i],{s,trace}=run(q);
    code.textContent=q.txt; d.innerHTML='<span class="sl2">'+esc(q.sl)+'</span> '+esc(q.d);
    if(q.form==='ask')out.innerHTML='<p class="labask">Risultato: <b>'+(s.length>0)+'</b></p>';
    else if(q.form==='construct'){
      const seen=new Set(),ts=[];for(const b of s)for(const t of q.tpl){const x=t.map(z=>isVar(z)?b.v[z]:z);if(x.some(z=>z==null))continue;const k=x.map(key).join(' ');if(!seen.has(k)){seen.add(k);ts.push(x)}}
      out.innerHTML='<p class="labask">Grafo costruito ('+ts.length+' triple):</p><pre><code>'+ts.map(x=>esc(x.map(show).join(' ')+' .')).join('\n')+'</code></pre>';}
    else if(q.form==='update'){
      const inst=tpl=>{const r=[],seen=new Set();for(const b of s)for(const t of tpl){const x=t.map(z=>isVar(z)?b.v[z]:z);if(x.some(z=>z==null))continue;const k=x.map(key).join(' ');if(!seen.has(k)){seen.add(k);r.push(x)}}return r};
      const del=inst(q.del||[]),ins=inst(q.ins||[]);
      out.innerHTML='<p class="labask">Triple rimosse ('+del.length+'):</p><pre class="labdel"><code>'+(del.map(x=>esc('- '+x.map(show).join(' ')+' .')).join('\n')||'nessuna')+'</code></pre><p class="labask">Triple inserite ('+ins.length+'):</p><pre class="labins"><code>'+(ins.map(x=>esc('+ '+x.map(show).join(' ')+' .')).join('\n')||'nessuna')+'</code></pre><p class="hint">Il grafo del laboratorio non viene modificato davvero: qui vedi soltanto che cosa cambierebbe.</p>';}
    else out.innerHTML=table(q.vars,s);
    tr.innerHTML=trace.map(([a,n])=>'<li>'+esc(a)+': <b>'+n+'</b> '+(n===1?'soluzione':'soluzioni')+'</li>').join('');
    hi([].concat(...s.map(r=>r.u)));
    for(const row of out.querySelectorAll('tr[data-i]')){const f=()=>{for(const r of out.querySelectorAll('tr'))r.classList.remove('sel');row.classList.add('sel');hi(s[+row.dataset.i].u)};row.addEventListener('click',f);row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})}
  }
  box.querySelector('.labq').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.q)});
  pick(0);
}
for(const box of document.querySelectorAll('.lab[data-lab]'))mount(box);
})();
