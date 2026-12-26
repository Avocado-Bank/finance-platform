# Relatório técnico público

**Seis transferências nativas verificadas.** O [relatório de transferência](transfer-report.md) registra os IDs e SHAs públicos. As integrações das aplicações adotam o escopo Avocado Bank. O [registro de pacotes](package-migration.md) documenta o pacote restrito 1.0.2, a instalação e os testes das imagens. Os artefatos de origem continuam preservados.

**Validação da entrega.** Consulte as [execuções de CI](https://github.com/Avocado-Bank/finance-platform/actions/workflows/ci.yml), o [histórico de publicação de Pages](https://github.com/Avocado-Bank/finance-platform/actions/workflows/pages.yml), a [matriz de testes](quality-gates.md) e o [catálogo de arquitetura](../portal/README.md). A evidência de fechamento com URLs efetivamente verificadas, SHAs finais e inventário completo fica reservada ao operador.

**Decisão de operação.** A migração não constitui aceite para produção. A [auditoria](architecture-audit.md) reproduziu divergência de saldo informado e bloqueio de idempotência. O mecanismo de entrega tem recuperação incompleta após esgotamento. [Riscos](risk-register.md) e [recuperação](rollback-plan.md) registram as ações por prioridade. Não foram alteradas as regras financeiras, não houve deploy AWS e não foi aferida capacidade ou SLA.
