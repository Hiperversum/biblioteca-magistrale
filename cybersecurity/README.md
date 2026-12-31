# Cybersecurity

Libro di studio del corso di Cybersecurity (prof. Maurizio Talamo e Franco Arcieri), Laurea Magistrale in Informatica, Tor Vergata.

Apri **[index.html](index.html)**: contiene come studiare, com'è l'esame, l'indice, la ricerca e il glossario. La pagina delle [domande](capitoli/domande.html) ne propone una a caso.

L'esame è un progetto: i capitoli 45-47 spiegano come sceglierlo, costruirlo e presentarlo, e [progetto-esempio](progetto-esempio/) contiene un esempio completo con WAF DCSSF e Hyperledger Fabric.

Il libro parte da zero e riordina in un percorso unico le lezioni, le dispense e i laboratori del corso. Ciò che non viene dal materiale del corso è segnato come "Osservazione".

## Capitoli

| Parte | Pagine |
|---|---|
| Fondamenta | [01 Che cos'è la cybersecurity](capitoli/01-che-cosa-e-la-cybersecurity.html), [02 Le parole del rischio](capitoli/02-rischio.html), [03 Perimetro e superficie di attacco](capitoli/03-perimetro-e-superficie.html), [04 Crittografia: gli strumenti di base](capitoli/04-crittografia.html) |
| Identità e fiducia | [05 Identità digitale: chi sta chiedendo?](capitoli/05-identita-digitale.html), [06 Token e asserzioni: proteggere il lasciapassare](capitoli/06-token-e-asserzioni.html), [07 Relazioni e deleghe: chi agisce per conto di chi](capitoli/07-relazioni-e-deleghe.html), [08 Zero Trust: l'architettura](capitoli/08-zero-trust.html) |
| Reti e Web | [09 Le reti da zero](capitoli/09-reti-da-zero.html), [10 Segmentare e filtrare: VLAN, DMZ, firewall](capitoli/10-segmentazione-e-firewall.html), [11 Vedere gli attacchi in rete: IDS, IPS, sensori](capitoli/11-rilevamento-in-rete.html), [12 HTTP, cookie e sessioni](capitoli/12-http-e-sessioni.html), [13 OWASP Top 10: come si rompe un'applicazione web](capitoli/13-owasp-top-10.html), [14 Il WAF: un firewall che legge HTTP](capitoli/14-waf.html), [15 I laboratori del professore: DCSSF](capitoli/15-laboratori-dcssf.html) |
| Governare il rischio | [16 IT, OT e i framework per governare la sicurezza](capitoli/16-framework-it-ot.html), [17 Vulnerabilità e minacce: dai nomi alle priorità](capitoli/17-vulnerabilita-e-minacce.html), [18 Conoscere i propri beni: inventario e BIA](capitoli/18-asset-e-bia.html) |
| Rilevare e rispondere | [19 SOC, SIEM e SOAR](capitoli/19-soc-siem-soar.html), [20 Anomalie: insolito non vuol dire malevolo](capitoli/20-anomalie-e-ai.html), [21 Il SOC con l'intelligenza artificiale e il ruolo delle persone](capitoli/21-ai-e-ruolo-umano.html), [22 Incidenti, prima parte: riconoscere e decidere](capitoli/22-incidenti-rilevare.html), [23 Incidenti, seconda parte: fermare, ripulire, ripartire](capitoli/23-incidenti-contenere-e-ripartire.html) |
| Modelli formali e agenti AI | [24 Grafi e raggiungibilità: si può arrivare a uno stato pericoloso?](capitoli/24-grafi-e-raggiungibilita.html), [25 Il multigrafo delle vulnerabilità](capitoli/25-multigrafo.html), [26 Agenti AI: la sicurezza sta nell'ambiente](capitoli/26-agenti-ai.html) |
| Cloud | [27 Il cloud: chi protegge che cosa](capitoli/27-cloud-fondamenti.html), [28 Il cloud: dati, configurazioni e registri](capitoli/28-cloud-dati-chiavi-log.html) |
| Sicurezza fisica | [29 La sicurezza fisica](capitoli/29-sicurezza-fisica.html), [30 Il fattore umano e i test autorizzati](capitoli/30-fattore-umano.html), [31 L'armadio rack](capitoli/31-rack.html) |
| Postazioni e dispositivi | [32 Cifrare dischi e file](capitoli/32-cifratura-dei-dischi.html), [33 Prima del sistema operativo: firmware e avvio sicuro](capitoli/33-firmware-e-avvio-sicuro.html), [34 Radice hardware, aggiornamenti e gestione remota](capitoli/34-radice-hardware-e-gestione-remota.html), [35 Active Directory e regole centralizzate](capitoli/35-active-directory.html), [36 Che cosa può girare, che cosa resta scritto](capitoli/36-controllo-applicazioni-e-audit.html), [37 Backup e ripartenza](capitoli/37-backup.html), [38 Entrare da lontano senza aprire la porta a tutti](capitoli/38-accesso-remoto.html), [39 Cancellare davvero](capitoli/39-cancellare-e-distruggere.html), [40 Il telefono in tasca](capitoli/40-dispositivi-mobili.html), [41 Regole che le persone possono seguire](capitoli/41-regole-per-le-persone.html) |
| Sistemi cooperativi e blockchain | [42 Sistemi cooperativi e analisi delle relazioni](capitoli/42-sistemi-cooperativi.html), [43 Blockchain: come funziona e quando serve](capitoli/43-blockchain.html), [44 Hyperledger Fabric dal vivo](capitoli/44-hyperledger-fabric.html) |
| Il progetto d'esame | [45 Scegliere e progettare il progetto d'esame](capitoli/45-scegliere-il-progetto.html), [46 Costruire il progetto: applicazione, WAF e blockchain](capitoli/46-costruire-il-progetto.html), [47 Provare, attaccare e presentare il progetto](capitoli/47-provare-e-presentare.html) |

## Rigenerare il libro

Dalla cartella `cybersecurity`:
```
python3 sorgenti/tools/build.py sorgenti .
```
Il formato dei capitoli è descritto in `sorgenti/src/FORMATO.md`.
