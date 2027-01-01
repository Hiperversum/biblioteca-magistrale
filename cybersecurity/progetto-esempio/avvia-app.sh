#!/usr/bin/env bash
# Avvia l'applicazione. I due segreti si possono passare dall'ambiente.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p run
export CUSTODIA_SEGRETO_API="${CUSTODIA_SEGRETO_API:-segreto-di-laboratorio}"
export CUSTODIA_CHIAVE_TOKEN="${CUSTODIA_CHIAVE_TOKEN:-$(python3 -c 'import secrets;print(secrets.token_hex(32))')}"
nohup python3 app/backend.py > run/backend.log 2>&1 &
echo $! > run/backend.pid; sleep 1; cat run/backend.log
