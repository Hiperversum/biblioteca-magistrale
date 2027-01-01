# Progetto d'esempio: catena di custodia di un campione

Esempio per i capitoli 44-47 del [libro di Cybersecurity](../index.html). Tre persone si passano un campione di laboratorio: Anna lo preleva, Bruno lo trasporta, Carla lo riceve. Ogni passaggio è registrato su una blockchain Hyperledger Fabric; davanti all'applicazione c'è il WAF DCSSF; gli alert del WAF finiscono anch'essi sulla blockchain.

Non è un modello ufficiale del corso e non va consegnato così com'è: serve a vedere come si collegano i pezzi.

## Che cosa contiene

| File | Contenuto |
|---|---|
| `app/backend.py` | applicazione in Python senza librerie esterne, su 127.0.0.1:32911 |
| `app/notaio.py` | legge i report del WAF e scrive gli alert sulla blockchain |
| `waf/custodia.ars`, `.conf`, `.scm` | policy e configurazione del WAF, su 127.0.0.1:32901 |
| `fabric-api/api-server.ars` | policy per l'API di Fabric, che accetta solo il backend |
| `blockchain/chaincode/custodia.go` | chaincode con le regole dei passaggi |
| `blockchain/installa-chaincode.sh` | installa e attiva il chaincode |
| `blockchain/registra.sh` | registra un passaggio come org1 oppure org2 |
| `blockchain/verifica_catena.py` | ricalcola gli hash dei blocchi |
| `prova.py` | 18 prove con risultato atteso |

## Che cosa serve

- Linux, Docker, Python 3.9 o successivo, `curl`;
- la rete Fabric di [BChainGenerator](https://github.com/afrrcainecroi/BChainGenerator-fabric-2.5.15-bridge), già generata e avviata (capitolo 44);
- l'immagine del WAF `francoarcieri/dcssf:07.05` (capitolo 15).

## Avvio

`RETE` è la cartella della rete generata da BChainGenerator.

1. Copiare `fabric-api/api-server.ars` in `$RETE`, mettere `LbUser_ListenIp=127.0.0.1` in `$RETE/api-server.conf` e riavviare l'API.
2. Per provare le regole in Go: `blockchain/installa-chaincode.sh $RETE`. L'applicazione funziona anche senza, con il chaincode predefinito.
3. `./avvia-app.sh`
4. `./avvia-waf.sh`
5. `python3 prova.py`: deve finire con 18 PASS e 0 FAIL.
6. `python3 app/notaio.py waf/run/report --una-volta` copia gli alert sulla blockchain.
7. `./ferma.sh` spegne WAF e applicazione. La rete Fabric resta accesa.

Non usare `clean-all.sh` di BChainGenerator su un computer dove girano altri container: li cancella tutti.

## Limiti

- I segreti (`segreto-di-laboratorio`, le password `nome-lab`) sono valori di prova. `CUSTODIA_SEGRETO_API` e `CUSTODIA_CHIAVE_TOKEN` si possono passare dall'ambiente.
- Manca TLS tra client e WAF.
- Un token rubato vale fino alla scadenza, 15 minuti.
- Quattro login corretti in 20 secondi dallo stesso indirizzo fanno scattare la sospensione: è un falso positivo noto.
- La blockchain dimostra che una registrazione non è cambiata, non che il campione sia davvero passato di mano.

## Provenienza

`fabric-api/api-server.ars` modifica la policy distribuita con BChainGenerator. `blockchain/chaincode/go.sum` è quello di BChainGenerator; le librerie Go non sono incluse e lo script le prende da lì. Il resto è scritto per questo libro.
