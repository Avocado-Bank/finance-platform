# Implantação AWS e pré-requisitos

Esta configuração foi validada sem backend. O [desenho AWS](diagrams/deployment-aws.md) registra a topologia pretendida. O [registro de riscos](migration/risk-register.md) identifica bloqueios para uma implantação futura. Nenhuma execução de Terraform contra a conta AWS ocorreu na migração.

## Entradas e imagens

| Variável | Padrão | Observação |
|---|---|---|
| `region` | `us-east-1` | região-alvo (ajuste também `availability_zones`) |
| `environment` | `dev` | tag dev/staging/prod |
| `project_name` | `finance-platform` | prefixo de todos os recursos (evita colisão de nomes) |
| `authorization_image`, `accounting_image`, `fraud_image`, `notification_image` | Três digests e uma referência restrita obrigatória | Usar os quatro digests verificados em variáveis externas |
| `repository_credentials_secret_arn` | `""` (sem autenticação) | ARN do secret com PAT se as imagens GHCR forem privadas (§8) |
| `authorization_desired_count` / `consumer_desired_count` | `1` / `1` | escala (HA mínima: `2`) |
| `task_cpu` / `task_memory` | `256` / `512` | sizing Fargate (0.25 vCPU/512 MB — mínimo da demo) |
| `sqs_max_receive_count` / `sqs_visibility_timeout` / `sqs_receive_wait_time` | `5` / `30` / `20` | política de retry/DLQ e long polling |
| `*_table_name` (4 tabelas) | `finance-platform-*` | convenção de nomes (single-table auth, checkpoint, accounting-entries, consumer-idempotency) |
| `dynamodb_billing_mode` | `PAY_PER_REQUEST` | sob demanda |
| `log_retention_days` | `7` | retenção CloudWatch Logs |
| `event_source_prefix` / `event_detail_type` | `co.whoo-internet.finance.authorization` / `TransacaoAutorizada` | contrato de eventos — **não mudar sem atualizar consumers/regra** |


## Antes de uma implantação

1. Definir orçamento e isolamento de conta, região, backend remoto e processo de aprovação. O backend S3 está comentado no módulo. Confirmar IAM, TLS, autenticação na borda, PITR, redundância e recuperação da outbox. Remover a definição de AWS_REGION da Lambda antes de provisionar.
2. Fornecer os digests por `*_image` e conferir a plataforma Linux x86_64. As imagens são privadas. O fluxo `repositoryCredentials` requer uma referência segura e acesso limitado na execution role, conforme [ecs.tf](../terraform/ecs.tf). O valor vazio não autentica. Nunca salvar credenciais no Git, em argumentos de comando ou em logs.
3. Se aprovado, avaliar espelhamento em ECR ou acesso direto ao GHCR. Verificar retenção, rotação e acesso ao registro. Na troca de imagem, controlar o digest por revisão de task e preservar o anterior para retorno.
4. Revisar um plano em ambiente autorizado sem sobrescrever alterações concorrentes. Nenhuma alteração de infraestrutura faz parte desta migração. Testar primeiro em sandbox autorizado com dados sintéticos, conferir saúde, alarmes, limites, identificação de evento, ledger e encerramento.
5. Definir retorno à revisão anterior sem redébito ou replay indiscriminado. Desativar somente recursos efêmeros autorizados após análise de retenção e de integridade.

## Verificação em eventual ambiente autorizado

| Sinal | Evidência esperada |
|---|---|
| ALB e tasks | Destinos saudáveis, `GET /health` com 200 e revisão correta por digest. Conferir `aws ecs list-tasks --cluster finance-platform` e o log group `/ecs/finance-platform-authorization` com acesso de leitura. |
| Autorização | Usar contrato sintético exclusivo. POST inicial 201, repetição 200 com mesmo id, payload divergente 409, saldo atualizado uma única vez. |
| Eventos | Um item de outbox por commit. Correlacionar event_id e trace_id com o relay, cada consumidor e o lançamento. Inspecionar falhas parciais, ausência de ACK e redrive. |
| Recuperação | Verificar alarme, tempo de recuperação e efeito único após replay. Restaurar a revisão conhecida se houver divergência e preservar evidência de todos os efeitos. |

## Custos e disponibilidade

Estimar por região as horas de ALB e capacidade, tasks Fargate, IPv4, operações DynamoDB e índices, invocações Lambda, eventos, filas, logs, alarmes, segredos e saída de dados. Não assumir gratuidade. Usar a [calculadora AWS](https://calculator.aws/) antes da aprovação. Não houve compra, deploy ou medição de SLA.
