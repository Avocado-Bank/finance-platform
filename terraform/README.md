# Terraform — Finance Platform (meta-repo de entrega)

Configuração AWS declarada e validada localmente. Não houve provisionamento.
VPC sem NAT, Fargate 0.25 vCPU/512 MB, DynamoDB PAY_PER_REQUEST, Lambda 128 MB,
log groups com retenção de 7 dias.

## Arquitetura declarada

```
Internet ──HTTP:80──> ALB ──/health, /v1/...──> ECS Fargate: authorization-service
                                                      │ TransactWriteItems
                                                      ▼
                                     DynamoDB single-table (PK/SK, gsi-auth,
                                     TTL `ttl`, Streams NEW_IMAGE)
                                                      │ DynamoDB Streams (INSERT OUTBOX#*)
                                                      ▼
                                     Lambda outbox-relay (Node 22)
                                                      │ PutEvents (event_id preservado)
                                                      ▼
                                     EventBridge custom bus ──regra TransacaoAutorizada──┐
                                                                                          │ fan-out
                       ┌──────────────────────────┬──────────────────────────┬────────────┘
                       ▼                          ▼                          ▼
              SQS accounting-queue       SQS fraud-queue          SQS notification-queue
              (+ DLQ, alarme)            (+ DLQ, alarme)          (+ DLQ, alarme)
                       ▼                          ▼                          ▼
              accounting-consumer        fraud-consumer           notification-consumer
              (ECS Fargate, dedup        (ECS Fargate,            (ECS Fargate,
              DynamoDB por event_id)     destino de risco)        dedup em memória)
```

Arquivos:

| Arquivo            | Conteúdo                                                             |
| ------------------ | -------------------------------------------------------------------- |
| `main.tf`          | provider, versão, backend S3 opcional (comentado)                     |
| `variables.tf`     | todas as variáveis (imagens GHCR, sizing, SQS, nomes de tabela etc.)  |
| `network.tf`       | VPC 10.0.0.0/16, 2 AZs, subnets públicas, SGs (ALB/auth/consumers)    |
| `alb.tf`           | ALB + target group (health `/health` porta 3000) + listener HTTP:80   |
| `ecs.tf`           | cluster + 4 task definitions + 4 services (Fargate)                   |
| `dynamodb.tf`      | single-table do authorization + checkpoint + accounting + idempotency |
| `sqs.tf`           | 3 filas de consumo + 3 DLQs + redrive + queue policies (EventBridge)  |
| `eventbridge.tf`   | custom bus + regra de fan-out `TransacaoAutorizada` → 3 filas         |
| `lambda.tf`        | Lambda relay do outbox (Streams → EventBridge) + event source mapping |
| `iam.tf`           | roles por serviço (execution, task auth, task consumers, relay)   |
| `cloudwatch.tf`    | 4 log groups ECS + alarmes DLQ depth>0 (×3) + ALB 5xx + SNS topic     |
| `outputs.tf`       | endpoints/ARNs/nomes úteis pós-apply                                  |

## Decisão: ALB direto, SEM API Gateway

O Authorization Service é exposto por um **Application Load Balancer direto**
(listener HTTP:80 → target group com health check `/health`). Justificativa:

1. **Menor superfície** — a API tem um único serviço backend; não há
   roteamento multi-serviço, throttling por rota, nem transformação de
   payload que justifiquem um gateway.
2. **Custo** — o ALB já é necessário para health check e balanceamento das
   tasks Fargate; uma HTTP API adicionaria custo por request sem benefício
   no escopo congelado (sem Cognito real — autenticação está fora de escopo).
3. **Contrato** — o OpenAPI (`openapi/authorization/v1`) define erros RFC 7807
   no próprio serviço; não há necessidade de mapping/autorização no gateway.
4. **Evolução** — se autenticação gerenciada for necessária no futuro, um
   Lambda Authorizer + HTTP API pode ser adicionado *na frente* do ALB sem
   alterar o serviço (o contrato não muda).

O listener atual usa HTTP. Exigir TLS e controle de acesso antes de exposição externa.

## Convenções assumidas vs. reais (reconciliação)

Consulte a [auditoria](../docs/migration/architecture-audit.md) para a matriz por revisão.

### Alinhado (lido do código real)

| Item                            | Fonte real                                                        | Stack                                                                 |
| ------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------- |
| Single-table PK/SK + `gsi-auth` | `authorization-service/src/adapters/outbound/dynamodb/DynamoDbTable.ts` | `dynamodb.tf`: PK/SK, GSI `gsi-auth` (gsi1_pk/gsi1_sk), TTL `ttl`, Streams `NEW_IMAGE` |
| Portas/health do authorization  | `.env.example` (`PORT=3000`) + OpenAPI                            | ALB target group `/health` porta 3000; `var.authorization_port`        |
| Envs dos consumers              | `notification-consumer/.env.example` | task defs injetam `SQS_QUEUE_URL`, `AWS_REGION`, `SQS_WAIT_TIME_SECONDS`, `SQS_VISIBILITY_TIMEOUT`, `SQS_MAX_NUMBER_OF_MESSAGES`, `SERVICE_NAME` |
| Parser flat **ou** envelope     | `SqsMessageBodyParser` (aceita `detail` do EventBridge)           | EventBridge → SQS entrega envelope padrão com `detail` — compatível    |
| Outbox relay                    | ADR-006 autoriza adapter equivalente                              | Lambda Streams→EventBridge preserva `event_id` (fonte: `lambda/outbox-relay/index.js`) |

### Divergências assumidas (revisar na integração final)

1. **Nomes de tabela**: o `.env.example` do authorization-service usa defaults
   `DYNAMODB_TABLE=authorization-service` e
   `DYNAMODB_CHECKPOINT_TABLE=authorization-service-checkpoint`. A stack usa o
   prefixo da plataforma (`finance-platform-authorization`,
   `finance-platform-authorization-checkpoint`) e **injeta as envs via task
   definition**, sobrescrevendo os defaults. Se o serviço ignorar as envs,
   alinhar os `var.*_table_name` aos nomes do serviço.
2. **`EVENT_SOURCE`**: o `.env.example` do serviço tem default
   `authorization-service`; a stack/relay/regra usam
   `co.whoo-internet.finance.authorization` (convenção de domínios do
   CloudEvents mapping). O relay Lambda define o source por env própria e a
   task def do serviço também injeta o valor da stack — mas se o serviço
   publicar por conta própria (`RELAY_PUBLISHER=eventbridge`) com default
   diferente, a regra de fan-out não casará. **Na stack AWS o relay é a
   Lambda**; o publisher in-process do serviço deve permanecer desativado.
3. **Checkpoint.** O mapping da Lambda gerencia o progresso na AWS. A tabela separada atende ao relay opcional da autorização. A demonstração local usa iteradores voláteis.
4. **Idempotência.** A task contábil seleciona os adapters DynamoDB. Não há transação entre append e marcação. O adapter de notificação usa memória.
5. **Ledger.** O módulo usa `event_id` como chave. O adapter grava também `entry_id`, sem condição de criação única. Ver o [registro de riscos](../docs/migration/risk-register.md).
6. **Entrega.** A regra declara três destinos, cada um com redrive da fila para sua DLQ. A janela de retries do relay é finita.
7. **HTTP.** O controller NestJS já responde ao POST e o teste local confirmou a rota de saúde. A execução do ALB segue sem verificação.

## Validação local

```sh
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

Terraform 1.5.7 validado. A [implantação](../docs/deployment.md) depende de aprovação de custo, resolução das pendências e imagens privadas por digest. Informar `fraud_image` pelo canal restrito. A autenticação de registro requer um ARN de credencial autorizado para a role de execução. Não armazenar esse valor no repositório.
