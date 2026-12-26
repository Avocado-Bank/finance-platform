# Registro de contratos e imagens

O pacote restrito `@avocado-bank/finance-platform-contracts@1.0.2` é servido em `https://npm.pkg.github.com`. A versão de distribuição avançou. O esquema do evento permanece v1. A [tag v1.0.2](https://github.com/Avocado-Bank/finance-platform-contracts/tree/v1.0.2), a [publicação](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879199862) e a [instalação isolada](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879719768) vinculam a entrega ao código.

O registro de origem mantém 1.0.0 e 1.0.1. Não sobrescrever uma versão publicada. Os lockfiles dos consumidores registram o tarball novo com a integridade verificada. A instalação local também foi exercitada com cache preenchido por pacote recomposto de integridade idêntica. A instalação remota limpa comprova acesso real ao registro.

## Autorização

O projeto seleciona `@avocado-bank:registry=https://npm.pkg.github.com`. A instalação requer uma identidade com leitura do pacote. Em Actions, a identidade de cada serviço recebeu acesso ao pacote e usa `GITHUB_TOKEN` no passo de instalação. O token de publicação só é necessário no workflow de entrega. O segredo do npm chega ao build por montagem BuildKit. Nunca gravar credenciais no repositório ou na imagem.

Um PR originado de fork pode não conseguir ler o pacote privado. Não ampliar permissões nem executar código de terceiros em um contexto privilegiado para contornar a restrição. A validação de código não confiável requer revisão prévia e isolamento.

## Imagens dos projetos públicos

As imagens continuam privadas. As novas versões usam `latest` e uma tag de revisão. O estágio de publicação comprova pull pelo digest, arquitetura `linux/amd64` e encerramento com SIGTERM em rede isolada. A API respondeu em `/health`. Para os consumidores foi verificada a sobrevivência do processo antes do sinal, sem transações SQS reais. A saída 143 é aceita no smoke test e não comprova drenagem completa de trabalho em andamento.

| Projeto | Tag da imagem | Digest publicado | Execução |
| --- | --- | --- | --- |
| authorization-service | latest, sha-3e387c0 | sha256:304840626e61fc4fc05b1a80dd21f867b3b668f228fe1e300cd0167d54332d2f | [Build e pull](https://github.com/Avocado-Bank/authorization-service/actions/runs/51896371001) |
| accounting-consumer | latest, sha-c86f66a | sha256:7bcf784c0fead5855fcb113df31bd1b291549f74191a06b25603804fb9e23d43 | [Build e pull](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896384706) |
| notification-consumer | latest, sha-c868946 | sha256:2507ff89855d9ba3e7a1ce9e7c816e4531f070b61a619a466451a7fa1a08fdff | [Build e pull](https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896402725) |

Os manifests históricos continuam na organização original. Não atribuir uma tag de uma revisão passada a uma imagem reconstruída com outras dependências. O registro não continha uma imagem separada de relay. O CI da autorização constrói os targets API e relay. A Lambda declarada é empacotada como arquivo pelo módulo.

O [ADR-010](../adr/ADR-010-integration-identifiers.md) registra os identificadores preservados. Uma fixture de contabilidade documenta a procedência do material v1.0.1. Manter essa referência histórica evita atribuir a origem a uma publicação posterior.
