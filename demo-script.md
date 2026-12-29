# Demo Script — Finance Platform

Roteiro ponta a ponta da plataforma: API de autorização (idempotência +
limite) → outbox → relay → filas → consumers idempotentes.

**Ambiente**: Docker Compose local, perfil `ghcr`, sem provisionamento AWS.
A API HTTP e o Accounting Consumer já foram implementados. As imagens de
authorization, accounting e notification foram publicadas no GHCR privado.
Consulte o [registro de imagens](docs/migration/package-migration.md) e os
[quality gates](docs/migration/quality-gates.md). A execução integrada completa
em LocalStack ainda não foi comprovada.

## 0. Subir o ambiente — imagens prontas do GitHub (recomendado)

Pré-requisitos: Docker Engine/Desktop com Compose V2 (preferencialmente
linux/amd64), Bash, curl, uuidgen, AWS CLI e acesso autorizado aos packages
privados. Confirme também a disponibilidade e licença da distribuição LocalStack
3 utilizada pelo Compose. Não é necessário clonar os microserviços.

```bash
git clone https://github.com/Avocado-Bank/finance-platform.git
cd finance-platform/docker-compose
```

Autentique-se no GHCR com um PAT classic com `read:packages`, acesso aos
packages e autorização SSO quando exigida. Não grave o token em arquivos
versionados nem o imprima no terminal.

```bash
read -rp 'GitHub username: ' GITHUB_USER
read -rsp 'GHCR token: ' GHCR_TOKEN; echo
printf '%s' "$GHCR_TOKEN" | docker login ghcr.io -u "$GITHUB_USER" --password-stdin
unset GHCR_TOKEN
```

Informe a referência da imagem de risco obtida no registry restrito por um
operador autorizado (preferencialmente por digest). O Compose usa
`RISK_IMAGE`; sem essa configuração o valor padrão é um placeholder inválido.

```bash
read -rp 'Referência autorizada da imagem de risco: ' RISK_IMAGE
export RISK_IMAGE
test -n "$RISK_IMAGE" && docker compose --profile ghcr pull --ignore-buildable
```

Somente após o pull bem-sucedido, suba os seis containers com uma linha:

```bash
docker compose --profile ghcr up -d --build --wait
```

O build é apenas do relay local; os quatro serviços de aplicação usam imagens
publicadas. Não combine os perfis ghcr e build. O Compose usa latest por padrão;
para uma demonstração reproduzível, confira os digests com o registro de imagens
e utilize referências imutáveis em um override local.

```bash
docker compose --profile ghcr ps
curl -fsS http://localhost:3000/health
```

Configure credenciais fictícias exclusivamente para os comandos locais e crie
um contrato novo a cada demonstração (o seed sobrescreve itens existentes).

```bash
unset AWS_PROFILE AWS_SESSION_TOKEN AWS_SECURITY_TOKEN
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
export AWS_EC2_METADATA_DISABLED=true AWS_PAGER=""
export BASE_URL=http://localhost:3000
export CONTRATO="CTR-DEMO-$(uuidgen)"
ENDPOINT_URL=http://localhost:4566 bash scripts/seed-contract.sh "$CONTRATO" 1000 BRL
```

Se o pull falhar, verifique permissões, referência e arquitetura da imagem.
Sem acesso à imagem restrita, o perfil completo não está disponível. O comando
`docker compose up -d --build --wait` inicia apenas LocalStack e relay, não a API
nem os consumers. Não prossiga com os cenários HTTP sem a API saudável.

O relay local substitui Lambda/EventBridge por fan-out direto para SQS.
Os resultados abaixo são critérios esperados, não evidência de execução E2E.

## 1. Happy path — POST → `201 Created`

```bash
KEY1=$(uuidgen)
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $KEY1" \
  -d '{"id_conta":"ACC-001","valor":100.00,"moeda":"BRL","tipo_operacao":"DEBITO","id_estabelecimento":"EST-123"}'
```

**Esperado**: `201` + header `Location` + body `AutorizacaoResponse`
(`status: APROVADA`, `saldo_reservado: 900`).

Verifique o outbox relé e o fan-out:

```bash
docker compose logs outbox-relay-local | grep relayed        # event_id preservado
aws --endpoint-url http://localhost:4566 dynamodb scan \
  --table-name finance-platform-accounting-entries --query 'Count'   # ledger; aguarde processamento assíncrono
```

## 2. Replay idempotente — mesma chave → `200`

```bash
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $KEY1" \
  -d '{"id_conta":"ACC-001","valor":100.00,"moeda":"BRL","tipo_operacao":"DEBITO","id_estabelecimento":"EST-123"}'
```

**Esperado**: `200` + **mesmo** `id_autorizacao` do passo 1 + header
`Idempotency-Key` ecoado. Limite **não** é debitado de novo
(`saldo_reservado: 900` permanece).

## 3. Limite excedido → `402 Payment Required`

```bash
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"id_conta":"ACC-001","valor":950.00,"moeda":"BRL","tipo_operacao":"DEBITO"}'
```

**Esperado**: `402` + `application/problem+json` (RFC 7807,
`type: .../problems/limite-insuficiente`). Disponível = 900 < 950.
Recusa determinística fica persistida (replay da MESMA chave → mesmo 402).

## 4. Chave reutilizada com payload divergente → `409 Conflict`

```bash
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $KEY1" \
  -d '{"id_conta":"ACC-001","valor":50.00,"moeda":"BRL","tipo_operacao":"CREDITO"}'
```

**Esperado**: `409` + problem+json — a chave `$KEY1` já foi processada com
**outro** request_hash (ADR-004: chave é comprometida com o payload).

## 5. Payload inválido → `422 Unprocessable Entity`

```bash
# valor <= 0 (exclusiveMinimum no OpenAPI) e moeda inválida
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"id_conta":"ACC-001","valor":-10,"moeda":"XXX","tipo_operacao":"DEBITO"}'

# campo desconhecido (additionalProperties: false)
curl -si -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"id_conta":"ACC-001","valor":10,"moeda":"BRL","tipo_operacao":"DEBITO","hack":true}'
```

**Esperado**: `422` + problem+json com `errors[]` por campo.

## 6. Concorrência — 2 requisições simultâneas, mesma chave

```bash
KEY2=$(uuidgen)
PAYLOAD='{"id_conta":"ACC-002","valor":25.00,"moeda":"BRL","tipo_operacao":"RESERVA"}'
for i in 1 2; do
  curl -s -o /tmp/conc-$i.out -w "req$i -> HTTP %{http_code}\n" \
    -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
    -H 'Content-Type: application/json' -H "Idempotency-Key: $KEY2" -d "$PAYLOAD" &
done; wait
cat /tmp/conc-1.out /tmp/conc-2.out
```

**Esperado**: exatamente **um** `201`; o outro `200` (se chegou após a
conclusão) **ou** `409 concorrência` (se chegou com a chave ainda
`EM_ANDAMENTO`). Nunca dois `201` — o `acquire` é conditional write atômico.
Limite debitado **uma única vez**.

## 7. Consumers — processamento e dedup por `event_id`

```bash
# Logs dos 3 consumers (processaram o evento do passo 1)
docker compose --profile ghcr logs fraud-consumer | grep -i transacao
docker compose --profile ghcr logs notification-consumer | grep -i transacao
docker compose --profile ghcr logs accounting-consumer | grep -i entry

# Dedup: re-entrega manual do MESMO evento (simula retry at-least-once).
# Pegue o envelope relayado e reenvie à fila do fraud:
EVENT_JSON=$(aws --endpoint-url http://localhost:4566 sqs receive-message \
  --queue-url http://localhost:4566/000000000000/finance-platform-fraud-queue \
  --max-number-of-messages 1 --wait-time-seconds 0 || true)
# Com a fila vazia (consumer já consumiu), duplique via novo POST + reenvio:
KEY3=$(uuidgen)
curl -s -X POST "$BASE_URL/v1/contratos/$CONTRATO/autorizacoes" \
  -H 'Content-Type: application/json' -H "Idempotency-Key: $KEY3" \
  -d '{"id_conta":"ACC-003","valor":10.00,"moeda":"BRL","tipo_operacao":"DEBITO"}' >/dev/null
sleep 2
# O relay publica 1× por INSERT de outbox; para forçar duplicata, repita a
# mensagem na fila com o MESMO event_id do corpo recebido nos logs:
#   aws --endpoint-url http://localhost:4566 sqs send-message \
#     --queue-url http://localhost:4566/000000000000/finance-platform-fraud-queue \
#     --message-body '<envelope copiado do log do relay>'
docker compose --profile ghcr logs --since 2m fraud-consumer | grep -iE "duplicate|dedup|already"
```

**Esperado**: na duplicata, o consumer loga **duplicate/skip** (dedup por
`event_id`) e faz ACK (`DeleteMessage`) **sem** efeito colateral repetido.

**Limitações:** a deduplicação em memória não sobrevive a reinícios. O Compose configura o Accounting Consumer com backend DynamoDB, mas isso não comprova efeito contábil exatamente uma vez em todas as falhas. Consulte o [registro de riscos](docs/migration/risk-register.md). Notificações e análise de risco usam comportamento simulado.

## 8. DLQ (opcional)

```bash
# Mensagem inválida direto na fila → consumer não faz ACK → DLQ após 5 tentativas
aws --endpoint-url http://localhost:4566 sqs send-message \
  --queue-url http://localhost:4566/000000000000/finance-platform-fraud-queue \
  --message-body '{"detail":{"event_id":"invalido"}}'
sleep 200   # 5 × visibility 30s
aws --endpoint-url http://localhost:4566 sqs get-queue-attributes \
  --queue-url http://localhost:4566/000000000000/finance-platform-fraud-queue-dlq \
  --attribute-names ApproximateNumberOfMessages
```

**Esperado**: DLQ com 1 mensagem (na AWS: alarme `fraud-dlq-depth` dispara).

## 9. Teardown

```bash
docker compose --profile ghcr down   # preserva volumes
# docker compose --profile ghcr down -v   # opcional: remove dados locais
```

---

## Estado atual e limitações

| Área | Estado |
| --- | --- |
| API HTTP | Implementada; smoke test com DynamoDB Local registrado |
| Accounting Consumer | Implementado; imagem publicada e backend DynamoDB configurado |
| Imagens GHCR | Publicadas para authorization, accounting e notification; acesso privado necessário |
| Imagem de risco | Referência autorizada e pull devem ser confirmados pelo operador |
| Compose | Configuração validada; execução integrada completa ainda não comprovada |
| Outbox e consumidores | Limitações de recuperação e deduplicação registradas na auditoria |
| AWS | Não necessária para esta demo; nenhum deployment AWS faz parte deste roteiro |

Consulte a [auditoria](docs/migration/architecture-audit.md), os
[quality gates](docs/migration/quality-gates.md) e o
[plano local](docs/migration/local-development-plan.md).
