# Pré-verificação e limites operacionais

A identidade autenticada possuía papel administrador ativo nas duas organizações. A API confirmou a identidade dos seis repositórios, a visibilidade, a permissão administrativa e a ausência de colisões no destino. A organização de destino permitia Pages públicos. Nenhuma chamada necessária à transferência foi bloqueada por SSO. Isso não estabelece a política de SSO para outras identidades.

A leitura de metadados de administração e o push de workflows foram verificados separadamente do acesso ao registro. A publicação usa credenciais efêmeras do GitHub Actions. Acesso às versões anteriores foi conferido na interface autenticada. Valores de secrets não foram consultados.

## Ambiente de verificação

Git 2.39.5, GitHub CLI 2.108.0, Node.js 22.24, npm 10.9.9, Docker 29.10.2, Compose 5.8.1 e Terraform 1.5.7. Os jobs usam as versões indicadas em cada workflow. As verificações do módulo usam inicialização sem backend.

## Segurança da operação

1. Comparar o ID canônico, acesso, refs e SHA antes de cada POST. Reutilizar a evidência do checkpoint para operações já validadas.
2. Preservar um mirror, um bundle de todas as refs acessíveis e o SHA-256 local. Conferir fsck, bundle verify e igualdade de refs.
3. Aguardar o novo proprietário, comparar o inventário e exigir que a URL antiga resolva para o mesmo ID.
4. Isolar mudanças em branches, testar antes do merge e conferir o SHA da base e da ponta. Não reescrever refs existentes.
5. Não ativar provisionamento AWS, não comprar licenças e não publicar material restrito. O projeto fora do escopo foi excluído da lista de trabalho.

Um bundle guarda objetos Git. Ele não restaura issues, PRs, configurações, artefatos, pacotes, segredos nem anexos de releases. A coleta administrativa é um inventário de metadados, sem exportação integral dos corpos de conversas.
