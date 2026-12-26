const DATA = {
  "sha": {
    "finance-platform-contracts": "8f0fc964e5712f810b1c40778eeee0fa78be1daf",
    "authorization-service": "3e387c0b69feb916b30d5da790ba7feba0d9d90e",
    "accounting-consumer": "c86f66a68b6a9bfbce8dba2a6750fe83c19469ec",
    "notification-consumer": "c868946a22febc0a89c04f2794f92ae2bb64abc7",
    "finance-platform": "94ebe7c7de1932840a41152f528e21b4a7c33de3"
  },
  "api": {
    "openapi": "3.1.0",
    "info": {
      "title": "Authorization Service API",
      "version": "1.0.0",
      "description": "Contrato público do Authorization Service (contract-first).\n\nEste repositório contém **apenas o contrato** — a implementação vive no serviço.\nSource of truth: `finance-platform-contracts`.\n\n## Idempotência\n\nTodas as requisições de criação de autorização devem enviar o header\n`Idempotency-Key`. Requisições repetidas com a mesma chave retornam\no resultado original (`200`) sem reprocessar a operação.\n\n## Erros\n\nErros seguem **RFC 7807 (Problem Details)**, com media type\n`application/problem+json`.\n",
      "contact": {
        "name": "Plataforma Financeira — Governança de Contratos",
        "url": "https://github.com/Avocado-Bank/finance-platform-contracts"
      },
      "license": {
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT"
      }
    },
    "servers": [
      {
        "url": "https://api.whoo-internet.co/authorization",
        "description": "Produção"
      }
    ],
    "tags": [
      {
        "name": "autorizacoes",
        "description": "Autorização de transações em contratos"
      }
    ],
    "paths": {
      "/v1/contratos/{id_contrato}/autorizacoes": {
        "post": {
          "operationId": "criarAutorizacao",
          "summary": "Autoriza uma transação em um contrato",
          "description": "Cria uma autorização de transação para o contrato informado.\nOperação idempotente via header `Idempotency-Key`:\n\n- `201`: autorização aprovada (primeira execução da chave);\n- `200`: a mesma `Idempotency-Key` já foi processada — retorna o\n  resultado original, sem efeitos adicionais.\n\nEm caso de aprovação, o serviço publica o evento\n`TransacaoAutorizada` (ver `events/transacao-autorizada/v1`).\n",
          "tags": [
            "autorizacoes"
          ],
          "parameters": [
            {
              "name": "id_contrato",
              "in": "path",
              "required": true,
              "description": "Identificador do contrato",
              "schema": {
                "type": "string",
                "minLength": 1
              },
              "example": "CTR-001"
            },
            {
              "name": "Idempotency-Key",
              "in": "header",
              "required": true,
              "description": "Chave de idempotência da requisição. Recomenda-se UUID.\nRequisições com a mesma chave retornam o resultado original.\n",
              "schema": {
                "type": "string",
                "minLength": 1,
                "maxLength": 255
              },
              "example": "550e8400-e29b-41d4-a716-446655440000"
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CriarAutorizacaoRequest"
                },
                "examples": {
                  "debito": {
                    "summary": "Débito simples",
                    "value": {
                      "id_conta": "ACC-001",
                      "valor": 100,
                      "moeda": "BRL",
                      "tipo_operacao": "DEBITO",
                      "id_estabelecimento": "EST-123",
                      "metadata": {
                        "canal": "app"
                      }
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Requisição idempotente — o resultado original já havia sido\nprocessado para esta `Idempotency-Key` e é retornado sem efeitos\nadicionais. O header `Idempotency-Key` é ecoado na resposta para\ncorrelação.\n",
              "headers": {
                "Idempotency-Key": {
                  "description": "Chave de idempotência da requisição original, ecoada na\nresposta para que o cliente confirme que o resultado em cache\ncorresponde à sua chave. Comparável com a chave enviada na\nrequisição.\n",
                  "schema": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "example": "550e8400-e29b-41d4-a716-446655440000"
                }
              },
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/AutorizacaoResponse"
                  },
                  "example": {
                    "id_autorizacao": "AUT-001",
                    "id_contrato": "CTR-001",
                    "status": "APROVADA",
                    "valor": 100,
                    "saldo_reservado": 900,
                    "occurred_at": "2026-09-23T20:00:00Z"
                  }
                }
              }
            },
            "201": {
              "description": "Autorização aprovada",
              "headers": {
                "Location": {
                  "description": "URI da autorização criada",
                  "schema": {
                    "type": "string"
                  }
                }
              },
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/AutorizacaoResponse"
                  },
                  "example": {
                    "id_autorizacao": "AUT-001",
                    "id_contrato": "CTR-001",
                    "status": "APROVADA",
                    "valor": 100,
                    "saldo_reservado": 900,
                    "occurred_at": "2026-09-23T20:00:00Z"
                  }
                }
              }
            },
            "402": {
              "description": "Limite insuficiente — falha de regra de domínio. Corpo em\n`application/problem+json` (RFC 7807).\n",
              "content": {
                "application/problem+json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProblemDetails"
                  },
                  "examples": {
                    "limite_insuficiente": {
                      "summary": "Contrato sem limite disponível para o valor solicitado",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/limite-insuficiente",
                        "title": "Limite insuficiente",
                        "status": 402,
                        "detail": "O contrato não possui limite disponível para o valor solicitado.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes"
                      }
                    },
                    "reserva_excede_saldo": {
                      "summary": "Reserva ultrapassaria o saldo disponível",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/limite-insuficiente",
                        "title": "Limite insuficiente",
                        "status": 402,
                        "detail": "A reserva ultrapassaria o saldo disponível do contrato.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de estado ou concorrência. Corpo em\n`application/problem+json` (RFC 7807).\n",
              "content": {
                "application/problem+json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProblemDetails"
                  },
                  "examples": {
                    "estado_incompativel": {
                      "summary": "Contrato em estado que não permite autorização",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/conflito-estado",
                        "title": "Conflito de estado",
                        "status": 409,
                        "detail": "O contrato está em um estado que não permite autorização, ou houve conflito de concorrência.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes"
                      }
                    },
                    "concorrencia": {
                      "summary": "Conflito de concorrência na mesma chave de idempotência",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/conflito-estado",
                        "title": "Conflito de concorrência",
                        "status": 409,
                        "detail": "A operação conflitou com outra requisição em andamento para o mesmo contrato. Reenvie a requisição.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes"
                      }
                    }
                  }
                }
              }
            },
            "422": {
              "description": "Erro de validação ou regra de domínio. Corpo em\n`application/problem+json` (RFC 7807); o campo `errors`\n(extensão) detalha violações por campo.\n",
              "content": {
                "application/problem+json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProblemDetails"
                  },
                  "examples": {
                    "validacao_campo": {
                      "summary": "Requisição com campo inválido",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/validacao",
                        "title": "Requisição inválida",
                        "status": 422,
                        "detail": "O campo 'valor' deve ser estritamente positivo.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes",
                        "errors": [
                          {
                            "campo": "valor",
                            "motivo": "deve ser estritamente positivo"
                          }
                        ]
                      }
                    },
                    "regra_dominio": {
                      "summary": "Violação de regra de negócio",
                      "value": {
                        "type": "https://api.whoo-internet.co/problems/regra-dominio",
                        "title": "Regra de domínio violada",
                        "status": 422,
                        "detail": "A operação DEBITO não é permitida para contratos no modo somente-leitura.",
                        "instance": "/v1/contratos/CTR-001/autorizacoes"
                      }
                    }
                  }
                }
              }
            },
            "429": {
              "description": "Throttling — limite de requisições excedido. Corpo em\n`application/problem+json` (RFC 7807); header `Retry-After`\nindica quando tentar novamente.\n",
              "headers": {
                "Retry-After": {
                  "description": "Segundos até nova tentativa ser aceita",
                  "schema": {
                    "type": "integer"
                  },
                  "example": 30
                }
              },
              "content": {
                "application/problem+json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProblemDetails"
                  },
                  "example": {
                    "type": "https://api.whoo-internet.co/problems/throttling",
                    "title": "Limite de requisições excedido",
                    "status": 429,
                    "detail": "Reduza a taxa de requisições e tente novamente.",
                    "instance": "/v1/contratos/CTR-001/autorizacoes"
                  }
                }
              }
            },
            "503": {
              "description": "Indisponibilidade ou degradação do serviço. Corpo em\n`application/problem+json` (RFC 7807); header `Retry-After`\nindica quando tentar novamente.\n",
              "headers": {
                "Retry-After": {
                  "description": "Segundos até nova tentativa ser aceita",
                  "schema": {
                    "type": "integer"
                  },
                  "example": 60
                }
              },
              "content": {
                "application/problem+json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProblemDetails"
                  },
                  "example": {
                    "type": "https://api.whoo-internet.co/problems/indisponivel",
                    "title": "Serviço indisponível",
                    "status": 503,
                    "detail": "O serviço está temporariamente indisponível ou degradado. Tente novamente.",
                    "instance": "/v1/contratos/CTR-001/autorizacoes"
                  }
                }
              }
            }
          }
        }
      }
    },
    "components": {
      "schemas": {
        "CriarAutorizacaoRequest": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "id_conta",
            "valor",
            "moeda",
            "tipo_operacao"
          ],
          "properties": {
            "id_conta": {
              "type": "string",
              "minLength": 1,
              "description": "Identificador da conta de origem/destino da operação"
            },
            "valor": {
              "type": "number",
              "exclusiveMinimum": 0,
              "description": "Valor da operação (decimal positivo)",
              "example": 100
            },
            "moeda": {
              "type": "string",
              "minLength": 3,
              "maxLength": 3,
              "description": "Código da moeda (ISO 4217)",
              "example": "BRL"
            },
            "tipo_operacao": {
              "type": "string",
              "enum": [
                "DEBITO",
                "CREDITO",
                "RESERVA",
                "ESTORNO"
              ],
              "description": "Tipo da operação a autorizar"
            },
            "id_estabelecimento": {
              "type": "string",
              "description": "Identificador do estabelecimento (opcional)"
            },
            "metadata": {
              "type": "object",
              "description": "Metadados livres da requisição (opcional)",
              "additionalProperties": true
            }
          }
        },
        "AutorizacaoResponse": {
          "type": "object",
          "additionalProperties": true,
          "required": [
            "id_autorizacao",
            "id_contrato",
            "status",
            "valor",
            "saldo_reservado",
            "occurred_at"
          ],
          "properties": {
            "id_autorizacao": {
              "type": "string",
              "description": "Identificador da autorização"
            },
            "id_contrato": {
              "type": "string",
              "description": "Identificador do contrato"
            },
            "status": {
              "type": "string",
              "enum": [
                "APROVADA",
                "RECUSADA"
              ],
              "description": "Resultado da autorização"
            },
            "valor": {
              "type": "number",
              "description": "Valor autorizado"
            },
            "saldo_reservado": {
              "type": "number",
              "description": "Saldo reservado após a autorização"
            },
            "occurred_at": {
              "type": "string",
              "format": "date-time",
              "description": "Instante da autorização (UTC)"
            }
          }
        },
        "ProblemDetails": {
          "type": "object",
          "additionalProperties": true,
          "required": [
            "type",
            "title",
            "status"
          ],
          "description": "RFC 7807 — Problem Details for HTTP APIs",
          "properties": {
            "type": {
              "type": "string",
              "format": "uri",
              "description": "URI que identifica o tipo do problema"
            },
            "title": {
              "type": "string",
              "description": "Resumo curto e legível do tipo de problema"
            },
            "status": {
              "type": "integer",
              "description": "Código de status HTTP"
            },
            "detail": {
              "type": "string",
              "description": "Explicação específica desta ocorrência"
            },
            "instance": {
              "type": "string",
              "description": "URI que identifica esta ocorrência específica"
            }
          }
        }
      }
    }
  },
  "schema": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://contracts.whoo-internet.co/events/transacao-autorizada/v1/schema.json",
    "title": "TransacaoAutorizada",
    "description": "Evento publicado pelo Authorization Service quando uma transação é autorizada. Contrato público da plataforma — source of truth: finance-platform-contracts.",
    "type": "object",
    "additionalProperties": true,
    "required": [
      "event_id",
      "event_type",
      "event_version",
      "occurred_at",
      "id_autorizacao",
      "id_contrato",
      "valor",
      "saldo_reservado",
      "correlation_id"
    ],
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "description": "Identificador único do evento. Base para idempotência nos consumidores (entrega at-least-once)."
      },
      "event_type": {
        "type": "string",
        "const": "TransacaoAutorizada",
        "description": "Tipo do evento. Valor constante."
      },
      "event_version": {
        "type": "string",
        "pattern": "^1\\.\\d+$",
        "description": "Versão do contrato (MAJOR.MINOR). Alterações MINOR são retrocompatíveis; mudança de MAJOR exige nova pasta de versão (v2)."
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time",
        "pattern": "Z$",
        "description": "Instante em que a autorização ocorreu, ISO-8601 / RFC 3339 em UTC (sufixo Z obrigatório)."
      },
      "id_autorizacao": {
        "type": "string",
        "minLength": 1,
        "description": "Identificador da autorização gerado pelo Authorization Service."
      },
      "id_contrato": {
        "type": "string",
        "minLength": 1,
        "description": "Identificador do contrato ao qual a transação pertence."
      },
      "valor": {
        "type": "number",
        "exclusiveMinimum": 0,
        "description": "Valor da transação autorizada. Deve ser estritamente positivo."
      },
      "saldo_reservado": {
        "type": "number",
        "description": "Saldo reservado no contrato após a autorização."
      },
      "correlation_id": {
        "type": "string",
        "minLength": 1,
        "description": "Identificador de correlação para rastreamento ponta a ponta."
      },
      "trace_id": {
        "type": [
          "string",
          "null"
        ],
        "description": "Identificador de trace distribuído (opcional). Pode ser null quando tracing não estiver ativo."
      }
    }
  },
  "example": {
    "event_id": "550e8400-e29b-41d4-a716-446655440000",
    "event_type": "TransacaoAutorizada",
    "event_version": "1.0",
    "occurred_at": "2026-09-23T20:00:00Z",
    "id_autorizacao": "AUT-001",
    "id_contrato": "CTR-001",
    "valor": 100.0,
    "saldo_reservado": 900.0,
    "correlation_id": "CORR-001",
    "trace_id": null
  },
  "adr": [
    {
      "file": "ADR-001-clean-hexagonal-architecture.md",
      "title": "ADR-001 — Clean Architecture e Arquitetura Hexagonal",
      "status": "Aceito"
    },
    {
      "file": "ADR-002-ecs-fargate-runtime.md",
      "title": "ADR-002 — ECS/Fargate como runtime dos serviços",
      "status": "Aceito"
    },
    {
      "file": "ADR-003-dynamodb-authorization-limit.md",
      "title": "ADR-003 — DynamoDB para Authorization, Limit e Idempotency",
      "status": "Aceito"
    },
    {
      "file": "ADR-004-idempotency-strategy.md",
      "title": "ADR-004 — Estratégia de idempotência das operações mutantes",
      "status": "Aceito"
    },
    {
      "file": "ADR-005-eventbridge-sqs.md",
      "title": "ADR-005 — EventBridge + SQS para comunicação assíncrona",
      "status": "Aceito"
    },
    {
      "file": "ADR-006-transactional-outbox.md",
      "title": "ADR-006 — Transactional Outbox para consistência entre estado e eventos",
      "status": "Aceito"
    },
    {
      "file": "ADR-007-at-least-once-idempotent-consumers.md",
      "title": "ADR-007 — At-least-once delivery e consumidores idempotentes",
      "status": "Aceito"
    },
    {
      "file": "ADR-008-centralized-contract-registry.md",
      "title": "ADR-008 — Repositório central e package para contratos de integração",
      "status": "Aceito"
    },
    {
      "file": "ADR-009-local-development-strategy.md",
      "title": "ADR-009 — Desenvolvimento local da Finance Platform",
      "status": "Proposto"
    },
    {
      "file": "ADR-010-integration-identifiers.md",
      "title": "ADR-010 — Compatibilidade dos identificadores de integração",
      "status": "Aceito"
    }
  ],
  "qa": [
    {
      "name": "finance-platform-contracts",
      "gates": "20 testes, build, validação e pacote",
      "lines": "Sem coleta",
      "url": "https://github.com/Avocado-Bank/finance-platform-contracts/actions/runs/51879153084"
    },
    {
      "name": "authorization-service",
      "gates": "68 testes, contratos e Docker",
      "lines": "98,12%",
      "url": "https://github.com/Avocado-Bank/authorization-service/actions/runs/51896370985"
    },
    {
      "name": "accounting-consumer",
      "gates": "89 testes e Docker",
      "lines": "99,38%",
      "url": "https://github.com/Avocado-Bank/accounting-consumer/actions/runs/51896300538"
    },
    {
      "name": "notification-consumer",
      "gates": "43 testes e Docker",
      "lines": "97,75%",
      "url": "https://github.com/Avocado-Bank/notification-consumer/actions/runs/51896318366"
    }
  ],
  "risks": [
    {
      "id": 1,
      "repo": "authorization-service",
      "severity": "P0",
      "prob": "Alta",
      "title": "Saldo informado diverge do saldo após commits concorrentes",
      "evidence": "https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78",
      "proof": "DynamoDB Local, duas leituras de 1000. Commit 400 depois 300 produz respostas e eventos 600 e 700, persistido 300. Ordem inversa produz 700 e 600. No controle 800 e 700 só o primeiro foi aprovado.",
      "impact": "Clientes e reconciliação podem observar saldo obsoleto.",
      "recommendation": "Condicionar à versão lida, reler e recalcular com retry limitado.",
      "effort": "5–8 dias",
      "accept": "Saldo após cada commit igual ao da autorização e evento nas duas ordens, sem débito duplicado.",
      "issue": "https://github.com/Avocado-Bank/authorization-service/issues/1"
    },
    {
      "id": 2,
      "repo": "authorization-service",
      "severity": "P0",
      "prob": "Média",
      "title": "Recuperar aquisição de idempotência interrompida",
      "evidence": "https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbIdempotencyRepository.ts#L49-L77",
      "proof": "DynamoDB Local com timeout sintético após acquire. Retry gerou IdempotencyConflictError. Avançar o relógio além do TTL mantendo o item também retornou conflito. Payload divergente foi rejeitado.",
      "impact": "Retry legítimo fica bloqueado até remoção do item.",
      "recommendation": "Lease com proprietário, fencing e verificação durável do resultado. Reavaliar estados terminais de recusa.",
      "effort": "5–8 dias",
      "accept": "Crash antes e depois do commit sempre converge para um efeito e replay estável.",
      "issue": "https://github.com/Avocado-Bank/authorization-service/issues/2"
    },
    {
      "id": 3,
      "repo": "authorization-service",
      "severity": "P1",
      "prob": "Alta",
      "title": "Validar expressão DynamoDB em operações de devolução",
      "evidence": "https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L70-L78",
      "proof": "CREDITO em contrato sintético ativo falhou com ValidationException por :valor sem referência. ESTORNO usa o mesmo ramo, sem reprodução independente.",
      "impact": "Uma devolução pode falhar antes do commit.",
      "recommendation": "Construir valores da expressão por tipo de operação e especificar regras de devolução com o domínio.",
      "effort": "1–2 dias",
      "accept": "Crédito e estorno válidos passam em integração, replay único e limites documentados.",
      "issue": "https://github.com/Avocado-Bank/authorization-service/issues/3"
    },
    {
      "id": 4,
      "repo": "authorization-service",
      "severity": "P1",
      "prob": "Média",
      "title": "Alinhar precisão de valores e representação de idempotência",
      "evidence": "https://github.com/Avocado-Bank/authorization-service/blob/11abcada95d749fcf1263a6b14acaccf27f01a38/src/domain/value-objects/ValorMonetario.ts#L13-L35",
      "proof": "Comparar computeRequestHash para 1.0000001 e 1.0000002 com demais campos iguais. A representação canônica é igual. O DTO aceita number positivo.",
      "impact": "Valores distintos podem ser interpretados como um único pedido.",
      "recommendation": "Acordar escala por moeda, rejeitar excesso e versionar normalização antes de alterar armazenamento.",
      "effort": "5–10 dias",
      "accept": "Propriedades de arredondamento e limites por moeda cobertos, replay legado preservado.",
      "issue": "https://github.com/Avocado-Bank/authorization-service/issues/4"
    },
    {
      "id": 5,
      "repo": "finance-platform",
      "severity": "P0",
      "prob": "Média",
      "title": "Definir recuperação durável de eventos após falha do relay",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L35-L44",
      "proof": "Mapping limita a dez retries e 300 s sem destination ou resposta parcial. Com PutEvents simulado, falha parcial em lote A/B lançou erro e o retry reenviou A e B. Descarte AWS não foi reproduzido.",
      "impact": "Possível lacuna de entrega após esgotamento e duplicação no retry.",
      "recommendation": "Destino de falha, controle por sequência, alarme de idade e reconciliador por event_id.",
      "effort": "5–10 dias",
      "accept": "Indisponibilidade maior que a janela seguida de replay preserva todos os IDs e efeitos únicos.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/2"
    },
    {
      "id": 6,
      "repo": "finance-platform",
      "severity": "P1",
      "prob": "Alta",
      "title": "Separar campos de persistência do evento de integração",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda/outbox-relay/index.js#L70-L110",
      "proof": "Handler real com SDK simulado incluiu PK, SK e entity no Detail. O schema v1 aceita propriedades adicionais.",
      "impact": "Acoplamento ao formato de armazenamento.",
      "recommendation": "Serializar uma projeção explícita e validar o envelope com fixtures v1.",
      "effort": "1–2 dias",
      "accept": "Somente campos do evento chegam ao barramento e consumidores aceitam o envelope.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/3"
    },
    {
      "id": 7,
      "repo": "finance-platform",
      "severity": "P1",
      "prob": "Alta",
      "title": "Remover variável reservada da configuração da Lambda",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/lambda.tf#L23-L30",
      "proof": "Inspeção da função mostra AWS_REGION no mapa de ambiente. A documentação do runtime reserva a chave. Terraform validate não faz essa checagem remota.",
      "impact": "Risco de rejeição ao criar a função.",
      "recommendation": "Usar a região fornecida pelo runtime. Ver https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html",
      "effort": "0,5 dia",
      "accept": "Teste estático garante ausência de chaves reservadas definidas pelo módulo.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/4"
    },
    {
      "id": 8,
      "repo": "finance-platform",
      "severity": "P1",
      "prob": "Alta",
      "title": "Definir controles de entrada e transporte para uso externo",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/alb.tf#L46-L55",
      "proof": "Listener HTTP na porta 80 e regra de entrada ampla em terraform/network.tf. Não há evidência de endpoint implantado.",
      "impact": "Transporte desprotegido se aplicado sem controles externos.",
      "recommendation": "Exigir HTTPS e autenticação na borda, limitar ingresso e revisar egress. ALB é uma decisão arquitetural válida.",
      "effort": "3–5 dias",
      "accept": "Teste de infraestrutura bloqueia exposição HTTP de dados e chamadas sem identidade.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/5"
    },
    {
      "id": 9,
      "repo": "finance-platform",
      "severity": "P1",
      "prob": "Média",
      "title": "Documentar e testar recuperação de dados e redundância",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/dynamodb.tf#L65-L68",
      "proof": "PITR desligado nas quatro tabelas e contagem inicial de uma task por serviço em variables.tf.",
      "impact": "Recuperação limitada e pausa potencial ao perder uma task.",
      "recommendation": "Definir RPO e RTO, estimar custos de PITR e redundância antes de ativar.",
      "effort": "3–5 dias",
      "accept": "Restauração isolada e perda de uma zona passam dentro dos objetivos aprovados.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/6"
    },
    {
      "id": 10,
      "repo": "finance-platform",
      "severity": "P2",
      "prob": "Média",
      "title": "Restringir logs da função e ampliar sinais de entrega",
      "evidence": "https://github.com/Avocado-Bank/finance-platform/blob/94ebe7c7de1932840a41152f528e21b4a7c33de3/terraform/iam.tf#L180-L185",
      "proof": "Permissões de logs com recurso universal. CloudWatch cobre DLQ e 5xx do ALB, sem alarme específico de idade do stream no módulo.",
      "impact": "Permissões excedentes e detecção tardia.",
      "recommendation": "Escopo por log group e stream, medir falha parcial, atraso e rastreio de ponta a ponta.",
      "effort": "2–4 dias",
      "accept": "Política validada e ensaio de alarme para atraso do relay.",
      "issue": "https://github.com/Avocado-Bank/finance-platform/issues/7"
    },
    {
      "id": 11,
      "repo": "accounting-consumer",
      "severity": "P1",
      "prob": "Média",
      "title": "Alinhar chave, retenção e reprocessamento do ledger",
      "evidence": "https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/adapters/outbound/ledger/DynamoDbLedger.ts#L18-L34",
      "proof": "PutCommand sem condição grava entry_id e event_id. Terraform usa event_id como PK. O marcador em DynamoDbIdempotencyRepository não grava expires_at.",
      "impact": "Redelivery pode reescrever lançamento e a retenção declarada não se aplica ao marcador.",
      "recommendation": "Formalizar chave por contexto e semântica de lançamento imutável, testar falha entre append e marcação.",
      "effort": "3–5 dias",
      "accept": "Reentrega concorrente preserva lançamento original e política de retenção aprovada.",
      "issue": "https://github.com/Avocado-Bank/accounting-consumer/issues/2"
    },
    {
      "id": 12,
      "repo": "notification-consumer",
      "severity": "P1",
      "prob": "Alta",
      "title": "Persistir deduplicação antes de habilitar envios reais",
      "evidence": "https://github.com/Avocado-Bank/notification-consumer/blob/8f74d2d9ade1bbe72b8feeb11133ecbe947a080b/src/main.ts#L11-L20",
      "proof": "Composition root injeta repositório em memória e gateway mock. Comparar instâncias novas para o mesmo evento.",
      "impact": "Reinício perde deduplicação. Não há evidência de envio real duplicado.",
      "recommendation": "Persistir marcador por contexto e usar identificação do provedor.",
      "effort": "2–4 dias",
      "accept": "Sem efeito duplicado após reinício ou entrega paralela.",
      "issue": "https://github.com/Avocado-Bank/notification-consumer/issues/2"
    },
    {
      "id": 14,
      "repo": "accounting-consumer",
      "severity": "P1",
      "prob": "Média",
      "title": "Especificar a direção contábil de devoluções no evento v1",
      "evidence": "https://github.com/Avocado-Bank/accounting-consumer/blob/5f0edf21668b4649f2652200b0f0a65296c9f778/src/domain/value-objects/EntryDirection.ts",
      "proof": "O schema exige valor positivo. TransacaoAutorizada.toJson e buildOutboxItem não incluem tipo_operacao. O teste entry-direction.test.ts cobre o fallback por sinal.",
      "impact": "Se uma devolução positiva chegar sem tipo, a classificação será DEBIT. Não foi observado lançamento financeiro real.",
      "recommendation": "Acordar com o domínio como transmitir a direção de forma retrocompatível antes de habilitar devoluções.",
      "effort": "3–5 dias",
      "accept": "Testes de contrato integrados cobrem débito, reserva, estorno e crédito até a direção do ledger.",
      "issue": "https://github.com/Avocado-Bank/accounting-consumer/issues/3"
    }
  ]
}
