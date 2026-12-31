// Chaincode della catena di custodia: la regola dei passaggi vive sulla blockchain.
// Chi chiama e' riconosciuto dal certificato con cui firma la proposta, non da un campo inviato.
package main

import (
	"encoding/json"
	"fmt"

	"github.com/golang/protobuf/ptypes"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type Contratto struct{ contractapi.Contract }

type Passaggio struct {
	Campione string `json:"campione"`
	Stato    string `json:"stato"`
	Org      string `json:"org"`
	Quando   string `json:"quando"`
}

// Per ogni stato: lo stato da cui si arriva e l'organizzazione che puo' registrarlo.
var regole = map[string][2]string{
	"PRELEVATO":  {"", "Org1MSP"},
	"IN_VIAGGIO": {"PRELEVATO", "Org1MSP"},
	"CONSEGNATO": {"IN_VIAGGIO", "Org2MSP"},
}

func (c *Contratto) Registra(ctx contractapi.TransactionContextInterface, campione string, stato string) (*Passaggio, error) {
	regola, esiste := regole[stato]
	if !esiste {
		return nil, fmt.Errorf("stato %s sconosciuto", stato)
	}
	org, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return nil, err
	}
	if org != regola[1] {
		return nil, fmt.Errorf("%s non puo' registrare %s", org, stato)
	}
	attuale := Passaggio{}
	dati, err := ctx.GetStub().GetState(campione)
	if err != nil {
		return nil, err
	}
	if dati != nil {
		if err := json.Unmarshal(dati, &attuale); err != nil {
			return nil, err
		}
	}
	if attuale.Stato != regola[0] {
		return nil, fmt.Errorf("stato attuale '%s', atteso '%s'", attuale.Stato, regola[0])
	}
	// L'ora e' quella della proposta: uguale su tutti i peer. time.Now() darebbe
	// un valore diverso a ogni peer e le approvazioni non coinciderebbero.
	ts, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return nil, err
	}
	nuovo := Passaggio{campione, stato, org, ptypes.TimestampString(ts)}
	dati, err = json.Marshal(nuovo)
	if err != nil {
		return nil, err
	}
	return &nuovo, ctx.GetStub().PutState(campione, dati)
}

func (c *Contratto) Leggi(ctx contractapi.TransactionContextInterface, campione string) (*Passaggio, error) {
	dati, err := ctx.GetStub().GetState(campione)
	if err != nil {
		return nil, err
	}
	if dati == nil {
		return nil, fmt.Errorf("campione %s assente", campione)
	}
	p := new(Passaggio)
	return p, json.Unmarshal(dati, p)
}

func main() {
	cc, err := contractapi.NewChaincode(new(Contratto))
	if err != nil {
		panic(err)
	}
	if err := cc.Start(); err != nil {
		panic(err)
	}
}
