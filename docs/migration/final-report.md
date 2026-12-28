# Relatório técnico público

**Seis transferências nativas verificadas.** O [relatório de transferência](transfer-report.md) registra os IDs e SHAs públicos. As integrações das aplicações adotam o escopo Avocado Bank. O [registro de pacotes](package-migration.md) documenta o pacote restrito 1.0.2, a instalação e os testes das imagens. Os artefatos de origem continuam preservados.

**Validação da entrega.** Consulte as [execuções de CI](https://github.com/Avocado-Bank/finance-platform/actions/workflows/ci.yml), o [histórico de publicação de Pages](https://github.com/Avocado-Bank/finance-platform/actions/workflows/pages.yml), a [matriz de testes](quality-gates.md) e o [catálogo de arquitetura](../portal/README.md). A evidência de fechamento com URLs efetivamente verificadas, SHAs finais e inventário completo fica reservada ao operador.

**Decisão de operação.** A migração não constitui aceite para produção. A [auditoria](architecture-audit.md) reproduziu divergência de saldo informado e bloqueio de idempotência. O mecanismo de entrega tem recuperação incompleta após esgotamento. [Riscos](risk-register.md) e [recuperação](rollback-plan.md) registram as ações por prioridade. Não foram alteradas as regras financeiras, não houve deploy AWS e não foi aferida capacidade ou SLA.

## Evidências de publicação

[Portal publicado](https://avocado-bank.github.io/finance-platform/) · [Publicação no Pages](https://github.com/Avocado-Bank/finance-platform/actions/runs/52005096112) · [PR da plataforma](https://github.com/Avocado-Bank/finance-platform/pull/8) · [CI após o merge](https://github.com/Avocado-Bank/finance-platform/actions/runs/52005096076) · [Comunicado na origem](https://github.com/Whoo-Internet-co/finance-platform-migration-notice)

A comparação do conteúdo servido por HTTPS com os 16 arquivos locais não encontrou diferenças. O navegador percorreu as 30 seções nas duas larguras e abriu as 34 fichas de componentes no site publicado. As 62 avaliações automáticas de acessibilidade não sinalizaram violações. A inspeção do artefato não detectou credenciais ou links privados.

## Fechamento do registro

As imagens atuais continuam acessíveis por digest. A [matriz de versões históricas](package-migration.md#preservação-de-versões) identifica os digests preservados dos projetos públicos. A validação confirmou visibilidade privada e manteve as tags de implantação atuais. A [verificação de encerramento](quality-gates.md#encerramento-com-trabalho-em-andamento) descreve o comportamento dos consumidores durante o sinal de parada e os limites do teste local.
