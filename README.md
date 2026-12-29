# Biblioteca della Magistrale

Libri di studio in HTML, uno per materia, per la Laurea Magistrale in Informatica all'Università di Roma Tor Vergata.
Ogni libro segue le slide del corso in ordine, con spiegazioni collegate, grafi, esercizi interattivi e una verifica in stile esame per ogni capitolo.

## Libri

| Materia | Stato | Apri |
|---|---|---|
| Knowledge Engineering | completo, 16 capitoli | [knowledge-engineering/index.html](knowledge-engineering/index.html) |

## Come usarli

- **Online**: se GitHub Pages è attivo, la biblioteca è su `https://hiperversum.github.io/biblioteca-magistrale/`.
- **Offline**: scarica il repository (Code → Download ZIP), estrailo e apri `index.html` con un browser. Funziona senza internet; manca solo il font, sostituito da uno di sistema.
- Le spunte "Studiato" sono salvate nel browser che usi.

## Struttura

```
index.html                     pagina Biblioteca
knowledge-engineering/         libro pronto da aprire
sorgenti/knowledge-engineering/
  src/                         un file per capitolo (cap-NN.html) e le parti comuni
  tools/build.py               genera il libro: python3 tools/build.py <cartella del libro>
  tools/graph.py               disegna i grafi scritti come <!--G {json} G-->
```

## Nota

Sono appunti personali di studio basati sulle slide dei corsi. Le slide e i loro contenuti restano dei rispettivi docenti; pagina ufficiale del corso di Knowledge Engineering: http://art.uniroma2.it/teaching/ke/.
Nel testo, le spiegazioni ed esempi che non vengono dalle slide sono segnati come "nota mia" o "esempio mio".
