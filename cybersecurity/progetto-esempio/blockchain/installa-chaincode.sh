#!/usr/bin/env bash
# Installa, approva e attiva il chaincode "custodia" sulla rete di BChainGenerator gia' avviata.
# Uso: installa-chaincode.sh CARTELLA_DELLA_RETE
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"; RETE="$(cd "$1" && pwd)"
NOME=custodia; VER=1.0; CANALE=kvdevel; DOM=kvdevel.com
C=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto
ORD="-o orderer.$DOM:7050 --tls --cafile $C/ordererOrganizations/$DOM/orderers/orderer.$DOM/tls/ca.crt"
PEER1="--peerAddresses peer0.org1.$DOM:7051 --tlsRootCertFiles $C/peerOrganizations/org1.$DOM/peers/peer0.org1.$DOM/tls/ca.crt"
PEER2="--peerAddresses peer0.org2.$DOM:7151 --tlsRootCertFiles $C/peerOrganizations/org2.$DOM/peers/peer0.org2.$DOM/tls/ca.crt"

rm -rf "$RETE/channel-artifacts/$NOME"; cp -r "$QUI/chaincode" "$RETE/channel-artifacts/$NOME"
# Le librerie Go non sono in questa cartella: si riusano quelle distribuite con BChainGenerator.
[ -d "$RETE/channel-artifacts/$NOME/vendor" ] || cp -r "$RETE/chaincode/vendor" "$RETE/channel-artifacts/$NOME/vendor"
docker exec -e GOFLAGS=-mod=vendor cli_org1 peer lifecycle chaincode package channel-artifacts/$NOME.tar.gz \
  --path ./channel-artifacts/$NOME --lang golang --label ${NOME}_$VER
for o in cli_org1 cli_org2; do docker exec $o peer lifecycle chaincode install channel-artifacts/$NOME.tar.gz; done
ID=$(docker exec cli_org1 peer lifecycle chaincode calculatepackageid channel-artifacts/$NOME.tar.gz)
for o in cli_org1 cli_org2; do
  docker exec $o peer lifecycle chaincode approveformyorg $ORD --channelID $CANALE --name $NOME --version $VER --package-id "$ID" --sequence 1
done
docker exec cli_org1 peer lifecycle chaincode commit $ORD --channelID $CANALE --name $NOME --version $VER --sequence 1 $PEER1 $PEER2
docker exec cli_org1 peer lifecycle chaincode querycommitted --channelID $CANALE --name $NOME
