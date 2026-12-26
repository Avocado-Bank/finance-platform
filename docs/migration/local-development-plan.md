# Estratégia local e matriz de paridade

[ADR-009](../adr/ADR-009-local-development-strategy.md) permanece proposto. Esta etapa é de planejamento. Mantêm-se Node.js, contratos, Dockerfiles, regras de domínio e casos de uso. Só os endpoints, os adapters de infraestrutura e a configuração devem variar.

## Linha de base

O [Compose](../../docker-compose/docker-compose.yml) prevê LocalStack 3 com DynamoDB e SQS, [bootstrap](../../docker-compose/init/init-localstack.sh), [seed](../../docker-compose/scripts/seed-contract.sh) e [relay local](../../docker-compose/outbox-relay-local/index.js). O perfil padrão não inicia os serviços de aplicação. O relay acessa Streams com TRIM_HORIZON em memória e faz fan-out direto. Não reproduz a regra EventBridge nem o checkpoint da Lambda. O runner alternativo do serviço tem um caminho próprio de checkpoint.

O perfil `build` resolve `../authorization-service` a partir de `docker-compose/`. Clones irmãos do repositório agregador ficam um nível acima. Rever contextos, a montagem do secret npmrc e o target `api` no futuro. Sem target explícito o Dockerfile da autorização termina em `tools`. O perfil `ghcr` requer autorização para as imagens privadas. Não combinar perfis que reutilizam nomes e portas. Validação de sintaxe não inicia serviços nem testa o acesso ao registry.

O bootstrap aceita recursos existentes e tolera erros de ativação de TTL. Repetir não comprova que o estado converge. O seed grava o item e pode substituir o saldo de um contrato reutilizado. Isolar por suite, usar identificador novo e falhar em colisões não intencionais.

## Decisões propostas

| Perfil ou etapa | Dependências | Critério e diferença em relação à AWS |
|---|---|---|
| Unitário | Jest ou Vitest, relógio e IDs controlados | Sem rede. Não mede latência de rede ou disponibilidade. |
| Integração | Testcontainers com Docker e DynamoDB Local | Tabelas isoladas por execução. Verificar transação, condições e rollback. Injetar conflitos não gerados pelo emulador. |
| Mensageria | LocalStack licenciado ou candidato como ElasticMQ | Homologar payload e envelope, long polling, visibilidade, reentrega, DLQ e redrive. Registrar semântica ausente. |
| E2E | Serviços existentes, imagem por digest ou build do mesmo código | Guardar trace_id, id_autorizacao e event_id sintéticos. Conferir ledger, ACK, deduplicação após restart e efeito de falha parcial. |
| Borda opcional | Nginx | Testar timeout, correlação e headers. Não certifica IAM, WAF, ALB ou API Gateway. |
| Observabilidade opcional | OpenTelemetry Collector e Jaeger, Prometheus e Grafana | Instrumentar antes do bootstrap. Medir p50, p95, p99, retries, idade, erros e DLQ. Nenhuma PII em spans, logs ou labels. |
| Infraestrutura | AWS CLI com endpoint local, Terraform sem backend | Comparar manifesto de tabelas, índices, TTL, filas e redrive. Nunca apontar comandos locais para a conta AWS real. |

## Licença e custos

A imagem histórica `localstack/localstack:3` não comprova direito de uso de imagens atuais. Validar o digest e os termos daquela distribuição. Consultar [licenciamento](https://docs.localstack.cloud/aws/licensing/), [autenticação](https://docs.localstack.cloud/aws/getting-started/auth-token/) e [planos do LocalStack](https://www.localstack.cloud/pricing). Hobby destina-se a uso não comercial. Confirmar elegibilidade comercial, cobertura de EventBridge e licença de CI antes de escolher um plano ou distribuir o ambiente. Não houve aquisição de licença.

[DynamoDB Local](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.UsageNotes.html) não reproduz limites de throughput, particionamento de produção nem TransactionConflictException. Orçar memória, disco, downloads e minutos de CI. Perfis adicionais devem ser opcionais. Custos de sandbox AWS, imagens privadas e observabilidade gerenciada dependem de aprovação e medição.

## Roadmap e critérios de aceite

1. Fixar digests e separar uma rede por execução com portas em loopback, credenciais fictícias e endpoints permitidos explicitamente. Bloquear metadata externa e acesso à AWS nos perfis locais.
2. Repetir o bootstrap duas vezes, comparar a configuração real com o manifesto e provar que seed não substitui estado prévio. Fixtures de contrato ativo, inativo, inexistente, limite zero e valores de fronteira. Remover somente dados da própria execução.
3. Validar OpenAPI e JSON Schema nas duas pontas. Rodar autorização e replay com uma única cobrança, conflito de payload e validação de saldo e evento em ambas as ordens 400/300. Com 800/700 permitir apenas uma aprovação sobre 1.000. Repetir com cem débitos pequenos.
4. Injetar falha após acquire, timeout após commit, interrupção entre publicação e checkpoint, erro parcial e indisponibilidade além da janela. Exigir reconciliação por event_id, estabilidade do resultado e efeito contábil único após reinício, redelivery simultâneo e redrive.
5. Adicionar perfis opcionais só após validar isolamento. Comparar traces e métricas dos dois caminhos de entrega. Avaliar IAM, quotas, zonas, desempenho e custo em ambiente real somente sob autorização separada.
