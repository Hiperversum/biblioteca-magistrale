#!/usr/bin/env python3
"""Porta sulla blockchain gli alert scritti dal WAF: una transazione per ogni riga nuova.

Uso:  notaio.py CARTELLA_REPORT [--una-volta]
"""
import hashlib, json, os, sys, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = os.environ.get("CUSTODIA_API", "http://127.0.0.1:32456/api")
SEGRETO_API = os.environ.get("CUSTODIA_SEGRETO_API", "segreto-di-laboratorio")

def scrivi(chiave, valore):
    corpo = json.dumps({"cmd": "AddKV", "class": "ALERT", "key": chiave, "value": valore}).encode()
    r = urllib.request.Request(API, corpo, {"Content-Type": "application/json",
                                            "X-Servizio": SEGRETO_API})
    with urllib.request.urlopen(r, timeout=20) as risposta:
        if json.load(risposta).get("answer") is not True:
            raise RuntimeError("alert non registrato")

def main():
    cartella = Path(sys.argv[1])
    segnalibro = cartella.parent / "notaio.json"       # quante righe gia' registrate per file
    fatte = json.loads(segnalibro.read_text()) if segnalibro.exists() else {}
    while True:
        for f in sorted(p for p in cartella.iterdir() if p.is_file()):
            righe = f.read_text(errors="replace").splitlines()
            for n in range(fatte.get(f.name, 0), len(righe)):
                valore = {"testo": righe[n], "visto": datetime.now(timezone.utc).isoformat(),
                          "sha256": hashlib.sha256(righe[n].encode()).hexdigest()}
                scrivi([f.name, f"{n + 1:06d}"], valore)
                fatte[f.name] = n + 1
                segnalibro.write_text(json.dumps(fatte))
                print("registrato", f.name, n + 1, righe[n], flush=True)
        if "--una-volta" in sys.argv:
            return
        time.sleep(1)

main()
