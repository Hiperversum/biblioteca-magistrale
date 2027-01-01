#!/usr/bin/env bash
# Ferma solo il WAF e l'applicazione di questo progetto; la rete Fabric resta accesa.
cd "$(dirname "$0")"
docker rm -f custodia-waf >/dev/null 2>&1 && echo "WAF fermato"
[ -f run/backend.pid ] && kill "$(cat run/backend.pid)" 2>/dev/null && echo "backend fermato"
rm -f run/backend.pid
