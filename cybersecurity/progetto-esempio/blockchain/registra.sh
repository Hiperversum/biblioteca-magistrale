#!/usr/bin/env bash
# Registra un passaggio come una certa organizzazione.  Uso: registra.sh org1|org2 C-0001 PRELEVATO
set -euo pipefail
DOM=kvdevel.com; C=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto
docker exec "cli_$1" peer chaincode invoke -o orderer.$DOM:7050 --tls \
  --cafile $C/ordererOrganizations/$DOM/orderers/orderer.$DOM/tls/ca.crt -C kvdevel -n custodia --waitForEvent \
  --peerAddresses peer0.org1.$DOM:7051 --tlsRootCertFiles $C/peerOrganizations/org1.$DOM/peers/peer0.org1.$DOM/tls/ca.crt \
  --peerAddresses peer0.org2.$DOM:7151 --tlsRootCertFiles $C/peerOrganizations/org2.$DOM/peers/peer0.org2.$DOM/tls/ca.crt \
  -c "{\"function\":\"Registra\",\"Args\":[\"$2\",\"$3\"]}" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -o -E 'message:"[^"]*"|payload:.*|status \([A-Z_]*\)' | sort -u
