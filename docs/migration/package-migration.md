# Registro de contratos e imagens

O pacote restrito `@avocado-bank/finance-platform-contracts@1.0.2` é servido em `https://npm.pkg.github.com`. A versão de distribuição avançou. O esquema do evento permanece v1. A [tag v1.0.2](https://github.com/Avocado-Bank/finance-platform-contracts/tree/v1.0.2), a [publicação](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879199862) e a [instalação isolada](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879719768) vinculam a entrega ao código.

O registro de origem mantém 1.0.0 e 1.0.1. Não sobrescrever uma versão publicada. Os lockfiles dos consumidores registram o tarball novo com a integridade verificada. A instalação local também foi exercitada com cache preenchido por pacote recomposto de integridade idêntica. A instalação remota limpa comprova acesso real ao registro.

## Autorização

O projeto seleciona `@avocado-bank:registry=https://npm.pkg.github.com`. A instalação requer uma identidade com leitura do pacote. Em Actions, a identidade de cada serviço recebeu acesso ao pacote e usa `GITHUB_TOKEN` no passo de instalação. O token de publicação só é necessário no workflow de entrega. O segredo do npm chega ao build por montagem BuildKit. Nunca gravar credenciais no repositório ou na imagem.

O [GitHub alerta que forks podem obter acesso a pacotes privados](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#ensuring-workflow-access-to-your-package) quando um projeto público recebe acesso. Os três serviços públicos que leem o pacote exigem aprovação de workflows de todos os contribuidores externos em PRs de forks. O operador verificou `all_external_contributors` pela [API de permissões](https://docs.github.com/en/rest/actions/permissions). A política de revisão reduz o risco, mas não isola dependências depois que alguém aprova o código. Inspecione o diff completo, inclusive scripts npm, Dockerfiles e workflows, antes de liberar o job.

A [orientação de instalação dos contratos](https://github.com/Avocado-Bank/finance-platform-contracts#7-github-packages) distingue o token efêmero do Actions da autenticação local. A revisão da documentação não gerou nova versão do pacote.

## Imagens dos projetos públicos

As imagens continuam privadas. As novas versões usam `latest` e uma tag de revisão. O estágio de publicação comprova pull pelo digest, arquitetura `linux/amd64` e encerramento com SIGTERM em rede isolada. A API respondeu em `/health`. Para os consumidores foi verificada a sobrevivência do processo antes do sinal, sem transações SQS reais. A saída 143 é aceita no smoke test e não comprova drenagem completa de trabalho em andamento.

| Projeto | Tag da imagem | Digest publicado | Execução |
| --- | --- | --- | --- |
| authorization-service | latest, sha-3e387c0 | sha256:304840626e61fc4fc05b1a80dd21f867b3b668f228fe1e300cd0167d54332d2f | [Build e pull](https://github.com/Avocado-Bank/authorization-service/actions/runs/51896371001) |
| accounting-consumer | latest, sha-c86f66a | sha256:7bcf784c0fead5855fcb113df31bd1b291549f74191a06b25603804fb9e23d43 | [Build e pull](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896384706) |
| notification-consumer | latest, sha-c868946 | sha256:2507ff89855d9ba3e7a1ce9e7c816e4531f070b61a619a466451a7fa1a08fdff | [Build e pull](https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896402725) |

Os manifests históricos continuam na organização original. Não atribuir uma tag de uma revisão passada a uma imagem reconstruída com outras dependências. O registro não continha uma imagem separada de relay. O CI da autorização constrói os targets API e relay. A Lambda declarada é empacotada como arquivo pelo módulo.

O [ADR-010](../adr/ADR-010-integration-identifiers.md) registra os identificadores preservados. Uma fixture de contabilidade documenta a procedência do material v1.0.1. Manter essa referência histórica evita atribuir a origem a uma publicação posterior.

## Preservação de versões

Em 28/12/2026 UTC, os três serviços públicos abaixo tiveram as imagens históricas copiadas para registros privados da Avocado Bank. Cada linha representa um manifest. As tags de versão e de commit da linha identificam exatamente o mesmo conteúdo nas duas organizações. Nenhuma cópia mudou o destino de `latest` ou da tag do build atual.

| Projeto público | Tags preservadas | SHA-256 na origem e no destino | Execução |
| --- | --- | --- | --- |
| authorization-service | `1.0`, `1.0.0`, `sha-11abcad` | `sha256:8fab1701e6e7adfc8f34419303ec3b3200645479fc6d397fc004240e12a05d4b` | [Conferência](https://github.com/Avocado-Bank/authorization-service/actions/runs/52217487480) |
| authorization-service | `sha-e450af7` | `sha256:2921c5269b10ada82c626f165daadaba67508f30bf78c12c01bfa66e26150e7d` | [Conferência](https://github.com/Avocado-Bank/authorization-service/actions/runs/52217487480) |
| accounting-consumer | `1.0`, `1.0.0`, `sha-5f0edf2` | `sha256:69ecaea74c0ee17db84883d210d087a5ca8459d7d8e2dc92f42b63a7fd51e7ad` | [Conferência](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/52218238419) |
| notification-consumer | `v1.0.0` | `sha256:c073cc4a22467d2f2269d04a8190336797366635276a9b3f44aa3d7a934bd834` | [Conferência](https://github.com/Avocado-Bank/notification-consumer/actions/runs/52218327849) |

O procedimento isolado consultou a versão de origem pelo ID, validou as tags e a visibilidade privada, copiou pelo digest e comparou o conteúdo retornado pelo registro de destino. O job usou uma identidade de leitura para o registro anterior e `GITHUB_TOKEN` para publicar no pacote do próprio repositório. Nenhum checkout ou script de aplicação participou da cópia. Depois da execução, o conteúdo de cada branch temporária voltou a coincidir com a árvore de `main`.

A comparação dos manifests comprova a integridade das versões anteriores. Os testes de processo foram executados nas imagens atuais. Em caso de recuperação, seguir o [procedimento de rollback](rollback-plan.md) antes de reativar uma versão anterior.
