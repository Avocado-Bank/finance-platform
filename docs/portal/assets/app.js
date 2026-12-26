'use strict'
const sections=[
['Panorama','inicio','Visão executiva','Acompanhe uma autorização desde a requisição HTTP até a entrega do evento. Consulte o código que sustenta cada etapa e experimente falhas com dados sintéticos.'],
['Panorama','arquitetura','Arquitetura','O serviço de autorização responde após gravar o limite, a autorização, o resultado idempotente e o evento na mesma transação. O processamento posterior é assíncrono.'],
['Panorama','servicos','Catálogo de serviços','Selecione um componente para examinar responsabilidades, contratos, dependências, persistência e evidências no GitHub.'],
['Panorama','contextos','Contextos de domínio','O contrato compartilhado distribui formatos de integração. Cada contexto mantém seu próprio modelo de negócio e suas portas.'],
['Mapas','contexto','C4 · Contexto','Um cliente envia uma operação financeira. A plataforma decide se há limite disponível e gera efeitos após o commit.'],
['Mapas','containers','C4 · Contêineres','O tráfego HTTP termina na API NestJS. Entre o débito e os consumidores há uma tabela, um stream, um relay e filas independentes.'],
['Mapas','componentes','C4 · Componentes','Os adapters traduzem HTTP, SQS e DynamoDB. Os casos de uso dependem de portas e o domínio mantém as regras.'],
['Mapas','aws','Infraestrutura AWS','Topologia declarada em Terraform. Nenhum recurso AWS foi provisionado ou inspecionado em execução.'],
['Mapas','deploy','Implantação','GitHub Actions testa o código e publica imagens Linux amd64 no GHCR. A definição de task Fargate usa X86_64. O deployment em AWS depende de configuração e autorização separadas.'],
['Mapas','rede','Rede','A VPC prevê subnets públicas em duas zonas, gateway de internet e tasks com IP público. Os grupos de segurança separam a entrada HTTP dos consumidores sem ingresso.'],
['Mapas','sequencia','Sequência de autorização','Siga a ordem das chamadas. O sucesso HTTP confirma a transação local ao banco, sem esperar a conclusão do fan-out.'],
['Contratos e dados','api','Explorador de API','Leitura estática do OpenAPI 3.1 publicado nos contratos. Os exemplos são sintéticos e o explorador não emite requisições.'],
['Contratos e dados','eventos','Catálogo de eventos','A versão do pacote npm é independente da versão do evento. O consumidor deve aceitar evoluções aditivas compatíveis em v1.'],
['Contratos e dados','dados','Arquitetura de dados','A tabela de autorização separa perfil, operações, idempotência e eventos com prefixos de chave. O módulo também declara tabelas para checkpoint, lançamentos e deduplicação.'],
['Contratos e dados','acessos','Acessos DynamoDB','Os padrões abaixo vêm dos builders de itens e da definição da tabela. Um contrato muito ativo concentra atualizações na mesma partição.'],
['Laboratório','outbox','Transactional Outbox','O commit persiste o evento. O relay precisa entregá-lo e os consumidores precisam tolerar repetições.'],
['Laboratório','idempotencia','Idempotência','A chave identifica uma tentativa lógica. O hash diferencia conteúdos e a resposta armazenada habilita replay. O TTL controla expiração eventual.'],
['Laboratório','concorrencia','Concorrência','Compare o saldo observado na leitura com o saldo no commit. No caso real, o delta é aplicado atomicamente e a resposta é calculada antes da escrita.'],
['Laboratório','duplo','Gasto duplo','Duas leituras podem observar o mesmo limite. Compare quatro estratégias para identificar débitos perdidos ou respostas divergentes.'],
['Laboratório','fila','Retry e DLQ','Uma falha sem ACK pode trazer a mensagem de volta. O redrive configurado pelo módulo usa cinco recebimentos e visibilidade de 30 segundos por padrão.'],
['Operação','seguranca','Segurança','O módulo separa a role de execução da role de aplicação. O banco de dados e o barramento usam permissões por recurso em vários statements. A revisão ainda aponta lacunas.'],
['Operação','observabilidade','Observabilidade','A API registra JSON e correlação. O módulo define logs do ECS, alarmes de tamanho das DLQs e 5xx do balanceador e um tópico SNS.'],
['Operação','ci','CI/CD','Instalação reproduzível, testes e build precedem a integração. O acesso de leitura ao pacote foi concedido aos workflows dos serviços.'],
['Operação','iac','Infraestrutura como código','Terraform descreve rede, compute, eventos, tabelas e telemetria. fmt, init sem backend e validate verificam a configuração local.'],
['Operação','local','Desenvolvimento local','O Compose existente prevê LocalStack 3 e um relay de fan-out direto. O plano incremental mantém o domínio e separa as diferenças de infraestrutura.'],
['Evidências','adrs','Decisões arquiteturais','As decisões registram intenções. Confira o código e as ressalvas da auditoria antes de assumir que uma decisão está em produção.'],
['Evidências','qualidade','Qualidade','Resultados da execução de migração. A cobertura refere-se ao escopo de cada suíte. Não há benchmark de capacidade nem medição de SLA.'],
['Evidências','riscos','Registro de riscos','Evidências públicas, impacto, hipótese de ocorrência e critérios de aceite. As estimativas de esforço são preliminares.'],
['Evidências','migracao','Relatório de migração','Transferência nativa validada em 26 de dezembro de 2026 UTC. IDs e visibilidades foram preservados. O diretório público omite repositórios restritos.'],
['Evidências','repos','Repositórios','O diretório aponta para a organização Avocado Bank. Cada revisão de referência pode ser consultada de forma imutável.']
]
const names={IMPLEMENTED:'Implementado',PARTIALLY_IMPLEMENTED:'Parcial',MOCK:'Simulado',PLANNED:'Planejado',NOT_IMPLEMENTED:'Ausente',NOT_VERIFIED:'Não verificado'}
const nodes={}
const auth='authorization-service',account='accounting-consumer',notify='notification-consumer',platform='finance-platform',contracts='finance-platform-contracts'
function node(id,name,context,tech,role,repo,path,dependencies,iface,storage,resilience,status='IMPLEMENTED',icon='',produces='—',consumes='—'){
 nodes[id]={name,context,tech,role,repo,path,dependencies,iface,storage,resilience,status,icon,produces,consumes}
}
const eventName='TransacaoAutorizada v1',post='POST /v1/contratos/{id_contrato}/autorizacoes',tf='Terraform · execução AWS não verificada',none='Sem armazenamento próprio'
node('client','Cliente','Integração','HTTP','Envia a solicitação com Idempotency-Key.',contracts,'openapi/authorization/v1/openapi.yaml','API',post,none,'Reutilizar a chave em timeout.','NOT_VERIFIED')
node('platform','Finance Platform','Plataforma','Node.js + AWS','Autoriza operações e propaga efeitos.',platform,'docs/architecture.md','Autorização e consumidores',post,'DynamoDB','Commit transacional e filas.','PARTIALLY_IMPLEMENTED','',eventName)
node('auth','Autorização','Limite','NestJS','Valida a operação e registra o resultado financeiro.',auth,'src/application/use-cases/AutorizarTransacaoUseCase.ts#L74-L187','Contrato, relógio, repositórios e schema',post+' · GET /health','DynamoDB single-table','Chave idempotente, condição de saldo e circuit breaker local.','IMPLEMENTED','',eventName)
node('account','Contabilidade','Contabilidade','TypeScript','Valida o evento, calcula o lançamento, grava e marca o processamento.',account,'src/application/use-cases/ProcessTransacaoAutorizadaUseCase.ts#L54-L90','Validador, ledger e deduplicação','SQS · detail','DynamoDB ou log conforme configuração','Verifica event_id antes do efeito. Append e marcador são operações separadas.','PARTIALLY_IMPLEMENTED','','—',eventName)
node('notify','Notificação','Comunicação','TypeScript','Transforma o evento em uma notificação simulada.',notify,'src/main.ts#L11-L32','SqsConsumer, validator, gateway','SQS · detail','Memória do processo','Reiniciar perde marcadores.','MOCK','','—',eventName)
node('risk','Análise de risco','Risco','Destino lógico','Terceiro destino descrito pela regra pública. A implementação interna não faz parte deste catálogo.',platform,'terraform/eventbridge.tf','Fila dedicada','SQS', 'Não divulgado','DLQ declarada na topologia pública.','NOT_VERIFIED','','—',eventName)
node('contract','Contratos','Integração','Schema e OpenAPI','Distribui schemas, exemplos e tipos.',contracts,'package.json','JSON Schema, OpenAPI','npm 1.0.2','GitHub Packages','Compatibilidade v1 e validação automatizada.')
node('http','Controller','Limite','NestJS','Converte DTO e headers em comando e mapeia resultados HTTP.',auth,'src/adapters/inbound/http/AutorizacoesController.ts#L28-L99','AutorizarTransacaoUseCase',post,none,'Problem Details e validação estrutural.')
node('domain','Contrato','Limite','Entidade','Verifica limite e calcula o saldo após o delta.',auth,'src/domain/entities/Contrato.ts','TipoOperacao e ValorMonetario','podeReservar, saldoAposAplicacao',none,'Invariantes em memória antes da transação.')
node('idem','Idempotência','Limite','Porta DynamoDB','Adquire chave e recupera resultado persistido.',auth,'src/adapters/outbound/dynamodb/DynamoDbIdempotencyRepository.ts#L49-L77','RequestHash','acquire, completeFailure','IDEMPOTENCY#chave','Conditional Put. Lease ausente.','PARTIALLY_IMPLEMENTED')
node('write','Transação','Limite','DynamoDB SDK','Aplica o delta e grava autorização, resposta e evento.',auth,'src/adapters/outbound/dynamodb/DynamoDbLimitRepository.ts#L61-L125','LimitRepository','TransactWriteItems','Quatro itens atômicos','Condição de disponibilidade sem comparação da versão.','IMPLEMENTED','ddb',eventName)
node('ledger','Ledger','Contabilidade','AWS SDK','Persiste o lançamento com PutCommand.',account,'src/adapters/outbound/ledger/DynamoDbLedger.ts#L18-L34','AccountingLedger','append','Tabela contábil com PK event_id no Terraform','Reescrita possível em redelivery.','PARTIALLY_IMPLEMENTED','ddb')
node('gateway','Gateway mock','Comunicação','Adapter local','Simula o envio externo.',notify,'src/adapters/outbound/notification/MockNotificationGateway.ts','NotificationGateway','send',none,'Sem garantia de entrega real.','MOCK')
node('relay','Relay Lambda','Eventos','Node.js 22','Filtra INSERT de outbox, monta lotes e chama PutEvents.',platform,'terraform/lambda/outbox-relay/index.js#L61-L153','DynamoDB Streams e EventBridge','handler · PutEvents','Outbox persistida','Falha parcial lança erro para o lote.','PARTIALLY_IMPLEMENTED','lambda',eventName,'INSERT de outbox')
node('local','Relay local','Eventos','Node.js','Repassa eventos diretamente para SQS no ambiente Compose.',platform,'docker-compose/outbox-relay-local/index.js','Streams, SQS','Polling','Iteradores TRIM_HORIZON em memória, sem checkpoint persistido.','Não exercita a regra do barramento.','MOCK')
node('reconcile','Reconciliação','Eventos','Proposta','Comparar IDs persistidos e efeitos confirmados antes do replay.',platform,'issues/2','Outbox, trilha de efeitos','Replay proposto','A definir','Reutilizar event_id.','PLANNED')
function aws(id,name,tech,file,role,deps,iface,store,guard,icon='',status='NOT_VERIFIED'){
 node(id,name,'Infraestrutura',tech,role,platform,'terraform/'+file+'.tf',deps,iface,store,guard+' '+tf,status,icon)
}
aws('vpc','VPC','Amazon VPC','network','Isola a rede da plataforma.','Internet gateway','Rotas IPv4',none,'Duas zonas no padrão.','vpc')
aws('subnets','Subnets públicas','VPC','network','Recebem o ALB e as tasks.','VPC e IGW','Rota pública',none,'Uma subnet por zona.','vpc')
aws('sg','Grupos de segurança','Security groups','network','Separam tráfego do ALB, API e consumidores.','VPC','Regras de rede',none,'Tasks da API aceitam tráfego do ALB.')
aws('alb','ALB','Load balancing','alb','Encaminha HTTP à API.','Grupo de destino','HTTP 80 → 3000',none,'Health check em /health.','alb')
aws('ecs','ECS / Fargate','Linux · amd64','ecs','Executa serviço HTTP e consumidores.','Subnets, IAM, GHCR','Task definitions',none,'Uma task por serviço como padrão.','ecs')
aws('db','DynamoDB','Single-table','dynamodb','Guarda perfil, autorizações, idempotência e outbox.','IAM','GetItem, TransactWriteItems','PK + SK e gsi-auth','TTL de idempotência e PITR desligado.','ddb')
aws('stream','Streams','DynamoDB','lambda','Entrega mudanças de itens ao relay.','Tabela e Lambda','NEW_IMAGE','Retenção do stream','Dez retries e idade máxima de 300 s.','ddb')
aws('bus','EventBridge','Event bus','eventbridge','Roteia eventos por source e detail-type.','Regra e três targets','PutEvents → envelope detail',none,'Sem arquivo ou DLQ por target neste módulo.','bus')
aws('queue','Filas SQS','Três filas','sqs','Desacoplam contabilidade, comunicação e análise de risco.','EventBridge e policies','ReceiveMessage, DeleteMessage','Retenção de 14 dias','Redrive por fila após o limite de recebimentos.','sqs')
aws('dlq','Filas de erro','Três DLQs','sqs','Isolam mensagens não processadas.','Redrive policy','SQS','Mensagens para investigação','Alarmes de profundidade.','sqs')
aws('iam','IAM','Papéis AWS','iam','Separa execução e permissões de negócio.','ECS e Lambda','AssumeRole',none,'Escopo por recurso com exceção nos logs.','iam')
aws('cw','CloudWatch','Logs e alarmes','cloudwatch','Agrega logs e observa DLQ e 5xx.','ECS e ALB','Métricas e logs','Retenção padrão de 7 dias','Ações de alarme e normalização.','cw')
aws('sns','SNS','Notificação','cloudwatch','Recebe mudanças de estado dos alarmes.','CloudWatch','Publish',none,'Assinatura operacional não verificada.','sns')
node('ci','GitHub Actions','Entrega','CI/CD','Valida alterações e publica imagens.',auth,'.github/workflows/docker-publish.yml','Docker, BuildKit e GHCR','Push em main ou tag','Registro de runs','Pull por digest e smoke test.')
node('ghcr','GHCR','Entrega','OCI','Armazena imagens versionadas.',auth,'.github/workflows/docker-publish.yml','GitHub Actions','Pull autenticado','Registry privado','Digest e SHA da fonte.')
node('ack','ACK','Mensageria','SQS','Remove a mensagem após processamento.',account,'src/adapters/inbound/sqs/SqsConsumer.ts#L67-L92','Processador','DeleteMessage',none,'Sem ACK em falha.','IMPLEMENTED','sqs')
node('retry','Nova tentativa','Mensageria','Visibilidade','A mensagem volta a ficar disponível após o timeout.',platform,'terraform/sqs.tf','Fila de origem','ReceiveMessage','SQS','Redrive limitado.','NOT_VERIFIED','sqs')
node('otel','OpenTelemetry','Observabilidade','Proposta','Correlacionar traces síncronos e assíncronos.',platform,'docs/adr/ADR-009-local-development-strategy.md','Collector e instrumentação','OTLP',none,'Plano local sem instalação.','PLANNED')
const $=s=>document.querySelector(s)
const main=$('main'),modal=$('dialog'),base='https://github.com/Avocado-Bank/'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const link=(url,label)=>`<a href="${esc(url)}">${esc(label)}</a>`
const src=(repo,path)=>base+repo+(path.startsWith('issues/')?'/':'/blob/'+(repo===platform&&path.startsWith('docs/')?'main':DATA.sha[repo])+'/')+path
const pill=status=>`<span class="pill ${status}">${esc(names[status]||status)}</span>`
const table=(heads,rows)=>`<div class="table" tabindex="0" role="region" aria-label="${esc(heads.join(', '))}"><table><thead><tr>${heads.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const grid=values=>`<div class="grid">${values.join('')}</div>`
const card=(title,body,url)=>`<a class="card" href="${url}"><strong>${esc(title)} ↗</strong>${esc(body)}</a>`
const disclosure=(title,body,open=false)=>`<details ${open?'open':''}><summary>${title}</summary>${body}</details>`
const code=obj=>`<pre tabindex="0">${esc(JSON.stringify(obj,null,2))}</pre>`
const list=values=>`<ol class="steps">${values.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`
const dl=values=>`<dl>${Object.entries(values).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`
const tabs=ids=>`<div class="row tabs">${ids.split(' ').map(id=>link('#'+id,sections.find(s=>s[1]===id)[2])).join('')}</div>`
const note=t=>`<div class="note">${t}</div>`
const info=id=>{
 const n=nodes[id]
 if(!Object.hasOwn(nodes,id))return
 const contract=n.repo===contracts||['auth','client','http'].includes(id)?link('#api','OpenAPI v1'):n.produces!=='—'||n.consumes!=='—'?link('#eventos',eventName):esc(n.iface)
 $('dialog article').innerHTML=`${pill(n.status)}<h2 id="detailTitle">${n.name}</h2><p>${n.role}</p>`+dl({'Contexto':n.context,'Tecnologia':n.tech,'Dependências':n.dependencies,'Interface':n.iface,'Contrato':contract,'Produz':n.produces,'Consome':n.consumes,'Persistência':n.storage,'Resiliência':n.resilience,'Repositório':link(base+n.repo,n.repo),'Evidência':link(src(n.repo,n.path),n.path)})
 modal.showModal()
}
const cards=ids=>grid(ids.split(' ').map(id=>{const n=nodes[id];return `<button type="button" data-id="${id}" class="card">${pill(n.status)}<strong>${n.name} ↗</strong>${n.role}</button>`}))
let diagramNumber=0
function diagram(title,rows,relations) {
 const id='diagram'+(++diagramNumber),pos={}
 rows.forEach((row,y)=>row.split(' ').forEach((k,x)=>{if(k!=='.')pos[k]=[x*264+18,y*122+22]}))
 const w=Math.max(...Object.values(pos).map(p=>p[0]))+222,h=rows.length*122
 const drawEdge=pair=>{
  const [a,b]=pair.split(/[>~!]/),[x,y]=pos[a],[u,v]=pos[b],type=pair.includes('!')?'error':pair.includes('~')?'async':'sync'
  const dir=Math.sign(u-x),dy=Math.sign(v-y)
  let x1=x+102,y1=y+38,x2=u+102,y2=v+38
  if(!dy){x1+=102*dir;x2-=108*dir}
  else if(!dir){y1+=38*dy;y2-=44*dy}
  else{x1+=102*dir;x2-=108*dir}
  const path=dy&&dir?`M${x1} ${y1} H${(x1+x2)/2} V${y2} H${x2}`:`M${x1} ${y1} L${x2} ${y2}`
  return `<path class="edge ${type}" marker-end="url(#${id})" d="${path}"><title>${nodes[a].name} → ${nodes[b].name}</title></path>`
 }
 const body=Object.entries(pos).map(([key,[x,y]])=>{
  const n=nodes[key],pad=n.icon?55:14
  return `<g class="node ${n.status}" role="button" data-id="${key}" tabindex="0" transform="translate(${x} ${y})"><rect width="204" height="76" rx="12"/>${n.icon?`<image href="assets/icons/${n.icon}.svg" x="12" y="21" width="34" height="34"/>`:''}<text x="${pad}" y="32">${n.name}</text> <text class="kind" x="${pad}" y="53">${names[n.status]}</text></g>`
 }).join('')
 const legend=[...new Set(Object.keys(pos).map(k=>nodes[k].status))].map(pill).join('')
 return `<section class="diagram" aria-label="${title}"><div class="toolbar"><strong>${title}</strong><button type="button" data-zoom="0.8" aria-label="Diminuir zoom">−</button><button type="button" data-zoom="1.25" aria-label="Aumentar zoom">+</button><button type="button" data-zoom="0">Ajustar</button></div><div class="view" tabindex="0" role="region" aria-label="Arraste para mover o mapa ou use as setas"><svg class="map" role="group" aria-label="${title}" viewBox="0 0 ${w} ${h}" width="${w}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path fill="currentColor" d="M0 0 L10 5 L0 10z"/></marker></defs>${relations.split(' ').map(drawEdge).join('')}${body}</svg></div><div class="legend row">${legend}<span>→ chamada</span><span style="color:var(--blue)">⇢ assíncrono</span><span class="fail">⋯ falha</span></div></section>`
}
const overview=()=>diagram('Caminho de uma transação',['client auth db','bus relay stream','queue account ledger','dlq notify gateway'],'client>auth auth>db db~stream stream~relay relay~bus bus~queue queue~account account>ledger queue!dlq queue~notify notify>gateway')
const fan=()=>diagram('Distribuição do evento',['. . account','bus queue risk','. . notify'],'bus~queue queue~account queue~risk queue~notify')
const chain=(title,line)=>diagram(title,[line.replace(/[>~!]/g,' ')],line.split(/(?=[>~!])/).slice(1).map((v,i)=>line.split(/[>~!]/)[i]+v).join(' '))
const reference=(repo,p)=>link(src(repo,p),p)
const sequence=()=>`<h2>Confirmação e entrega</h2>`+list(['Cliente → API · POST com Idempotency-Key e valor positivo.','API → tabela · Put condicional de EM_ANDAMENTO, seguido da leitura do contrato.','Domínio → adapter · valida o schema do evento e monta quatro operações.','DynamoDB → API · confirma a transação. A API responde 201.','Streams → Lambda · INSERT da outbox. O filtro do handler descarta os demais itens.','Relay → barramento · PutEvents com até dez entradas. Falha parcial lança erro de lote.','Barramento → filas · entrega o envelope com detail. Cada consumidor valida e processa antes do ACK.'])+chain('Fluxo síncrono','client>http>auth>write')+chain('Após o commit','stream~relay~bus~queue')+chain('Falha e recuperação proposta','relay!reconcile~bus')+tabs('outbox idempotencia concorrencia')
function apiView(){
 const [path,entry]=Object.entries(DATA.api.paths)[0],op=entry.post
 return `<h2><span class="pill">POST</span> <code>${esc(path)}</code></h2><p>${esc(op.summary)}</p>`+
 table(['Campo','Origem','Obrigatório','Exemplo'],op.parameters.map(p=>[esc(p.name),esc(p.in),p.required?'Sim':'Não',esc(p.example)]))+
 disclosure('Corpo e exemplo',code(op.requestBody.content['application/json'])+code(DATA.api.components.schemas.CriarAutorizacaoRequest),true)+
 '<h2>Respostas</h2>'+Object.entries(op.responses).map(([status,res])=>disclosure(pill(status)+' '+esc(res.description.split('\n')[0]),code(res))).join('')+
 '<h2>Schemas de referência</h2>'+Object.entries(DATA.api.components.schemas).map(([k,v])=>disclosure(esc(k),code(v))).join('')+
 note('GET /health é uma rota adicional de liveness do código NestJS. O teste HTTP local confirmou 422, 201, 200, 409 e 402. Demais códigos exibidos vêm da especificação.')+
 reference(contracts,'openapi/authorization/v1/openapi.yaml')
}
function events(){
 return '<h2>'+eventName+'</h2>'+dl({'Produtor':'Autorização via outbox','Destinos':'Contabilidade, análise de risco e comunicação','Versão':esc(DATA.example.event_version),'Entrega':'Ao menos uma vez no desenho, com possibilidade de duplicação e lacuna se o relay esgotar as tentativas.','Deduplicação':'event_id por contexto. O adapter em memória perde estado ao reiniciar.','Retry':'Falha do relay repete o lote. O retry da fila ocorre separadamente.','Compatibilidade':'Manter identificadores e campos obrigatórios de v1. Publicar mudança incompatível em versão separada.'})+fan()+disclosure('Exemplo sintético',code(DATA.example),true)+disclosure('JSON Schema',code(DATA.schema))+reference(contracts,'events/transacao-autorizada/v1/schema.json')
}
const patterns=()=>table(['Leitura ou escrita','PK','SK / condição'],[
 ['Perfil','CONTRACT#id','PROFILE#id · saldo disponível ≥ débito'],
 ['Autorização','CONTRACT#id','AUTH#id_autorizacao · criação única'],
 ['Índice gsi-auth','gsi1_pk = id_autorizacao','gsi1_sk = id_autorizacao · índice declarado, sem consulta comprovada na rota'],
 ['Idempotência','IDEMPOTENCY#chave','Mesma chave · ttl em segundos epoch'],
 ['Outbox','OUTBOX#event_id','Mesma chave · INSERT no stream'],
 ['Ledger','event_id','Put inclui entry_id. Há divergência com o comentário do adapter.'],
 ['Marcador contábil','event_id','O módulo declara expires_at, o adapter não o grava.']
])+reference(auth,'src/adapters/outbound/dynamodb/DynamoDbTable.ts')+' · '+reference(platform,'terraform/dynamodb.tf')
const input=(name,label,value)=>`<label>${label}<input name="${name}" value="${value}" required></label>`
const select=(name,label,options)=>`<label>${label}<select name="${name}">${Object.entries(options).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`
const modes={txn:'TransactWriteItems + condição',condition:'Escrita condicional',version:'Lock otimista',naive:'Leitura e escrita sem proteção'}
function lab(id){
 const choice={yes:'Sim',no:'Não'}
 let fields,explanation,graph=''
 if(['concorrencia','duplo'].includes(id)){
  fields=input('start','Saldo inicial',1000)+input('count','Quantidade',2)+input('raw','Valores em ordem, separados por vírgula',id==='duplo'?'800,700':'400,300')+select('order','Ordem de commit',{forward:'Leitura simultânea · A → B',reverse:'Leitura simultânea · B → A',serial:'Leitura após cada commit'})+(id==='duplo'?'':select('mode','Estratégia',modes))+select('retry','Retry no lock otimista',choice)
  explanation='Os valores se repetem até preencher a quantidade. A condição protege contra limite negativo. TransactWriteItems também agrupa os demais itens. Nenhuma dessas operações, isoladamente, recalcula a resposta. O lock otimista é uma proposta.'
 }else if(id==='idempotencia'){
  fields=select('action','Cenário',{first:'Primeira requisição',replay:'Replay',parallel:'Simultâneas',different:'Conteúdo diferente',timeout:'Timeout após commit',crash:'Crash após aquisição',ttl:'Expiração do TTL',lease:'Recuperação por lease'})+input('ttl','TTL em segundos',60)+input('lease','Lease em segundos',15)+input('elapsed','Tempo decorrido em segundos',75)
  explanation='O item real permanece em conflito após falha até ser removido. O modelo de lease é uma alternativa planejada. Na task de autorização o TTL padrão é 86.400 segundos.'
  graph=chain('Aquisição antes da transação','http>idem>auth>write')
 }else if(id==='outbox'){
  fields=select('action','Cenário',{commit:'Commit',rollback:'Rollback',fail:'Publicação esgotada',retry:'Falha e retry',duplicate:'Evento duplicado',replay:'Replay manual',reconcile:'Reconciliação proposta'})
  explanation='O modelo distingue persistência e entrega. Em teste com o handler real e o SDK simulado, uma falha parcial provocou retry do lote completo, incluindo o primeiro evento já aceito.'
  graph=diagram('Publicação e recuperação',['db stream relay','queue bus reconcile'],'db~stream stream~relay relay~bus relay!reconcile reconcile~bus bus~queue')
 }else{
  fields=input('visibility','Visibility timeout (s)',30)+input('limit','MaxReceiveCount',5)+input('failures','Falhas transitórias',2)+select('permanent','Falha permanente',{no:'Não',yes:'Sim'})+input('backoff','Backoff inicial (s)',0)+select('redrive','Redrive após correção',{no:'Não',yes:'Sim'})
  explanation='Tempo virtual em segundos. O backoff exponencial opcional representa uma política da aplicação. A espera usa o maior valor entre o backoff e a visibilidade. Não há garantia de instante exato de redelivery.'
  graph=diagram('Ciclo de processamento',['queue account ack','dlq retry .'],'queue~account account>ack account!retry retry~queue retry!dlq')
 }
 return note('<b>Modelo didático</b> · Sem tráfego externo, benchmark ou garantia de desempenho AWS.')+`<form class="panel" id="lab" data-lab="${id}"><div class="controls">${fields}</div><button class="primary" type="submit">Simular</button> <button type="reset">Restaurar</button></form><div id="result" aria-live="polite"></div><p>${explanation}</p>`+graph+tabs('concorrencia duplo idempotencia outbox fila')
}
function simulate(form){
 const id=form.dataset.lab,p=Object.fromEntries(new FormData(form)),result=$('#result')
 try{
  if(['duplo','concorrencia'].includes(id)){
   const money=v=>v===null?'—':(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
   result.innerHTML=(id==='duplo'?Object.keys(modes):[p.mode]).map(m=>{
    const rows=Models.amounts(p.start,p.count,p.raw,p.order,m,p.retry==='yes'),last=rows.at(-1)
    return `<h2>${modes[m]}</h2><p>${rows.filter(r=>r.status==='Aprovada').length} aprovada(s) · ${rows.filter(r=>r.status==='Recusada').length} recusada(s) · ${rows.filter(r=>r.conflict).length} conflito(s)</p>`+
     table(['Ordem','Débito','Leitura','Resultado','Persistido','Informado','Coerência'],rows.map(r=>[String.fromCharCode(64+r.id),money(r.value),money(r.read),r.status+(r.conflict&&p.retry==='yes'?' após retry':''),money(r.current),money(r.reported),r.error?'<strong class="fail">Diverge</strong>':'OK']))+
     `<p>Saldo esperado pelos débitos aprovados <b>${money(last.expected)}</b> · persistido <b>${money(last.current)}</b></p>`
   }).join('')
  }else{
   const steps=id==='idempotencia'?Models.idem(p.action,p.ttl,p.lease,p.elapsed):id==='outbox'?Models.outbox(p.action):Models.queue(p.visibility,p.limit,p.failures,p.permanent==='yes',p.backoff,p.redrive==='yes')
   result.innerHTML='<h2>Histórico da simulação</h2>'+list(steps)
  }
 }catch(error){result.innerHTML=`<p class="fail">${esc(error.message)}</p>`}
}
function route(id){
 switch(id){
 case 'inicio':return `<div class="grid stats">${[['6 de 6','transferências nativas','#migracao'],['68','testes da autorização','#qualidade'],['5','modelos didáticos','#concorrencia'],['3','riscos P0 públicos','#riscos']].map(([n,t,h])=>`<a href="${h}" class="card stat"><strong>${n}</strong>${t}</a>`).join('')}</div>`+overview()+note('Clique nos componentes para abrir suas evidências. A infraestrutura AWS aparece como desenho declarado. A execução em nuvem não foi verificada.')+tabs('servicos api eventos concorrencia riscos')
 case 'arquitetura':return overview()+cards('auth contract relay')+note('O mapa principal resume o fluxo. O diagrama de distribuição detalha os três destinos da regra pública.')+fan()
 case 'servicos':return cards('auth account notify risk relay contract local')+tabs('contextos componentes repos')
 case 'contextos':return table(['Contexto','Linguagem e limite','Integração'],[['Autorização','Contrato, limite, reserva, autorização e recusa.','Publica após commit.'],['Contabilidade','Lançamento derivado de um evento confirmado.','Consome o evento e registra o efeito.'],['Comunicação','Notificação e deduplicação local.','Envio simulado.'],['Risco','Destino descrito no módulo público.','Detalhes internos fora do escopo público.']])+cards('domain ledger gateway')
 case 'contexto':return chain('Sistema e fronteira externa','client>platform~gateway')+cards('client platform')+tabs('containers componentes')
 case 'containers':return overview()+fan()+chain('Caminho alternativo do Compose','stream~local~queue')
 case 'componentes':return diagram('Autorização · composição NestJS',['http auth domain','idem write db'],'http>auth auth>domain auth>idem auth>write write>db')+chain('Contabilidade · fluxo do efeito','queue~account>ledger')+chain('Comunicação · fluxo do efeito','queue~notify>gateway')+cards('auth idem write account notify')
 case 'aws':return diagram('AWS · plano de execução',['alb ecs db','bus relay stream','queue dlq cw'],'alb>ecs ecs>db db~stream stream~relay relay~bus bus~queue queue!dlq dlq~cw')+fan()+chain('Telemetria e alarmes','ecs~cw~sns')+cards('iam vpc sg')+link('https://aws.amazon.com/architecture/icons/','Ícones oficiais da AWS')
 case 'deploy':return chain('Build e referência da task','ci>ghcr>ecs')+chain('Entrada da API','alb>ecs>db')+cards('iam ecs ghcr')+note('O pull autenticado em Fargate exige um secret de registro e acesso da execution role. A publicação no GHCR não executa terraform apply.')
 case 'rede':return diagram('Topologia declarada',['vpc subnets alb','iam ecs sg'],'vpc>subnets subnets>alb alb>sg sg>ecs iam>ecs')+table(['Trecho','Regra'],[['Internet → ALB','Porta 80 pública. Endurecimento de TLS pendente.'],['ALB → API','Porta 3000 por grupo de origem.'],['Consumidores','Sem ingresso configurado. Saída ampla e IP público.']])+reference(platform,'terraform/network.tf')
 case 'sequencia':return sequence()
 case 'api':return apiView()
 case 'eventos':return events()
 case 'dados':return chain('Persistência da autorização','auth>write>db')+cards('db ledger idem')+patterns()
 case 'acessos':return patterns()
 case 'seguranca':return cards('sg iam ghcr')+note('A seleção de ALB é válida. A entrada HTTP sem terminação TLS declarada exige tratamento antes de uso externo. Não há evidência de autenticação de cliente na rota.')+tabs('riscos rede ci')
 case 'observabilidade':return diagram('Sinais e lacunas',['ecs cw sns','otel . .'],'ecs~cw cw~sns ecs~otel')+note('O health check processual não prova conectividade ao banco. Assinaturas SNS, tracing distribuído e teste de alarmes ficam pendentes.')+reference(platform,'terraform/cloudwatch.tf')
 case 'ci':return chain('Validação e publicação','contract>ci>ghcr')+list(['Checkout e ferramentas fixados por SHA nos workflows migrados.','O CI usa leitura de packages. O job de publicação escreve no registry.','BuildKit recebe o npmrc por secret. O smoke test usa imagem pelo digest e rede isolada.','Pages publica somente a pasta do portal. Não há deployment AWS no pipeline.'])+tabs('qualidade deploy')
 case 'iac':return cards('db ecs vpc iam bus stream')+list(['terraform fmt -check -recursive','terraform init -backend=false','terraform validate'])+note('Verificação estática concluída. Uma chave reservada no ambiente da Lambda segue registrada para correção antes do provisionamento.')+reference(platform,'terraform/lambda.tf')
 case 'local':return chain('Local · fan-out sem EventBridge','stream~local~queue')+list(['Reutilizar Dockerfiles e contratos, com endpoints e credenciais de teste isolados.','Validar repetição de bootstrap, fixtures e seed sem sobrescrever dados.','Verificar licença antes de usar emuladores. Não inferir semântica IAM ou desempenho de produção.'])+link(src(platform,'docs/migration/local-development-plan.md'),'Plano incremental')+' · '+link(src(platform,'docs/adr/ADR-009-local-development-strategy.md'),'ADR-009')
 case 'adrs':return grid(DATA.adr.map(a=>card(a.title,a.status,src(platform,'docs/adr/'+a.file))))
 case 'qualidade':return table(['Projeto','Verificação','Linhas','Evidência'],DATA.qa.map(x=>[x.name,x.gates,x.lines,link(x.url,'GitHub Actions')]))+note('Escopo público. A execução isolada de integração da autorização passou com 24 testes, 89,2% de linhas e 85,04% de branches. A suíte completa mantém o limite de 80% no núcleo.')+link(src(platform,'docs/migration/quality-gates.md'),'Matriz e limitações')
 case 'riscos':return DATA.risks.map(r=>disclosure(pill(r.severity)+' '+esc(r.title),dl({'Ocorrência':r.prob,'Impacto':esc(r.impact),'Verificação':esc(r.proof),'Proposta':esc(r.recommendation),'Esforço':r.effort,'Aceite':esc(r.accept),'Origem':link(r.evidence,'Código')+' · '+link(r.issue,'Issue')}),r.id===1)).join('')
 case 'migracao':return list(['Seis repositórios transferidos após a verificação dos bundles Git.','IDs, visibilidades, branches, tags, releases, issues e pull requests comparados antes das alterações.','Contratos v1 preservados e distribuídos sob @avocado-bank na versão 1.0.2.','Imagens publicadas e testadas por digest. O ambiente AWS não foi provisionado.'])+tabs('repos qualidade riscos')+grid(['transfer-report','package-migration','rollback-plan','final-report'].map((file,i)=>card(['Transferências','Pacotes','Recuperação','Relatório técnico'][i],'Documentação da migração',src(platform,'docs/migration/'+file+'.md'))))
 case 'repos':return table(['Repositório público','Revisão de referência','Histórico'],Object.entries(DATA.sha).map(([repo,sha])=>[link(base+repo,repo),link(base+repo+'/commit/'+sha,sha.slice(0,9)),link(base+repo+'/actions','Execuções')]))+note('A revisão da plataforma referencia os arquivos de infraestrutura auditados. A documentação evolui em main.')
 default:return lab(id)
 }
}
let group=''
$('nav').innerHTML=sections.map(([g,id,title],i)=>{
 const prefix=g===group?'':`<h2>${g}</h2>`;group=g
 return prefix+`<a href="#${id}"><small>${String(i+1).padStart(2,'0')}</small>${title}</a>`
}).join('')
function menu(open){$('#rail').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open))}
$('#menu').onclick=()=>menu(!$('#rail').classList.contains('open'))
function theme(mode){
 document.documentElement.dataset.mode=mode
 $('#theme').textContent=mode==='dark'?'☀ Claro':'◐ Escuro'
}
try{theme(localStorage.getItem('avocado-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))}catch{theme('light')}
$('#theme').onclick=()=>{theme(document.documentElement.dataset.mode==='dark'?'light':'dark');try{localStorage.setItem('avocado-theme',document.documentElement.dataset.mode)}catch{}}
const hits=$('#hits'),find=$('#find')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const entries=sections.map(([g,id,title,lead])=>[title,'#'+id,g+' '+lead])
for(const [id,n] of Object.entries(nodes))entries.push([n.name,'#servicos/'+id,n.role+' '+n.repo+' '+n.tech])
for(const a of DATA.adr)entries.push([a.title,src(platform,'docs/adr/'+a.file),a.file])
for(const r of DATA.risks)entries.push([r.title,r.issue,r.severity+' '+r.proof])
find.oninput=()=>{
 const q=norm(find.value.trim())
 hits.hidden=!q
 hits.innerHTML=entries.filter(([title,,body])=>norm(title+' '+body).includes(q)).slice(0,14).map(([title,url])=>link(url,title)).join('')||'Nenhum resultado'
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){hits.hidden=true;menu(false)}
 if(e.key==='/'&&!modal.open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();find.focus()}
 if(e.target===find&&e.key==='Enter'&&!hits.hidden)hits.querySelector('a')?.click()
 if(e.target.closest('.node')&&['Enter',' '].includes(e.key)){e.preventDefault();info(e.target.closest('.node').dataset.id)}
})
document.addEventListener('click',e=>{
 if(e.target!==find)hits.hidden=true
 const a=e.target.closest('a')
 if(a){menu(false);if(modal.open)modal.close();if(a.hash&&a.getAttribute('href')===location.hash){e.preventDefault();render()}}
 const b=e.target.closest('[data-id]')
 if(b)info(b.dataset.id)
 const z=e.target.closest('[data-zoom]')
 if(z)zoom(z.closest('.diagram').querySelector('.view'),+z.dataset.zoom)
})
function zoom(view,scale){
 const map=view.querySelector('svg'),natural=map.viewBox.baseVal.width
 const width=scale?Math.min(natural*2.5,Math.max(260,map.getBoundingClientRect().width*scale)):Math.min(natural*1.15,view.clientWidth)
 map.style.width=width+'px'
 if(!scale)view.scrollTo(0,0)
}
function render(){
 const [key,item]=location.hash.slice(1).split('/')
 if(key==='main'&&main.querySelector('h1')){main.focus();return}
 const s=sections.find(x=>x[1]===key)||sections[0],i=sections.indexOf(s)
 const [g,id,title,lead]=s
 if(modal.open)modal.close()
 find.value='';hits.hidden=true;menu(false)
 document.title=title+' · Avocado Bank'
 document.querySelectorAll('nav a').forEach(a=>{
  if(a.hash==='#'+id){a.setAttribute('aria-current','page');if(innerWidth>950)a.scrollIntoView({block:'nearest'})}
  else a.removeAttribute('aria-current')
 })
 main.innerHTML=`<div class="eyebrow">Finance Platform / ${g} / ${String(i+1).padStart(2,'0')}</div><h1>${id==='inicio'?'Arquitetura financeira':title}</h1><p class="lead">${lead}</p>`+route(id)+`<footer class="row between">${i?link('#'+sections[i-1][1],'← '+sections[i-1][2]):'Avocado Bank'}${link('#'+sections[(i+1)%sections.length][1],sections[(i+1)%sections.length][2]+' →')}</footer>`
 document.querySelectorAll('.view').forEach(view=>{
  const map=view.querySelector('svg')
  if(view.clientWidth>=600)zoom(view,0)
  else map.style.width=map.viewBox.baseVal.width+'px'
  let origin
  view.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.target.closest('.node'))return;origin=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop];view.setPointerCapture(e.pointerId);view.classList.add('dragging')}
  view.onpointermove=e=>{if(origin)view.scrollTo(origin[0]-e.clientX,origin[1]-e.clientY)}
  view.onlostpointercapture=()=>{origin=null;view.classList.remove('dragging')}
 })
 const form=$('#lab')
 if(form){form.onsubmit=e=>{e.preventDefault();simulate(form)};form.onreset=()=>queueMicrotask(()=>simulate(form));simulate(form)}
 window.scrollTo(0,0);main.focus({preventScroll:true})
 if(id==='servicos'&&Object.hasOwn(nodes,item))info(item)
}
window.addEventListener('hashchange',render)
render()
