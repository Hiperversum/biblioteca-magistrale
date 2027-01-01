#!/usr/bin/env bash
# Avvia il WAF davanti all'applicazione. La policy si rilegge riavviando.
set -euo pipefail
cd "$(dirname "$0")/waf"
mkdir -p run/report
LIB=/new_devs/usr/local
docker run -d --name custodia-waf --restart on-failure --net host --ulimit nofile=8192:8192 \
  --mount "type=bind,src=$PWD,dst=/lab" -w /lab \
  -e GUILE_LOAD_PATH=$LIB/mtfa-guile-libs/share/guile/site/3.0/ \
  -e GUILE_LOAD_COMPILED_PATH=$LIB/mtfa-guile-libs/ \
  -e LD_LIBRARY_PATH=$LIB/mtfa-guile-libs/lib/:$LIB/shared/lib/ \
  --entrypoint /va "${DCSSF_IMAGE:-francoarcieri/dcssf:07.05}" custodia.conf >/dev/null
for _ in $(seq 30); do
  curl -s -o /dev/null http://127.0.0.1:32901/ && { echo "WAF su 127.0.0.1:32901"; exit 0; }
  sleep 1
done
echo "Il WAF non risponde: guarda  docker logs custodia-waf" >&2; exit 1
