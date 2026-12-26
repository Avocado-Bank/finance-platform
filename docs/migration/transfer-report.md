# Transferências verificadas

Operação nativa sequencial, com uma confirmação de proprietário, refs, ID, visibilidade e redirecionamento antes da próxima transferência. A transferência ocorreu em 26/12/2026 UTC, noite de 25/12 em São Paulo. Os cinco endereços públicos seguem abaixo. O inventário integral foi reservado ao operador.

| Origem | Destino público | ID | main antes e imediatamente depois | Hora UTC | HTTP API |
| --- | --- | --- | --- | --- | --- |
| [Origem](https://github.com/Whoo-Internet-co/finance-platform-contracts) | [finance-platform-contracts](https://github.com/Avocado-Bank/finance-platform-contracts) | 1384479010 | [d404688b12ea10794418a8e3988f4875246b1a51](https://github.com/Avocado-Bank/finance-platform-contracts/commit/d404688b12ea10794418a8e3988f4875246b1a51) | 01:34:57 | 301 |
| [Origem](https://github.com/Whoo-Internet-co/authorization-service) | [authorization-service](https://github.com/Avocado-Bank/authorization-service) | 1385452782 | [11abcada95d749fcf1263a6b14acaccf27f01a38](https://github.com/Avocado-Bank/authorization-service/commit/11abcada95d749fcf1263a6b14acaccf27f01a38) | 01:35:09 | 301 |
| [Origem](https://github.com/Whoo-Internet-co/accounting-consumer) | [accounting-consumer](https://github.com/Avocado-Bank/accounting-consumer) | 1385452853 | [5f0edf21668b4649f2652200b0f0a65296c9f778](https://github.com/Avocado-Bank/accounting-consumer/commit/5f0edf21668b4649f2652200b0f0a65296c9f778) | 01:35:20 | 301 |
| [Origem](https://github.com/Whoo-Internet-co/notification-consumer) | [notification-consumer](https://github.com/Avocado-Bank/notification-consumer) | 1384392024 | [8f74d2d9ade1bbe72b8feeb11133ecbe947a080b](https://github.com/Avocado-Bank/notification-consumer/commit/8f74d2d9ade1bbe72b8feeb11133ecbe947a080b) | 01:35:47 | 301 |
| [Origem](https://github.com/Whoo-Internet-co/finance-platform) | [finance-platform](https://github.com/Avocado-Bank/finance-platform) | 1385452930 | [94ebe7c7de1932840a41152f528e21b4a7c33de3](https://github.com/Avocado-Bank/finance-platform/commit/94ebe7c7de1932840a41152f528e21b4a7c33de3) | 01:35:59 | 301 |

Não houve diferença nas refs, tags, releases, visibilidade, issues e PRs no instante da movimentação. A política padrão do token do Actions passou de escrita a leitura e a aprovação automática por workflows ficou desativada. Os jobs solicitam apenas os acessos de que precisam.

## Alterações posteriores

| Projeto | Pull request | Revisão integrada | Pipeline |
| --- | --- | --- | --- |
| finance-platform-contracts | [Revisão](https://github.com/Avocado-Bank/finance-platform-contracts/pull/2) | [8f0fc964e5712f810b1c40778eeee0fa78be1daf](https://github.com/Avocado-Bank/finance-platform-contracts/commit/8f0fc964e5712f810b1c40778eeee0fa78be1daf) | [CI](https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879153084) |
| authorization-service | [Revisão](https://github.com/Avocado-Bank/authorization-service/pull/5) | [3e387c0b69feb916b30d5da790ba7feba0d9d90e](https://github.com/Avocado-Bank/authorization-service/commit/3e387c0b69feb916b30d5da790ba7feba0d9d90e) | [CI](https://github.com/Avocado-Bank/authorization-service/actions/runs/51896370985) |
| accounting-consumer | [Revisão](https://github.com/Avocado-Bank/accounting-consumer/pull/1) | [c86f66a68b6a9bfbce8dba2a6750fe83c19469ec](https://github.com/Avocado-Bank/accounting-consumer/commit/c86f66a68b6a9bfbce8dba2a6750fe83c19469ec) | [CI](https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896300538) |
| notification-consumer | [Revisão](https://github.com/Avocado-Bank/notification-consumer/pull/1) | [c868946a22febc0a89c04f2794f92ae2bb64abc7](https://github.com/Avocado-Bank/notification-consumer/commit/c868946a22febc0a89c04f2794f92ae2bb64abc7) | [CI](https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896318366) |

O [histórico de integração da plataforma](https://github.com/Avocado-Bank/finance-platform/pulls?q=is%3Apr+is%3Amerged) e o [CI](https://github.com/Avocado-Bank/finance-platform/actions/workflows/ci.yml) registram a entrega desta documentação. O SHA de um documento não é gravado no próprio commit.

Para um clone da plataforma, confirme o remoto e ajuste somente o destino correto.

```sh
git remote get-url origin
git remote set-url origin https://github.com/Avocado-Bank/finance-platform.git
git fetch origin --tags
```

Mantenha os nomes históricos livres na origem para preservar os redirecionamentos.
