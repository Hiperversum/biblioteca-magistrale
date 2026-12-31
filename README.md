# Biblioteca della Magistrale

Libri di studio in HTML, uno per materia, per la Laurea Magistrale in Informatica all'Università di Roma Tor Vergata.
Ogni libro segue le slide del corso in ordine, con spiegazioni collegate, grafi, esercizi interattivi e una verifica in stile esame per ogni capitolo.

## Libri

| Materia | Stato | Apri |
|---|---|---|
| Knowledge Engineering | completo, 16 capitoli | [apri il libro](knowledge-engineering/index.html) · [cartella](knowledge-engineering/) |
| Cybersecurity | completo, 47 capitoli e un progetto d'esempio | [apri il libro](cybersecurity/index.html) · [cartella](cybersecurity/) |

## Come usarli

- **Online**: se GitHub Pages è attivo, la biblioteca è su `https://hiperversum.github.io/biblioteca-magistrale/`.
- **Offline**: scarica il repository (Code → Download ZIP), estrailo e apri `index.html` con un browser. Funziona senza internet; manca solo il font, sostituito da uno di sistema.
- Le spunte "Studiato" sono salvate nel browser che usi.

## Struttura

```
index.html                 pagina Biblioteca: una scheda per materia
knowledge-engineering/     tutto il materiale di Knowledge Engineering
  index.html               il libro
  capitoli/                le pagine dei capitoli
  css/  js/                grafica ed esercizi interattivi
  sorgenti/                testi e script per rigenerare il libro
cybersecurity/             tutto il materiale di Cybersecurity, organizzato allo stesso modo
```
Ogni nuova materia avrà la sua cartella, organizzata allo stesso modo.

## Nota

Sono appunti personali di studio basati sulle slide dei corsi. Le slide e i loro contenuti restano dei rispettivi docenti; pagina ufficiale del corso di Knowledge Engineering: http://art.uniroma2.it/teaching/ke/.
Nel testo, le spiegazioni e gli esempi che non vengono dalle slide sono segnati come "Osservazione".
