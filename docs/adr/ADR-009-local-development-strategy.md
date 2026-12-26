# ADR-009 — Desenvolvimento local da Finance Platform
Proposto em 25/12/2026. O plano não altera a infraestrutura nem executa provisionamento.

## Contexto e decisão
O repositório já contém docker-compose/docker-compose.yml, init/init-localstack.sh, scripts/seed-contract.sh e outbox-relay-local. Não substituir sem executar uma baseline. A configuração existente usa LocalStack 3, DynamoDB/SQS e relay de fan-out direto; em AWS a Lambda publica em EventBridge. Usar os mesmos serviços Node.js/TypeScript, Dockerfiles e contratos em todos os ambientes. Diferenciar endpoints, credenciais de teste, composição de adapters e configuração, não as regras de negócio.

| Camada | Estratégia |
|---|---|
| Unitário | Jest/Vitest, ports fakes, relógio e UUID controlados, sem rede |
| Integração | Testcontainers + DynamoDB Local; testar conditional writes, TransactWrite e schema. Instâncias descartáveis e tabelas por suite |
| E2E padrão | Docker Compose com LocalStack licenciado ou alternativa SQS compatível validada; perfil build como padrão, ghcr opcional com permissões |
| EventBridge | Perfil opcional com LocalStack compatível/licenciado; sem licença, fan-out SQS existente com envelope detail; não equivale a testar regras EventBridge |
| Edge | Nginx opcional para rota local, timeouts, correlation ID; não prova semântica de API Gateway/ALB/IAM |
| Observabilidade | Perfil obs: OTel Collector OTLP, Jaeger para traces, Prometheus para métricas, Grafana para painéis; instrumentação Node antes do bootstrap |
| Bootstrap | AWS CLI com endpoint explícito, região e credenciais fictícias; scripts idempotentes alinhados a Terraform; Terraform local opcional após matriz de compatibilidade |
| Dados | Seed determinístico, contratos ativos/inativos, limite zero e positivo; sem PII nem dados reais |

## Licença e paridade
O compose atual fixa major 3, mas ainda é uma tag mutável. Registrar digest, licença e política de atualização. LocalStack atual requer token e entitlement para recursos licenciados; não presumir que EventBridge ou CI sejam gratuitos. Confirmar plano e uso comercial antes de adquirir. Nunca colocar token em .env.example, imagem ou logs. DynamoDB Local não reproduz throughput/partitioning e não lança TransactionConflictException nas APIs transacionais; usar injeção de falhas para essa condição. Testcontainers exige Docker. SQS compatível deve passar testes de visibility timeout, redelivery, redrive e long polling; se não suportar DLQ, declarar a lacuna. Nenhum emulador certifica IAM, SLA, multi-AZ ou desempenho AWS.

## Plano incremental
1. Fixar SHAs e versões; executar compose config e baseline do ambiente existente; documentar divergências.
2. Padronizar configuração de endpoint por adapter e isolamento de rede; proibir credenciais reais e endpoints AWS em perfil local; bind em loopback para portas expostas.
3. Gerar manifesto de recursos a partir dos access patterns e Terraform, comparar tabelas, TTL, Streams, GSI, filas e políticas. Bootstrap repetível e seed com centavos/fixtures sintéticos.
4. Integrar Testcontainers aos testes existentes com cleanup e timeout; manter testes rápidos em cada PR.
5. E2E com Compose: iniciar healthchecks, seed, chamar POST /v1/contratos/{id_contrato}/autorizacoes, verificar resultado e evento, ledger e ACK, validar schema.
6. Concorrência: saldo 1000, débitos 800/700 simultâneos, no máximo um aprovado; também 100 débitos pequenos válidos, assert saldo persistido e resposta/evento coerentes; mesma chave/replay, chave com payload distinto, falha após acquire, expiração TTL, redelivery simultâneo.
7. Resiliência: interromper relay entre publish/checkpoint, falha parcial de fan-out, evento inválido, timeout de visibility, reinício de consumer, DLQ e redrive; validar nenhum débito ou efeito de negócio duplicado.
8. Observabilidade: métricas de latência p50/p95/p99, conflitos, replay, idade de fila, falhas de publish e DLQ; logs sem PII; propagar contexto W3C. Adicionar Nginx e dashboards somente como perfis.
9. CI: lint, build, coverage gate, contract compatibility, integração, compose config e E2E isolados; docker build e terraform fmt/init -backend=false/validate; guardar relatórios por SHA, sem terraform apply.
10. Paridade AWS em ambiente efêmero somente após autorização explícita de custo; testar IAM, EventBridge, quotas, hot keys e carga real. Não executar nesta missão.

## Critérios
Zero saldo negativo; idempotência de efeitos após reinício; schema válido; recuperação de eventos sem perda demonstrada; bootstrap repetível; documentação de diferenças. Cobertura mínima atual do core: 80% domain/application; não inferir cobertura de todos os serviços. Registrar gaps antes de declarar aprovação.

## Consequências
Menor custo e feedback rápido; manutenção de adapters equivalentes e risco de divergência sem testes de contrato. Não trocar a implementação atual nesta etapa. O ambiente existente não foi executado neste preflight.

## Referências
- [Compose atual](../../docker-compose/README.md)
- [LocalStack licensing](https://docs.localstack.cloud/aws/licensing/)
- [LocalStack auth](https://docs.localstack.cloud/aws/getting-started/auth-token/)
- [DynamoDB Local usage notes](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.UsageNotes.html)

## Revisão da migração

Compose padrão e perfil build passaram em config. O Dockerfile do relay existente foi construído. O teste isolado da API cobriu replay e erros contra DynamoDB Local. O fluxo completo LocalStack não foi iniciado. Consultar o [plano e a matriz de paridade](../migration/local-development-plan.md) antes de habilitar perfis. O [plano Hobby](https://www.localstack.cloud/pricing) é voltado a uso não comercial. Não assumir a mesma licença para imagens históricas e atuais.
