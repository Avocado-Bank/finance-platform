# Registro público de riscos

P0 identifica ameaça à coerência financeira, à recuperação de solicitações ou à entrega de eventos. P1 exige correção antes do uso afetado. P2 identifica reforço operacional. Probabilidade e esforço são estimativas de engenharia para triagem, sem histórico de incidentes nem compromisso de prazo. As ocorrências locais, inspeções e hipóteses de impacto são identificadas individualmente.

| Prioridade | Probabilidade | Risco | Esforço | Reprodução |
| --- | --- | --- | --- | --- |
| P0 | Alta | [Saldo informado diverge do saldo após commits concorrentes](https://github.com/Avocado-Bank/authorization-service/issues/1) | 5–8 dias | [fonte](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78) |
| P0 | Média | [Recuperar aquisição de idempotência interrompida](https://github.com/Avocado-Bank/authorization-service/issues/2) | 5–8 dias | [fonte](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbIdempotencyRepository.ts#L49-L77) |
| P1 | Alta | [Validar expressão DynamoDB em operações de devolução](https://github.com/Avocado-Bank/authorization-service/issues/3) | 1–2 dias | [fonte](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78) |
| P1 | Média | [Alinhar precisão de valores e representação de idempotência](https://github.com/Avocado-Bank/authorization-service/issues/4) | 5–10 dias | [fonte](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/domain/value-objects/ValorMonetario.ts#L13-L35) |
| P0 | Média | [Definir recuperação durável de eventos após falha do relay](https://github.com/Avocado-Bank/finance-platform/issues/2) | 5–10 dias | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L35-L44) |
| P1 | Alta | [Separar campos de persistência do evento de integração](https://github.com/Avocado-Bank/finance-platform/issues/3) | 1–2 dias | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda/outbox-relay/index.js#L70-L110) |
| P1 | Alta | [Remover variável reservada da configuração da Lambda](https://github.com/Avocado-Bank/finance-platform/issues/4) | 0,5 dia | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L23-L30) |
| P1 | Alta | [Definir controles de entrada e transporte para uso externo](https://github.com/Avocado-Bank/finance-platform/issues/5) | 3–5 dias | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/alb.tf#L46-L55) |
| P1 | Média | [Documentar e testar recuperação de dados e redundância](https://github.com/Avocado-Bank/finance-platform/issues/6) | 3–5 dias | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/dynamodb.tf#L65-L68) |
| P2 | Média | [Restringir logs da função e ampliar sinais de entrega](https://github.com/Avocado-Bank/finance-platform/issues/7) | 2–4 dias | [fonte](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/iam.tf#L180-L185) |
| P1 | Média | [Alinhar chave, retenção e reprocessamento do ledger](https://github.com/Avocado-Bank/accounting-consumer/issues/2) | 3–5 dias | [fonte](https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/adapters/outbound/ledger/DynamoDbLedger.ts#L18-L34) |
| P1 | Alta | [Persistir deduplicação antes de habilitar envios reais](https://github.com/Avocado-Bank/notification-consumer/issues/2) | 2–4 dias | [fonte](https://github.com/Avocado-Bank/notification-consumer/blob/8f74d2d9ade1bbe72b8feeb11133ecbe947a080b/src/main.ts#L11-L20) |
| P1 | Média | [Especificar a direção contábil de devoluções no evento v1](https://github.com/Avocado-Bank/accounting-consumer/issues/3) | 3–5 dias | [fonte](https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/domain/value-objects/EntryDirection.ts) |

## P0 · Saldo informado diverge do saldo após commits concorrentes

[Issue authorization-service #1](https://github.com/Avocado-Bank/authorization-service/issues/1) · [Código por SHA](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78)

**Evidência e reprodução**  
DynamoDB Local, duas leituras de 1000. Commit 400 depois 300 produz respostas e eventos 600 e 700, persistido 300. Ordem inversa produz 700 e 600. No controle 800 e 700 só o primeiro foi aprovado.

**Impacto**  
Clientes e reconciliação podem observar saldo obsoleto.

**Recomendação**  
Condicionar à versão lida, reler e recalcular com retry limitado.

**Critério de aceitação**  
Saldo após cada commit igual ao da autorização e evento nas duas ordens, sem débito duplicado.

## P0 · Recuperar aquisição de idempotência interrompida

[Issue authorization-service #2](https://github.com/Avocado-Bank/authorization-service/issues/2) · [Código por SHA](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbIdempotencyRepository.ts#L49-L77)

**Evidência e reprodução**  
DynamoDB Local com timeout sintético após acquire. Retry gerou IdempotencyConflictError. Avançar o relógio além do TTL mantendo o item também retornou conflito. Payload divergente foi rejeitado.

**Impacto**  
Retry legítimo fica bloqueado até remoção do item.

**Recomendação**  
Lease com proprietário, fencing e verificação durável do resultado. Reavaliar estados terminais de recusa.

**Critério de aceitação**  
Crash antes e depois do commit sempre converge para um efeito e replay estável.

## P1 · Validar expressão DynamoDB em operações de devolução

[Issue authorization-service #3](https://github.com/Avocado-Bank/authorization-service/issues/3) · [Código por SHA](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78)

**Evidência e reprodução**  
CREDITO em contrato sintético ativo falhou com ValidationException por :valor sem referência. ESTORNO usa o mesmo ramo, sem reprodução independente.

**Impacto**  
Uma devolução pode falhar antes do commit.

**Recomendação**  
Construir valores da expressão por tipo de operação e especificar regras de devolução com o domínio.

**Critério de aceitação**  
Crédito e estorno válidos passam em integração, replay único e limites documentados.

## P1 · Alinhar precisão de valores e representação de idempotência

[Issue authorization-service #4](https://github.com/Avocado-Bank/authorization-service/issues/4) · [Código por SHA](https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/domain/value-objects/ValorMonetario.ts#L13-L35)

**Evidência e reprodução**  
Comparar computeRequestHash para 1.0000001 e 1.0000002 com demais campos iguais. A representação canônica é igual. O DTO aceita number positivo.

**Impacto**  
Valores distintos podem ser interpretados como um único pedido.

**Recomendação**  
Acordar escala por moeda, rejeitar excesso e versionar normalização antes de alterar armazenamento.

**Critério de aceitação**  
Propriedades de arredondamento e limites por moeda cobertos, replay legado preservado.

## P0 · Definir recuperação durável de eventos após falha do relay

[Issue finance-platform #2](https://github.com/Avocado-Bank/finance-platform/issues/2) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L35-L44)

**Evidência e reprodução**  
Mapping limita a dez retries e 300 s sem destination ou resposta parcial. Com PutEvents simulado, falha parcial em lote A/B lançou erro e o retry reenviou A e B. Descarte AWS não foi reproduzido.

**Impacto**  
Possível lacuna de entrega após esgotamento e duplicação no retry.

**Recomendação**  
Destino de falha, controle por sequência, alarme de idade e reconciliador por event_id.

**Critério de aceitação**  
Indisponibilidade maior que a janela seguida de replay preserva todos os IDs e efeitos únicos.

## P1 · Separar campos de persistência do evento de integração

[Issue finance-platform #3](https://github.com/Avocado-Bank/finance-platform/issues/3) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda/outbox-relay/index.js#L70-L110)

**Evidência e reprodução**  
Handler real com SDK simulado incluiu PK, SK e entity no Detail. O schema v1 aceita propriedades adicionais.

**Impacto**  
Acoplamento ao formato de armazenamento.

**Recomendação**  
Serializar uma projeção explícita e validar o envelope com fixtures v1.

**Critério de aceitação**  
Somente campos do evento chegam ao barramento e consumidores aceitam o envelope.

## P1 · Remover variável reservada da configuração da Lambda

[Issue finance-platform #4](https://github.com/Avocado-Bank/finance-platform/issues/4) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L23-L30)

**Evidência e reprodução**  
Inspeção da função mostra AWS_REGION no mapa de ambiente. A documentação do runtime reserva a chave. Terraform validate não faz essa checagem remota.

**Impacto**  
Risco de rejeição ao criar a função.

**Recomendação**  
Usar a região fornecida pelo runtime. Ver https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html

**Critério de aceitação**  
Teste estático garante ausência de chaves reservadas definidas pelo módulo.

## P1 · Definir controles de entrada e transporte para uso externo

[Issue finance-platform #5](https://github.com/Avocado-Bank/finance-platform/issues/5) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/alb.tf#L46-L55)

**Evidência e reprodução**  
Listener HTTP na porta 80 e regra de entrada ampla em terraform/network.tf. Não há evidência de endpoint implantado.

**Impacto**  
Transporte desprotegido se aplicado sem controles externos.

**Recomendação**  
Exigir HTTPS e autenticação na borda, limitar ingresso e revisar egress. ALB é uma decisão arquitetural válida.

**Critério de aceitação**  
Teste de infraestrutura bloqueia exposição HTTP de dados e chamadas sem identidade.

## P1 · Documentar e testar recuperação de dados e redundância

[Issue finance-platform #6](https://github.com/Avocado-Bank/finance-platform/issues/6) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/dynamodb.tf#L65-L68)

**Evidência e reprodução**  
PITR desligado nas quatro tabelas e contagem inicial de uma task por serviço em variables.tf.

**Impacto**  
Recuperação limitada e pausa potencial ao perder uma task.

**Recomendação**  
Definir RPO e RTO, estimar custos de PITR e redundância antes de ativar.

**Critério de aceitação**  
Restauração isolada e perda de uma zona passam dentro dos objetivos aprovados.

## P2 · Restringir logs da função e ampliar sinais de entrega

[Issue finance-platform #7](https://github.com/Avocado-Bank/finance-platform/issues/7) · [Código por SHA](https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/iam.tf#L180-L185)

**Evidência e reprodução**  
Permissões de logs com recurso universal. CloudWatch cobre DLQ e 5xx do ALB, sem alarme específico de idade do stream no módulo.

**Impacto**  
Permissões excedentes e detecção tardia.

**Recomendação**  
Escopo por log group e stream, medir falha parcial, atraso e rastreio de ponta a ponta.

**Critério de aceitação**  
Política validada e ensaio de alarme para atraso do relay.

## P1 · Alinhar chave, retenção e reprocessamento do ledger

[Issue accounting-consumer #2](https://github.com/Avocado-Bank/accounting-consumer/issues/2) · [Código por SHA](https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/adapters/outbound/ledger/DynamoDbLedger.ts#L18-L34)

**Evidência e reprodução**  
PutCommand sem condição grava entry_id e event_id. Terraform usa event_id como PK. O marcador em DynamoDbIdempotencyRepository não grava expires_at.

**Impacto**  
Redelivery pode reescrever lançamento e a retenção declarada não se aplica ao marcador.

**Recomendação**  
Formalizar chave por contexto e semântica de lançamento imutável, testar falha entre append e marcação.

**Critério de aceitação**  
Reentrega concorrente preserva lançamento original e política de retenção aprovada.

## P1 · Persistir deduplicação antes de habilitar envios reais

[Issue notification-consumer #2](https://github.com/Avocado-Bank/notification-consumer/issues/2) · [Código por SHA](https://github.com/Avocado-Bank/notification-consumer/blob/8f74d2d9ade1bbe72b8feeb11133ecbe947a080b/src/main.ts#L11-L20)

**Evidência e reprodução**  
Composition root injeta repositório em memória e gateway mock. Comparar instâncias novas para o mesmo evento.

**Impacto**  
Reinício perde deduplicação. Não há evidência de envio real duplicado.

**Recomendação**  
Persistir marcador por contexto e usar identificação do provedor.

**Critério de aceitação**  
Sem efeito duplicado após reinício ou entrega paralela.

## P1 · Especificar a direção contábil de devoluções no evento v1

[Issue accounting-consumer #3](https://github.com/Avocado-Bank/accounting-consumer/issues/3) · [Código por SHA](https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/domain/value-objects/EntryDirection.ts)

**Evidência e reprodução**  
O schema exige valor positivo. TransacaoAutorizada.toJson e buildOutboxItem não incluem tipo_operacao. O teste entry-direction.test.ts cobre o fallback por sinal.

**Impacto**  
Se uma devolução positiva chegar sem tipo, a classificação será DEBIT. Não foi observado lançamento financeiro real.

**Recomendação**  
Acordar com o domínio como transmitir a direção de forma retrocompatível antes de habilitar devoluções.

**Critério de aceitação**  
Testes de contrato integrados cobrem débito, reserva, estorno e crédito até a direção do ledger.
