#!/usr/bin/env python3
"""Prove ripetibili del progetto. Ogni caso ha un risultato atteso scritto prima di eseguirlo."""
import base64, json, random, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

WAF, BACKEND, API = "http://127.0.0.1:32901", "http://127.0.0.1:32911", "http://127.0.0.1:32456"
esiti = []

def chiama(metodo, url, dati=None, token=None, grezzo=None, **testate):
    corpo = grezzo.encode() if grezzo is not None else \
        urllib.parse.urlencode(dati).encode() if dati is not None else None
    if token: testate["Authorization"] = "Bearer " + token
    r = urllib.request.Request(url, corpo, testate, method=metodo)
    try:
        with urllib.request.urlopen(r, timeout=20) as x: return x.status, x.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()

def caso(codice, cosa, atteso, risposta, contiene=""):
    ok = risposta[0] == atteso and contiene in risposta[1]
    esiti.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  {codice:4} {cosa:58} atteso {atteso}, avuto {risposta[0]}"
          + ("" if ok else "  " + risposta[1][:90]))

def entra(utente, password=None):
    stato, corpo = chiama("POST", WAF + "/login", {"utente": utente, "password": password or utente + "-lab"})
    return json.loads(corpo)["token"] if stato == 200 else None

campione = f"C-{random.randrange(10000):04d}"
print("campione di prova:", campione)
anna, bruno, carla = entra("anna"), entra("bruno"), entra("carla")
passo = lambda t, stato, c=campione: chiama("POST", WAF + "/passaggi", {"campione": c, "stato": stato}, t)

print("\nFunzionamento")
caso("F1", "anna registra il prelievo", 201, passo(anna, "PRELEVATO"))
caso("F2", "bruno registra il viaggio", 201, passo(bruno, "IN_VIAGGIO"))
caso("F3", "carla registra la consegna", 201, passo(carla, "CONSEGNATO"))
s = chiama("GET", f"{WAF}/storia?campione={campione}", token=anna)
caso("F4", "la storia contiene i tre passaggi", 200, s)
esiti[-1] = esiti[-1] and len(json.loads(s[1])["storia"]) == 3

print("\nWAF: si ferma prima dell'applicazione")
caso("W1", "percorso non previsto", 404, chiama("GET", WAF + "/admin"), "PERCORSO_NON_AMMESSO")
caso("W2", "metodo sbagliato", 405, chiama("GET", WAF + "/passaggi"), "METODO_NON_AMMESSO")
caso("W3", "nessun token", 401, chiama("GET", f"{WAF}/storia?campione={campione}"), "TOKEN_MANCANTE")

print("\nApplicazione: cio' che il WAF non puo' sapere")
b, f = bruno.split(".")
d = json.loads(base64.urlsafe_b64decode(b + "=" * (-len(b) % 4))); d["r"] = "laboratorio"
falso = base64.urlsafe_b64encode(json.dumps(d).encode()).rstrip(b"=").decode() + "." + f
caso("A1", "token con il ruolo modificato", 401, passo(falso, "CONSEGNATO"), "falso")
caso("A2", "ruolo sbagliato per il passaggio", 403, passo(bruno, "PRELEVATO", "C-0000"))
caso("A3", "passaggio ripetuto (replay)", 409, passo(carla, "CONSEGNATO"))
altro = f"C-{random.randrange(10000):04d}"
caso("A4", "consegna senza prelievo", 409, passo(carla, "CONSEGNATO", altro))
caso("A5", "identificativo non valido", 400, passo(anna, "PRELEVATO", "C-1'; --"))

print("\nBlockchain: chi non passa dall'applicazione")
cancella = json.dumps({"cmd": "DelKV", "class": "CAMPIONI", "key": [campione]})
caso("B1", "cancellazione diretta sull'API senza segreto", 403,
     chiama("POST", API + "/api", grezzo=cancella, **{"Content-Type": "application/json"}))

print("\nRilevazione e aggiramenti")
for n in range(4): chiama("POST", WAF + "/login", {"utente": "carla", "password": f"tentativo{n}"}); time.sleep(.2)
time.sleep(1)
buona = {"utente": "carla", "password": "carla-lab"}
caso("R1", "login sospeso dopo i tentativi", 429, chiama("POST", WAF + "/login", buona), "LOGIN_SOSPESO")
caso("R2", "gli altri utenti entrano ancora", 200, chiama("POST", WAF + "/login", {"utente": "anna", "password": "anna-lab"}))
caso("R3", "nome utente codificato (carl%61)", 429, chiama("POST", WAF + "/login", grezzo="utente=carl%61&password=carla-lab"))
caso("R4", "campo utente ripetuto", 400, chiama("POST", WAF + "/login", grezzo="utente=carla&utente=zeta&password=carla-lab"))
caso("R5", "percorso con doppia barra (//login)", 429, chiama("POST", WAF + "//login", buona))
print(f"\n{sum(esiti)} PASS, {len(esiti) - sum(esiti)} FAIL")
sys.exit(0 if all(esiti) else 1)
