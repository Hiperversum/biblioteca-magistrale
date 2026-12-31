# Formato dei capitoli
Un file `cap-NN.txt` per capitolo; ordine e nomi in `struttura.json`. Costruire con `python3 tools/build.py .` dalla cartella che contiene `src tools css js`. Il build deve uscire senza righe ATTENZIONE.

- `# Titolo | Fonti: ...` intestazione; `~ testo` filo del discorso
- `## id | fonte | Titolo` sezione; `### sottotitolo`
- `!t Nome | altro nome :: definizione` parola nuova (alimenta il glossario; le parole comuni da non collegare sono in NOLINK, `tools/build.py`)
- `!o` osservazione; `!c ... !!` da copiare; `!n Titolo ... !!` come funziona
- `!f` flusso e `!k` schede (elenco visibile se i testi sono brevi, altrimenti cliccabili): righe `Nome :: testo`, chiusura `!!`
- `!x Titolo ... !s soluzione ... !!` esercizio; `!tabs Titolo` con `=== Scheda`, chiusura `!!`
- `!G {json}` grafo: nodes id,t,x,y,k (cls, lit); edges f,t,l,s (passo); w,h,cap
- `!q Domanda || Risposta` domanda a fine capitolo
- Tabelle con `|`, codice tra tre apici inversi, `**grassetto**`, `*corsivo*`, `[testo](url)`
- "1. a 2. b" e "(A) a (B) b" sulla stessa riga diventano un elenco

## Stile
- Frasi piane e complete; niente slogan, contrapposizioni a effetto o metafore al posto della spiegazione.
- Grassetto solo sul termine che si definisce o sul dato che decide; `tools/grassetti.py` toglie quelli in eccesso.
- Ciò che non viene dal materiale del corso porta solo l'etichetta "Osservazione". Le sezioni "Prova pratica" riportano comandi eseguiti e risultati ottenuti.
