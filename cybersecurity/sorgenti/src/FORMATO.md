# Formato dei capitoli
Un file `cap-NN.txt` per capitolo; ordine e nomi in `struttura.json`. Costruire con `python3 tools/build.py .` dalla cartella che contiene `src tools css js`. Il build deve uscire senza righe ATTENZIONE.

- `# Titolo | Fonti: ...` intestazione; `~ testo` filo del discorso
- `## id | fonte | Titolo` sezione; `### sottotitolo`
- `!t Nome | altro nome :: definizione` parola nuova (alimenta il glossario; le parole comuni da non collegare sono in NOLINK, `tools/build.py`)
- `!o` osservazione; `!c ... !!` da copiare; `!n Titolo ... !!` come funziona
- `!f` flusso e `!k` schede cliccabili: righe `Nome :: testo`, chiusura `!!`
- `!x Titolo ... !s soluzione ... !!` esercizio; `!tabs Titolo` con `=== Scheda`, chiusura `!!`
- `!G {json}` grafo: nodes id,t,x,y,k (cls, lit); edges f,t,l,s (passo); w,h,cap
- `!q Domanda || Risposta` domanda da orale
- Tabelle con `|`, codice tra tre apici inversi, `**grassetto**`, `*corsivo*`, `[testo](url)`
- "1. a 2. b" e "(A) a (B) b" sulla stessa riga diventano un elenco
