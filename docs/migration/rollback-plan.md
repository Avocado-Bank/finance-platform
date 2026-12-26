# Recuperação por etapa

Preservar as evidências, o SHA e os digests afetados antes de agir. Suspender novas publicações do componente em falha enquanto a causa é investigada. Não mover o repositório de volta automaticamente. Nenhuma recuperação de código autoriza repetir operações financeiras.

| Situação | Ação inicial | Critério para prosseguir |
|---|---|---|
| Transferência parcial | Consultar o ID canônico. Se estiver no destino, comparar refs e metadados. Se estiver pendente, aguardar sem novo POST. Não recriar o nome na origem. | Owner, visibilidade, histórico, proteções e redirect conferem com o checkpoint. |
| npm ou permissão entre projetos | Testar leitura do tarball em runner limpo, revisar escopo e acesso de Actions. Restaurar o par de manifest e lockfile conhecido por PR. | Integridade e contrato conferem. Publicar correção em versão nova. |
| GHCR | Preservar ambas as origens. Conferir acesso privado e plataforma, recuperar o último digest validado no consumidor. Não reutilizar tag histórica para outro conteúdo. | Pull por digest, saúde e encerramento aprovados antes de substituir a referência. |
| Dependência indisponível | Manter a publicação anterior, comparar integridade e revisar a cadeia de resolução no lockfile. | Instalação limpa reproduzida com o registry autorizado. |
| Workflow quebrado | Conferir trigger, SHA da Action, permissões e resultado do último job confiável. Corrigir ou reverter por PR. | Todos os checks voltam a passar sem desativar testes. |
| Pages indisponível | Conferir política, ambiente, caminho do artefato, execução e URL retornada. Republicar revisão sanitizada conhecida. | HTTPS, navegação, assets, simuladores e varredura de conteúdo aprovados. |
| Permissão alterada | Comparar inventário de nomes e papéis. Remover acesso indevido mediante controle de mudança e rotacionar credencial afetada pelo canal seguro. | Identidades autorizadas leem o necessário. Anônimo não acessa pacotes privados. |
| Conflito de branch | Parar merge se a base divergir. Incorporar mudanças revisadas sem force push e repetir os testes. | SHA aprovado coincide com a ponta atual. |
| Quebra de contrato | Manter produtor e consumidores compatíveis com v1. Reverter publicação de código afetada por PR. Avaliar v2 e janela de dupla leitura. | Exemplos, schemas, roteamento e replay sem duplicação passam juntos. |
| Suspeita de efeito financeiro incorreto | Conservar trilha do contrato, pedido e evento. Reconciliar com o responsável financeiro antes de qualquer correção. | Não debitar, creditar ou reprocessar sem evidência e aprovação específica. |

O mirror e o bundle servem para recuperação em diretório isolado. Verificar o SHA-256, executar `git bundle verify` e conferir refs e objetos antes de propor qualquer alteração remota. O inventário administrativo requer revisão separada.
