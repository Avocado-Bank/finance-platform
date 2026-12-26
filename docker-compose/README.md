# Ambiente local existente

O perfil padrão configura LocalStack 3 e o relay. O [plano de desenvolvimento](../docs/migration/local-development-plan.md) registra limitações de build, licenciamento e paridade. Nenhum E2E do Compose completo foi executado na migração. O perfil `ghcr` requer definir `RISK_IMAGE` pelo canal restrito com a referência completa por digest. Sem essa variável o endereço aponta a um marcador local e não deve ser usado para iniciar o perfil.

```
authorization-service ──TransactWriteItems──> DynamoDB single-table (LocalStack)
                                                    │ Streams (NEW_IMAGE)
                                                    ▼
                                          outbox-relay-local (Node 22)
                                                    │ fan-out direto (envelope c/ detail)
                        ┌───────────────────────────┼───────────────────────────┐
                        ▼                           ▼                           ▼
              SQS accounting-queue        SQS fraud-queue          SQS notification-queue
              (+DLQ, redrive=5)           (+DLQ, redrive=5)        (+DLQ, redrive=5)
                        ▼                           ▼                           ▼
              accounting-consumer         fraud-consumer           notification-consumer
```

> **Por que fan-out direto em vez de EventBridge?** Verifique o plano de licença atual. O ADR-006 autoriza explicitamente *adapter
> equivalente* para demonstração local: o `outbox-relay-local` lê o DynamoDB
> Streams da single-table, filtra INSERTs de outbox (`entity=OUTBOX`) e envia
> para as 3 filas o **mesmo envelope** que o EventBridge entregaria (payload
> de negócio em `detail`, `detail-type`/`source`/`time` no envelope),
> preservando o `event_id` para deduplicação (ADR-005/007). O parser dos
> consumers aceita flat **ou** envelope — o caminho de código testado é o
> mesmo da nuvem.

## Pré-requisitos

- Docker + Docker Compose v2
- (profile `build`) repos irmãos clonados em `../`: `authorization-service`,
  `accounting-consumer`, `fraud-consumer`, `notification-consumer`
- (profile `ghcr`) imagens publicadas em `ghcr.io/avocado-bank/*` e login:

```bash
# GHCR privado — usa o token do GitHub CLI (scope read:packages)
docker login ghcr.io -u <user> --password-stdin <<< $(gh auth token)
```

## Subindo

```bash
cd docker-compose
cp .env.example .env   # opcional (defaults já embutidos no compose)

# Infra + relay local (sem serviços de aplicação):
docker compose up -d --build

# Infra + authorization + 3 consumers via imagens GHCR:
docker compose --profile ghcr up -d --build

# Infra + authorization + 3 consumers via build local (repos irmãos):
docker compose --profile build up -d --build
```

Os profiles `ghcr` e `build` são **mutuamente exclusivos** (mesmos
container_name/porta). O init do LocalStack (`init/init-localstack.sh`) roda
automaticamente no boot e cria:

- tabelas: `finance-platform-authorization` (PK/SK + `gsi-auth` + TTL `ttl` +
  Streams NEW_IMAGE), `finance-platform-authorization-checkpoint`,
  `finance-platform-accounting-entries`, `finance-platform-consumer-idempotency`
  (TTL `expires_at`);
- filas: `finance-platform-{accounting,fraud,notification}-queue` + DLQs com
  redrive `maxReceiveCount=5`.

## Seed + teste rápido

```bash
# Seed de contrato com limite (shape idêntico ao buildContractItem do serviço)
./scripts/seed-contract.sh CTR-DEMO-001 1000 BRL

# Autorização (201) — o roteiro completo está em ../demo-script.md
curl -i -X POST "http://localhost:3000/v1/contratos/CTR-DEMO-001/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"id_conta":"ACC-001","valor":100.00,"moeda":"BRL","tipo_operacao":"DEBITO"}'

# Ver o evento relayado e consumido
docker compose logs -f outbox-relay-local
docker compose --profile ghcr logs -f fraud-consumer notification-consumer accounting-consumer
```

## Healthchecks / troubleshooting

| Serviço              | Healthcheck                       | Observações                                    |
| -------------------- | --------------------------------- | ---------------------------------------------- |
| localstack           | `GET /_localstack/health`         | init roda no hook `ready.d`                     |
| authorization-*      | `GET http://localhost:3000/health`| liveness do processo HTTP|
| consumers / relay    | `pidof node`                      | processos de background (sem porta)             |

- `docker compose ps` — status/health de tudo.
- Relay sem eventos: confirme `docker compose logs outbox-relay-local` →
  `table ready` e que a autorização gravou item `OUTBOX#...` (a single-table
  gera INSERTs de contrato/idempotência que o relay **ignora** por design).
- Reiniciar limpo: `docker compose down -v` (remove o volume do LocalStack).

## Divergências assumidas vs. stack AWS

1. **Sem EventBridge** → fan-out direto do relay para as 3
   filas, envelope idêntico (ADR-006 autoriza adapter equivalente).
2. **Sem ALB** → authorization exposto direto em `localhost:3000`.
3. `RELAY_PUBLISHER=none` no authorization-service: quem relê o outbox é o
   `outbox-relay-local` (streams), não o publisher in-process do serviço.
4. A contabilidade implementa ledger e marcador em etapas distintas. A notificação usa marcador volátil.
5. A montagem de secret para npm e o target da API devem ser avaliados antes de usar o perfil `build`. A existência de um contexto no YAML não comprova um build bem-sucedido.
