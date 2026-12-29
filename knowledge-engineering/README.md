# Knowledge Engineering

Libro di studio del corso di Knowledge Engineering (prof. Armando Stellato, con Manuel Fiorelli e Andrea Turbati), Laurea Magistrale in Informatica, Tor Vergata.

Apri **[index.html](index.html)**: da lì trovi l'indice per argomenti, la ricerca, le modalità d'esame e il glossario. Il menu in alto a sinistra apre l'indice da ogni pagina.

## Cosa c'è in questa cartella

| Cartella / file | Cosa contiene |
|---|---|
| `index.html` | pagina iniziale del libro |
| `capitoli/` | una pagina per argomento (i capitoli che si continuano stanno insieme: OWL, SPARQL, SKOS) |
| `css/`, `js/` | aspetto grafico ed esercizi interattivi |
| `sorgenti/` | i testi dei capitoli e lo script che costruisce il libro; servono solo per modificarlo |

## Capitoli

| Argomento | Pagina |
|---|---|
| Le basi | [02 Open Data](capitoli/02-open-data.html), [03 Web Semantico](capitoli/03-web-semantico.html) |
| Rappresentare la conoscenza | [04 RDF e RDFS](capitoli/04-rdf-rdfs.html), [05 + 07 OWL e OWL 2](capitoli/05-07-owl.html) |
| Pubblicare e interrogare i dati | [06 Linked Open Data](capitoli/06-linked-open-data.html), [08 + 09 SPARQL](capitoli/08-09-sparql.html) |
| Vocabolari e lessici | [10 + 11 SKOS](capitoli/10-11-skos.html), [12 OntoLex-Lemon](capitoli/12-ontolex-lemon.html) |
| Strumenti e pratica | [13 RDF4J](capitoli/13-rdf4j.html), [14 GraphDB e LOV](capitoli/14-graphdb-lov.html), [15 Esercizi di reasoning](capitoli/15-esercizi-reasoning.html), [16 SHACL](capitoli/16-shacl.html), [17 Protégé e VocBench](capitoli/17-protege-vocbench.html) |

## Rigenerare il libro

Dalla cartella `knowledge-engineering`:
```
python3 sorgenti/tools/build.py sorgenti .
```
Il primo argomento è la cartella che contiene `src/`, il secondo quella in cui scrivere il libro. Ogni capitolo è in `src/cap-NN.html`; i grafi sono scritti come `<!--G {json} G-->` e disegnati da `tools/graph.py`.
