# ADR-010 — Compatibilidade dos identificadores de integração

Status aceito para a migração de 26/12/2026 UTC.

## Contexto

URLs administrativas e escopos de pacotes mudaram de proprietário. O roteamento e a resolução de schemas também usam strings com o nome histórico.

## Decisão

Preservar `co.whoo-internet.finance.authorization` em source e `TransacaoAutorizada` em detail-type. Manter o [$id do schema v1](https://github.com/Avocado-Bank/finance-platform-contracts/blob/v1.0.2/events/transacao-autorizada/v1/schema.json), as URIs de Problem Details e o identificador de servidor documentado na especificação. A presença de uma URL no contrato não comprova controle DNS ou disponibilidade. O portal nunca invoca esse servidor.

O [filtro do barramento](../../terraform/eventbridge.tf) lê os mesmos parâmetros fornecidos à Lambda. A versão 1.0.2 registra o novo namespace de distribuição sem mudar os campos do evento. As fixtures históricas continuam com sua proveniência.

## Evolução

Se houver domínio controlado e motivo para mudança, criar v2, aceitar os dois identificadores no roteamento durante a transição e homologar o mesmo event_id nos dois caminhos. Migrar leitores antes dos produtores, medir entregas e deduplicação, retirar v1 apenas com aceite dos consumidores. Reverter roteamento e produtor juntos em caso de divergência.
