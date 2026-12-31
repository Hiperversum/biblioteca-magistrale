#!/usr/bin/env python3
"""Catena di custodia: applicazione d'esempio. Solo libreria standard, solo loopback.

Riceve le richieste gia' filtrate dal WAF, controlla chi e' l'utente e se il passaggio
e' lecito, poi scrive il passaggio sulla blockchain tramite l'API REST di laboratorio.
"""
import base64, hashlib, hmac, json, os, re, secrets, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

PORTA = int(os.environ.get("CUSTODIA_PORTA", "32911"))
API = os.environ.get("CUSTODIA_API", "http://127.0.0.1:32456/api")
SEGRETO_API = os.environ["CUSTODIA_SEGRETO_API"]          # presentato all'API Fabric
CHIAVE = os.environ["CUSTODIA_CHIAVE_TOKEN"].encode()      # firma i token
DURATA = int(os.environ.get("CUSTODIA_DURATA", "900"))     # secondi
CLASSE = os.environ.get("CUSTODIA_CLASSE", "CAMPIONI")

def impronta(password, sale):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), sale, 600_000)

# Utenti di laboratorio: in un progetto vero stanno in un database.
UTENTI = {}
for nome, ruolo, password in (("anna", "prelievo", "anna-lab"),
                              ("bruno", "trasporto", "bruno-lab"),
                              ("carla", "laboratorio", "carla-lab")):
    sale = secrets.token_bytes(16)
    UTENTI[nome] = (ruolo, sale, impronta(password, sale))

# Chi puo' fare che cosa, e da quale stato si parte: e' la regola del dominio.
PASSAGGI = {"PRELEVATO":   ("prelievo",    None),
            "IN_VIAGGIO":  ("trasporto",   "PRELEVATO"),
            "CONSEGNATO":  ("laboratorio", "IN_VIAGGIO")}
ID_VALIDO = re.compile(r"C-[0-9]{4}\Z")
blocco = threading.Lock()   # un passaggio alla volta: leggi stato, controlla, scrivi

def b64(b): return base64.urlsafe_b64encode(b).rstrip(b"=").decode()
def unb64(s): return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

def emetti(utente, ruolo):
    corpo = json.dumps({"u": utente, "r": ruolo, "exp": int(time.time()) + DURATA,
                        "n": secrets.token_hex(8)}).encode()
    firma = hmac.new(CHIAVE, corpo, hashlib.sha256).digest()
    return b64(corpo) + "." + b64(firma)

def verifica(intestazione):
    """Restituisce (utente, ruolo) oppure None."""
    try:
        tipo, token = intestazione.split(" ", 1)
        corpo, firma = (unb64(p) for p in token.split("."))
        attesa = hmac.new(CHIAVE, corpo, hashlib.sha256).digest()
        if tipo != "Bearer" or not hmac.compare_digest(firma, attesa):
            return None
        dati = json.loads(corpo)
        return (dati["u"], dati["r"]) if dati["exp"] > time.time() else None
    except Exception:
        return None

def fabric(cmd, **campi):
    corpo = json.dumps({"cmd": cmd, "class": CLASSE, **campi}).encode()
    r = urllib.request.Request(API, corpo, {"Content-Type": "application/json",
                                            "X-Servizio": SEGRETO_API})
    with urllib.request.urlopen(r, timeout=20) as risposta:
        esito = json.load(risposta)
    # "success" dice solo che l'API ha risposto: l'esito vero sta in "answer".
    if not esito.get("success"):
        raise RuntimeError(esito.get("message"))
    return esito["answer"]

class Gestore(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def rispondi(self, stato, valore):
        dati = json.dumps(valore, ensure_ascii=False).encode()
        self.send_response(stato)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(dati)))
        self.end_headers()
        self.wfile.write(dati)

    def modulo(self):
        n = int(self.headers.get("Content-Length") or 0)
        campi = parse_qs(self.rfile.read(min(n, 4096)).decode("utf-8", "replace"))
        # Un campo ripetuto e' ambiguo: WAF e backend potrebbero leggerne uno diverso.
        if any(len(v) > 1 for v in campi.values()):
            return None
        return {k: v[0] for k, v in campi.items()}

    def percorso_grezzo_ok(self):
        # http.server trasforma "//login" in "/login": qui si guarda la riga originale.
        return not self.requestline.split(" ")[1].startswith("//")

    def do_POST(self):
        percorso, m = urlsplit(self.path).path, self.modulo()
        if m is None or not self.percorso_grezzo_ok():
            return self.rispondi(400, {"errore": "richiesta ambigua"})
        if percorso == "/login":
            voce = UTENTI.get(m.get("utente", ""))
            if voce and hmac.compare_digest(impronta(m.get("password", ""), voce[1]), voce[2]):
                return self.rispondi(200, {"token": emetti(m["utente"], voce[0])})
            return self.rispondi(401, {"errore": "credenziali non valide"})
        if percorso != "/passaggi":
            return self.rispondi(404, {"errore": "percorso inesistente"})
        chi = verifica(self.headers.get("Authorization", ""))
        if not chi:
            return self.rispondi(401, {"errore": "token assente, falso o scaduto"})
        campione, stato = m.get("campione", ""), m.get("stato", "")
        if not ID_VALIDO.match(campione) or stato not in PASSAGGI:
            return self.rispondi(400, {"errore": "campione o stato non valido"})
        ruolo, precedente = PASSAGGI[stato]
        if chi[1] != ruolo:
            return self.rispondi(403, {"errore": f"il ruolo {chi[1]} non registra {stato}"})
        with blocco:
            attuale = fabric("GetKV", key=[campione])
            adesso = attuale["value"]["stato"] if attuale else None
            if adesso != precedente:
                return self.rispondi(409, {"errore": f"stato attuale {adesso}, atteso {precedente}"})
            if not fabric("AddKV", key=[campione], value={"stato": stato, "da": chi[0]}):
                return self.rispondi(502, {"errore": "scrittura non confermata"})
        self.rispondi(201, {"campione": campione, "stato": stato, "da": chi[0]})

    def do_GET(self):
        u = urlsplit(self.path)
        chi = verifica(self.headers.get("Authorization", ""))
        if not chi:
            return self.rispondi(401, {"errore": "token assente, falso o scaduto"})
        campione = parse_qs(u.query).get("campione", [""])[0]
        if u.path != "/storia" or not ID_VALIDO.match(campione):
            return self.rispondi(400, {"errore": "richiesta non valida"})
        storia = [{"quando": v["timestamp"], "tx": v["txId"], "cancellato": v["isDelete"],
                   "dato": json.loads(v["data"])["value"] if v["data"] else None}
                  for v in fabric("GetKeyHistory", key=[campione]) or []]
        self.rispondi(200, {"campione": campione, "storia": storia})

if __name__ == "__main__":
    print(f"backend su 127.0.0.1:{PORTA}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORTA), Gestore).serve_forever()
