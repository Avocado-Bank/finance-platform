# Arquitetura financeira · Avocado Bank

Abra `index.html` com os diretórios `assets` e `data` ao lado. O portal usa HTML, CSS e JavaScript locais. A publicação envia apenas esta pasta para o GitHub Pages. O endereço confirmado é registrado no README da plataforma após a implantação.

- Use `/` para buscar componente, seção, risco ou ADR. Os links de seção preservam o fragmento, como `#concorrencia` e `#servicos/auth`.
- Clique em um componente ou use Tab e Enter. Escape fecha o painel. Nos diagramas, use os controles de zoom, arraste o fundo ou percorra com as setas.
- Compare os cinco modelos com dados sintéticos. O explorador de API lê somente o contrato embutido. A política de conteúdo bloqueia conexões do frontend. As simulações não são benchmarks.
- `data/catalog.js` reúne fontes públicas em uma declaração estática para uso offline, com OpenAPI e schema da tag 1.0.2. Revise os links por revisão ao atualizar o catálogo. Não incluir inventários restritos, segredos ou registros de clientes.
- Os [ícones oficiais de arquitetura AWS](https://aws.amazon.com/architecture/icons/) são usados nos diagramas de serviços AWS. As marcas pertencem aos respectivos titulares. Nenhum recurso foi provisionado para elaborar os mapas.

Na raiz do repositório execute `node --test scripts/portal.test.cjs` em Node 22. O workflow valida o catálogo antes de enviar o artefato e concede permissão de deploy só ao job de publicação em main.
