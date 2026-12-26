# Finance Platform · Avocado Bank

[Portal de arquitetura](https://avocado-bank.github.io/finance-platform/) · [Uso offline](docs/portal/README.md) · [Migração](docs/migration/README.md) · [Riscos verificados](docs/migration/risk-register.md)

> Os desenhos históricos descrevem objetivos de arquitetura. A [auditoria de implementação](docs/migration/architecture-audit.md) identifica os adapters simulados e as limitações. Não houve provisionamento AWS nem teste de capacidade.

Meta-repo agregador da plataforma de **autorização de transações financeiras**.
A implementação vive em 6 repositórios da org GitHub [`Avocado-Bank`](https://github.com/Avocado-Bank). Este repositório concentra documentação, ADRs, diagramas, docker-compose local e Terraform.

## Visão

```text
Cliente → ALB → authorization-service (NestJS) → DynamoDB single-table
                                                    │ Outbox + Streams
                                                    ▼
                                              Outbox Relay
                                                    │ EventBridge (AWS) / fan-out SQS (local)
                        ┌───────────────────────────┼───────────────────────────┐
                        ▼                           ▼                           ▼
              accounting-consumer         Análise de risco           notification-consumer
```

- Reserva atômica de limite + `Idempotency-Key` (ADR-003/004)
- Evento `TransacaoAutorizada` v1 via package de contratos (ADR-008)
- Consumidores projetados para reentrega com deduplicação por `event_id` (ADR-007)

## Mapa dos repositórios

| Repo | Papel |
| --- | --- |
| [finance-platform-contracts](https://github.com/Avocado-Bank/finance-platform-contracts) | OpenAPI + JSON Schema + package npm `@avocado-bank/finance-platform-contracts` |
| [authorization-service](https://github.com/Avocado-Bank/authorization-service) | Core síncrono: POST autorizações, outbox, relay |
| [accounting-consumer](https://github.com/Avocado-Bank/accounting-consumer) | Ledger em DynamoDB ou logs, com limitações de reprocessamento |
| Análise de risco (acesso restrito) | Destino assíncrono da regra pública |
| [notification-consumer](https://github.com/Avocado-Bank/notification-consumer) | Notificação mock |
| [finance-platform](https://github.com/Avocado-Bank/finance-platform) (este) | Docs, compose, Terraform |

[Pacotes e imagens](docs/migration/package-migration.md) exigem acesso autenticado. Para reproduzir uma implantação, selecione o digest verificado.

## Validação local

Veja o [plano de desenvolvimento](docs/migration/local-development-plan.md) antes de ativar os perfis. O Compose padrão configura o emulador e o relay. Os serviços de aplicação exigem configuração adicional. O [roteiro de demonstração](demo-script.md) descreve os cenários a validar.

```sh
node --test scripts/portal.test.cjs
docker compose -f docker-compose/docker-compose.yml config --quiet
cd terraform
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

## Estado verificado

| Área | Evidência | Limite atual |
|---|---|---|
| Autorização | [Teste HTTP e integração](docs/migration/quality-gates.md) | Divergência do saldo informado em concorrência e recuperação de chaves pendentes. |
| Eventos | [Auditoria de código](docs/migration/architecture-audit.md) | Outbox transacional com recuperação de publicação incompleta. |
| Consumidores | [Registro de riscos](docs/migration/risk-register.md) | Entrega real de notificações e deduplicação durável incompletas. |
| Entrega | [Transferências e CI](docs/migration/transfer-report.md) | AWS sem provisionamento, carga ou SLA verificado. |

Consulte o [índice de documentação](docs/README.md), as [decisões 001 a 010](docs/adr/README.md) e o [guia de implantação](docs/deployment.md).

## Fora do escopo

Cognito real, EKS, Kinesis, service mesh, provedor real de risco e implantação em múltiplas regiões.
