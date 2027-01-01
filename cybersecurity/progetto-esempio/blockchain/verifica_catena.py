#!/usr/bin/env python3
"""Ricalcola gli hash delle intestazioni dei blocchi e controlla che la catena torni.

Uso:  verifica_catena.py b11.json b12.json b13.json   (blocchi decodificati con configtxlator)
In Fabric l'hash di un blocco e' SHA-256 dell'intestazione codificata in ASN.1 DER:
numero, hash del blocco precedente, hash dei dati.
"""
import base64, hashlib, json, sys

def der(tag, corpo):
    n = len(corpo)
    lung = bytes([n]) if n < 128 else bytes([0x81, n])
    return bytes([tag]) + lung + corpo

def intero(n):
    return der(2, n.to_bytes(n.bit_length() // 8 + 1, "big"))

precedente = None
for f in sys.argv[1:]:
    h = json.load(open(f))["header"]
    numero, prec, dati = int(h["number"]), base64.b64decode(h["previous_hash"]), base64.b64decode(h["data_hash"])
    if precedente is not None:
        print("  collegamento", "OK" if prec == precedente else "ROTTO")
    precedente = hashlib.sha256(der(0x30, intero(numero) + der(4, prec) + der(4, dati))).digest()
    print(f"blocco {numero}: hash {base64.b64encode(precedente).decode()}")
