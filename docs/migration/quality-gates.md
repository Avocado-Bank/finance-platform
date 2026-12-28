# Verificações da migração

Os resultados abaixo são das novas execuções. Contagens de integração e contrato são recortes da suíte de cada serviço. Não somá-las novamente. Um traço indica etapa sem script ou sem aplicação naquele projeto.

| Projeto | npm ci | Lint | Testes | Linhas | Build | Contratos | Integração | Docker | Terraform | Actions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| finance-platform-contracts | OK | OK | 20 | Sem coleta | OK | Schema e compatibilidade | — | — | — | [OK](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879153084) |
| authorization-service | OK | OK | 68 | 98,12% | OK | 4 | 24 + HTTP local | [OK](https://github.com/Avocado-Bank/authorization-service/actions/runs/51896371001) | — | [OK](https://github.com/Avocado-Bank/authorization-service/actions/runs/51896370985) |
| accounting-consumer | OK | OK | 89 | 99,38% | OK | Na suíte | Transporte simulado | [OK](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896384706) | — | [OK](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896300538) |
| notification-consumer | OK | OK | 43 | 97,75% | OK | Na suíte | Transporte simulado | [OK](https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896402725) | — | [OK](https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896318366) |
| finance-platform | Relay | HTML/JS | 6 | Sem coleta | Estático | Dados | Navegação | Relay e Compose | fmt, init, validate | [CI](https://github.com/Avocado-Bank/finance-platform/actions/workflows/ci.yml) |

## Evidências e limitações

- Contratos passaram por instalação, lint, testes de schema e compatibilidade, validate, build, empacotamento e instalação pelo registry. Nenhum percentual de cobertura foi inferido.
- Autorização manteve o gate de 80% em domínio e aplicação. A execução completa obteve 98,12% de linhas e 94,39% de branches. A suíte isolada de integração inicialmente falhou no gate. Após ampliar os testes de falhas, replay e perfis inválidos, os 24 testes passaram com 89,2% de linhas e 85,04% de branches. O teste de contrato isolado passou com quatro testes.
- O smoke test HTTP local usou NestJS e DynamoDB Local. Validou saúde, 422, 201, 200, 409 e 402, um único débito e uma linha de outbox. Os testes dos consumidores usam transportes controlados. Nenhum projeto declarou um script `test:e2e`. Não houve ensaio completo em AWS ou LocalStack.
- npm audit retornou zero vulnerabilidades conhecidas nas instalações principais analisadas após as atualizações. Erros anteriores de resolução do npm e do audit foram registrados. O resultado não cobre vulnerabilidades futuras ou pacotes do sistema operacional das imagens.
- O módulo passou por Terraform 1.5.7 com `fmt -check -recursive`, `init -backend=false` e `validate`. Compose passou em `config`. O Dockerfile do relay local foi construído. A validação não estabelece equivalência com serviços gerenciados.
- O navegador percorreu 30 seções em 1440 e 390 pixels e abriu 34 fichas de componentes. As 62 verificações automatizadas com axe, incluindo o tema escuro nas duas larguras, passaram após a correção dos nomes acessíveis. As seis verificações Node cobrem os modelos e o catálogo. Validação HTML aprovada. A avaliação automatizada não substitui testes com tecnologias assistivas.
- [Workflow do portal](../../.github/workflows/pages.yml) separa build de publicação e restringe o deployment a main. [Histórico de Pages](https://github.com/Avocado-Bank/finance-platform/actions/workflows/pages.yml). Os dados de execução detalhados ficam sob custódia local.

## Verificação da plataforma

[CI no PR](https://github.com/Avocado-Bank/finance-platform/actions/runs/52005003112) · [CI em main](https://github.com/Avocado-Bank/finance-platform/actions/runs/52005096076) · [Deploy do portal](https://github.com/Avocado-Bank/finance-platform/actions/runs/52005096112)

O relay preexistente passou por npm ci, npm audit, checagem de sintaxe e build Docker. Os perfis padrão, build e ghcr passaram na validação de configuração. Os testes do navegador foram repetidos no site publicado.

## Encerramento com trabalho em andamento

Um ensaio local adicional enviou `SIGTERM` a processos Node construídos das revisões de entrega. Na API, uma resposta de `/health` foi mantida em andamento em loopback. O servidor terminou a resposta com 200 antes de concluir `onApplicationShutdown`. Não foi executada uma transação financeira durante o sinal.

Nos consumidores públicos, o teste usou os pontos de entrada reais, dados sintéticos e uma implementação de teste de `SQSClient.send`. O sinal interrompeu o long polling e preservou o ACK em andamento. Com dois itens no lote, contabilidade concluiu os dois e notificação deixou o segundo sem ACK, disponível para reentrega após o prazo de visibilidade. O item inválido permaneceu sem confirmação. Os processos terminaram sem novo polling.

Esse ensaio não mede o prazo de encerramento no ECS nem a durabilidade de efeitos com SQS real. O [registro de imagens](package-migration.md) separa o teste de execução atual da verificação dos manifests históricos.
