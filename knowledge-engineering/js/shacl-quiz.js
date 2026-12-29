/* "Chi viola la shape?": gli esempi del deck 16 (SHACL by example), con gli esiti segnati nelle slide */
(function(){
const EX=[
 {t:'Il primo esempio',s:'4',shape:':UserShape a sh:NodeShape ;\n  sh:targetNode :alice, :bob, :carol ;\n  sh:property [ sh:path schema:name ;\n    sh:minCount 1; sh:maxCount 1; sh:datatype xsd:string ] ;\n  sh:property [ sh:path schema:email ;\n    sh:minCount 1; sh:maxCount 1; sh:nodeKind sh:IRI ] .',
  nodes:[[':alice','schema:name "Alice Cooper" ;\nschema:email &lt;mailto:alice@mail.org&gt; .',0,'Ha esattamente un nome stringa e un\'email IRI.'],
         [':bob','schema:firstName "Bob" ;\nschema:email &lt;mailto:bob@mail.org&gt; .',1,'Non ha schema:name (firstName è un\'altra proprietà): viola sh:minCount 1.'],
         [':carol','schema:name "Carol" ;\nschema:email "carol@mail.org" .',1,'L\'email è un letterale, non un IRI: viola sh:nodeKind sh:IRI.']]},
 {t:'Node shape',s:'10',shape:':User a sh:NodeShape ;\n  sh:nodeKind sh:IRI .',
  nodes:[[':alice',':alice a :User .',0,'È un IRI.'],['&lt;http://example.org/bob&gt;','a :User .',0,'È un IRI scritto per esteso.'],['_:1','_:1 a :User .',1,'È un blank node: viola sh:nodeKind sh:IRI sul nodo focus.']]},
 {t:'Inverse path',s:'12',shape:':User a sh:NodeShape, rdfs:Class ;\n  sh:property [\n    sh:path [ sh:inversePath schema:follows ] ;\n    sh:nodeKind sh:IRI ] .',
  nodes:[[':alice',':alice a :User ; schema:follows :bob .',0,'Chi la segue è :carol, un IRI.'],[':bob',':bob a :User .',1,'Tra chi segue bob c\'è _:1, un blank node: il percorso inverso porta a un valore che non è IRI.'],[':carol',':carol a :User ; schema:follows :alice .',0,'Nessuno la segue: non ci sono valori da controllare.']],
  extra:'_:1 schema:follows :bob .'},
 {t:'Cardinalità',s:'14',shape:':User a sh:NodeShape ;\n  sh:property [ sh:path schema:follows ;\n    sh:minCount 2 ; sh:maxCount 3 ] .',
  nodes:[[':alice','schema:follows :bob, :carol .',0,'Due valori: tra 2 e 3.'],[':bob','schema:follows :alice .',1,'Un solo valore: meno di sh:minCount 2.'],[':carol','schema:follows :alice, :bob, :carol, :dave .',1,'Quattro valori: più di sh:maxCount 3.']]},
 {t:'Datatype',s:'15',shape:':User a sh:NodeShape ;\n  sh:property [ sh:path schema:birthDate ;\n    sh:datatype xsd:date ] .',
  nodes:[[':alice','schema:birthDate "1985-08-20"^^xsd:date .',0,'Data ben formata.'],[':bob','schema:birthDate "Unknown"^^xsd:date .',1,'"Unknown" non è una data valida: un letterale mal formato non soddisfa sh:datatype.'],[':carol','schema:birthDate 1990 .',1,'1990 in Turtle è un xsd:integer, non un xsd:date.']]},
 {t:'sh:class',s:'16',shape:':User a sh:NodeShape, rdfs:Class ;\n  sh:property [ sh:path schema:follows ;\n    sh:class :User ] .',
  nodes:[[':alice',':alice a :User ; schema:follows :bob .',0,'bob è un :Manager, sottoclasse di :User: per SHACL è un\'istanza (rdfs:subClassOf*/rdf:type).'],[':bob',':bob a :Manager ; schema:follows :alice .',0,'È anche lui un :User (via Manager), e segue alice, un :User.'],[':carol',':carol a :User ; schema:follows :alice, :dave .',1,'dave è un :Employee, non un :User.']],
  extra:':Manager rdfs:subClassOf :User .\n:dave a :Employee .'},
 {t:'nodeKind',s:'17',shape:':User a sh:NodeShape, rdfs:Class ;\n  sh:property [ sh:path schema:name ;\n    sh:nodeKind sh:Literal ] ;\n  sh:property [ sh:path schema:follows ;\n    sh:nodeKind sh:BlankNodeOrIRI ] ;\n  sh:nodeKind sh:IRI .',
  nodes:[[':alice',':alice a :User ;\nschema:name _:1 ; schema:follows :bob .',1,'Il nome è un blank node, non un letterale.'],[':bob',':bob a :User ; schema:name "Robert" ;\nschema:follows [ schema:name "Dave" ] .',0,'Nome letterale; segue un blank node, ammesso da BlankNodeOrIRI.'],[':carol',':carol a :User ; schema:name "Carol" ;\nschema:follows "Dave" .',1,'Segue un letterale: non è né blank node né IRI.'],['_:1','_:1 a :User .',1,'È un :User (quindi un nodo focus) ma è un blank node: viola sh:nodeKind sh:IRI della node shape.']]},
 {t:'hasValue e in',s:'18',shape:':User a sh:NodeShape, rdfs:Class ;\n  sh:property [ sh:path schema:affiliation ;\n    sh:hasValue :OurCompany ] ;\n  sh:property [ sh:path schema:gender ;\n    sh:in (schema:Male schema:Female) ] .',
  nodes:[[':alice','schema:affiliation :OurCompany ;\nschema:gender schema:Female .',0,'Affiliazione giusta, genere tra quelli ammessi.'],[':bob','schema:affiliation :AnotherCompany ;\nschema:gender schema:Male .',1,'Non ha il valore :OurCompany: viola sh:hasValue.'],[':carol','schema:affiliation :OurCompany ;\nschema:gender schema:Unknown .',1,'schema:Unknown non è nella lista di sh:in.']]},
 {t:'sh:node',s:'19',shape:':User a sh:NodeShape, rdfs:Class ;\n  sh:property [ sh:path schema:worksFor ;\n    sh:node :Company ] .\n:Company a sh:Shape ;\n  sh:property [ sh:path schema:name ;\n    sh:datatype xsd:string ] .',
  nodes:[[':alice',':alice a :User ;\nschema:worksFor :OurCompany .',0,':OurCompany ha nome stringa, quindi è conforme a :Company.'],[':bob',':bob a :User ;\nschema:worksFor :Another .',1,':Another ha nome 23 (intero): non è conforme a :Company, quindi bob viola sh:node.']],
  extra:':OurCompany schema:name "OurCompany" .\n:Another schema:name 23 .'},
 {t:'sh:class al posto della ricorsione',s:'21',shape:':User a sh:NodeShape ;\n  sh:property [ sh:path schema:worksFor ;\n    sh:class :Company ] .\n:Company a sh:Shape ;\n  sh:property [ sh:path schema:name ;\n    sh:datatype xsd:string ] ;\n  sh:property [ sh:path schema:employee ;\n    sh:class :User ] .',
  nodes:[[':alice',':alice a :User ;\nschema:worksFor :OneCompany .',0,':OneCompany è dichiarata di tipo :Company.'],[':bob',':bob a :User ;\nschema:worksFor :OneCompany .',0,'Come alice.'],[':carol',':carol a :User ;\nschema:worksFor :Something .',1,':Something non ha rdf:type :Company.']],
  extra:':OneCompany a :Company ; schema:name "One" ;\n  schema:employee :alice, :bob, :carol .'},
 {t:'or',s:'24',shape:':User a sh:NodeShape ;\n  sh:or (\n    [ sh:property [ sh:predicate foaf:name ; sh:minCount 1 ] ]\n    [ sh:property [ sh:predicate schema:name ; sh:minCount 1 ] ]\n  ) .',
  nodes:[[':alice','schema:name "Alice" .',0,'Soddisfa la seconda alternativa.'],[':bob','foaf:name "Robert" .',0,'Soddisfa la prima alternativa.'],[':carol','rdfs:label "Carol" .',1,'Non ha né foaf:name né schema:name: nessuna alternativa è soddisfatta.']]},
 {t:'not',s:'25',shape:':NotFoaf a sh:NodeShape ;\n  sh:not [ a sh:Shape ;\n    sh:property [ sh:predicate foaf:name ; sh:minCount 1 ] ] .',
  nodes:[[':alice','schema:name "Alice" .',0,'Non ha foaf:name, quindi non soddisfa la shape negata.'],[':bob','foaf:name "Robert" .',1,'Ha foaf:name: soddisfa la shape dentro sh:not, quindi viola :NotFoaf.'],[':carol','rdfs:label "Carol" .',0,'Non ha foaf:name.']]},
 {t:'Intervalli',s:'27',shape:':Rating a sh:NodeShape ;\n  sh:property [ sh:path schema:ratingValue ;\n    sh:minInclusive 1 ; sh:maxInclusive 5 ;\n    sh:datatype xsd:integer ] .',
  nodes:[[':bad','schema:ratingValue 1 .',0,'1 è incluso (minInclusive).'],[':average','schema:ratingValue 3 .',0,'Tra 1 e 5.'],[':veryGood','schema:ratingValue 5 .',0,'5 è incluso (maxInclusive).'],[':zero','schema:ratingValue 0 .',1,'0 è minore di sh:minInclusive 1.']]},
 {t:'Lunghezza',s:'29',shape:':User a sh:NodeShape ;\n  sh:property [ sh:path schema:name ;\n    sh:minLength 4 ; sh:maxLength 10 ] .',
  nodes:[[':alice','schema:name "Alice" .',0,'5 caratteri.'],[':bob','schema:name "Bob" .',1,'3 caratteri: meno di sh:minLength 4.'],[':carol','schema:name :Carol .',0,'È un IRI: si controlla la sua rappresentazione come stringa, che è abbastanza lunga.'],[':strange','schema:name _:strange .',1,'Un blank node non ha rappresentazione stringa: minLength e maxLength non si applicano e la violazione è segnalata.']]},
 {t:'pattern',s:'30',shape:':Product a sh:NodeShape ;\n  sh:property [ sh:path schema:productID ;\n    sh:pattern "^P\\\\d{3,4}" ; sh:flags "i" ] .',
  nodes:[[':car','schema:productID "P2345" .',0,'P seguita da 4 cifre.'],[':bus','schema:productID "p567" .',0,'p minuscola, ma il flag "i" ignora maiuscole e minuscole.'],[':truck','schema:productID "P12" .',1,'Solo 2 cifre: ne servono 3 o 4.'],[':bike','schema:productID "B123" .',1,'Non comincia per P.']]},
 {t:'uniqueLang',s:'31',shape:':Country a sh:NodeShape ;\n  sh:property [ sh:path schema:name ;\n    sh:uniqueLang true ] .',
  nodes:[[':spain','schema:name "Spain"@en, "España"@es .',0,'Lingue diverse.'],[':france','schema:name "France"@en, "Francia"@es .',0,'Lingue diverse.'],[':usa','schema:name "USA"@en, "United States"@en .',1,'Due nomi con lo stesso tag @en.']]},
 {t:'equals e disjoint',s:'32',shape:':User a sh:NodeShape ;\n  sh:property [ sh:path schema:givenName ;\n    sh:equals foaf:firstName ] ;\n  sh:property [ sh:path schema:givenName ;\n    sh:disjoint schema:lastName ] .',
  nodes:[[':alice','schema:givenName "Alice"; schema:lastName "Cooper";\nfoaf:firstName "Alice" .',0,'givenName = firstName, e diverso da lastName.'],[':bob','schema:givenName "Bob"; schema:lastName "Smith";\nfoaf:firstName "Robert" .',1,'"Bob" e "Robert" sono diversi: viola sh:equals.'],[':carol','schema:givenName "Carol"; schema:lastName "Carol";\nfoaf:firstName "Carol" .',1,'givenName e lastName hanno un valore in comune: viola sh:disjoint.']]},
 {t:'Shape chiusa',s:'33',shape:':User a sh:NodeShape ;\n  sh:closed true ;\n  sh:ignoredProperties ( rdf:type ) ;\n  sh:property [ sh:path schema:givenName ] ;\n  sh:property [ sh:path schema:lastName ] .',
  nodes:[[':alice','schema:givenName "Alice"; schema:lastName "Cooper" .',0,'Solo proprietà elencate.'],[':bob',':bob a :Employee ;\nschema:givenName "Bob"; schema:lastName "Smith" .',0,'rdf:type è tra le ignoredProperties.'],[':carol','schema:givenName "Carol"; schema:lastName "King";\nrdfs:label "Carol" .',1,'rdfs:label non è tra le proprietà ammesse da una shape chiusa.']]}
];
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(box){
  box.innerHTML='<div class="labhead"><b>Chi viola la shape?</b><span>Gli esempi delle slide, con l\'esito che le slide segnano. Per ogni nodo scegli conforme o viola, poi premi Verifica.</span></div>'+
  '<div class="labq">'+EX.map((e,i)=>'<button type="button" data-i="'+i+'" aria-pressed="false">'+esc(e.t)+' <span class="sl2">slide '+e.s+'</span></button>').join('')+'</div><div class="shbody"></div>';
  const body=box.querySelector('.shbody');
  function show(i){
    const e=EX[i];
    for(const b of box.querySelectorAll('.labq button'))b.setAttribute('aria-pressed',b.dataset.i==i);
    body.innerHTML='<div class="labgrid"><div><b>Shapes graph</b><pre><code>'+esc(e.shape)+'</code></pre>'+(e.extra?'<b>Altri dati</b><pre><code>'+esc(e.extra)+'</code></pre>':'')+'</div><div><b>Data graph</b><ul class="shnodes">'+
    e.nodes.map((n,j)=>'<li data-j="'+j+'"><code class="shn">'+n[0]+'</code><pre><code>'+n[1]+'</code></pre><span class="shch"><label><input type="radio" name="sh'+i+'_'+j+'" value="0"> conforme</label> <label><input type="radio" name="sh'+i+'_'+j+'" value="1"> viola</label></span><p class="shwhy" hidden></p></li>').join('')+
    '</ul><p><button type="button" class="shgo">Verifica</button></p><p class="labres shsum" aria-live="polite"></p></div></div>';
    body.querySelector('.shgo').addEventListener('click',()=>{
      let ok=0;
      e.nodes.forEach((n,j)=>{
        const li=body.querySelector('li[data-j="'+j+'"]'),v=li.querySelector('input:checked'),w=li.querySelector('.shwhy');
        const right=v&&(+v.value===n[2]);if(right)ok++;
        li.classList.toggle('err',!!n[2]);li.classList.toggle('good',!n[2]);
        w.hidden=false;w.innerHTML=(v?(right?'Giusto. ':'Non proprio. '):'')+'<b>'+(n[2]?'Viola':'Conforme')+'</b>: '+esc(n[3]);
      });
      body.querySelector('.shsum').textContent=(ok===1?'1 risposta giusta':ok+' risposte giuste')+' su '+e.nodes.length+'.';
    });
  }
  for(const b of box.querySelectorAll('.labq button'))b.addEventListener('click',()=>show(+b.dataset.i));
  show(0);
}
for(const box of document.querySelectorAll('.shacl'))mount(box);
})();
