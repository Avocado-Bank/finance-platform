const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const root=__dirname+'/../docs/portal/'
const M=require(root+'assets/models.js')
test('commits concorrentes preservam delta e revelam saldo informado incorreto',()=>{
 const rows=M.amounts(1000,2,'400,300','forward','txn',false)
 assert.deepEqual(rows.map(r=>[r.current,r.reported,r.error]),[[60000,60000,false],[30000,70000,true]])
 assert.equal(M.amounts(1000,2,'400,300','reverse','txn',false)[1].reported,60000)
 assert.equal(M.amounts(1000,2,'400,300','serial','txn',false)[1].reported,30000)
})
test('condição, gasto duplo, lock e retry',()=>{
 for(const mode of ['txn','condition','version']){
  const rows=M.amounts(1000,2,'800,700','forward',mode,true)
  assert.equal(rows[1].status,'Recusada')
  assert.equal(rows[1].current,20000)
 }
 assert.equal(M.amounts(1000,2,'800,700','forward','naive',false)[1].expected,-50000)
 assert.equal(M.amounts(1000,2,'400,300','forward','version',false)[1].status,'Conflito')
 assert.equal(M.amounts(1000,2,'400,300','forward','version',true)[1].reported,30000)
 assert.throws(()=>M.amounts(1000,3,'1.123','forward','txn',false))
})
test('replay, payload diferente, timeout, lease e TTL',()=>{
 for(const [action,word] of Object.entries({first:'Commit',parallel:'segundo pedido',different:'409',replay:'200',timeout:'Timeout',lease:'proprietário',ttl:'remoção',crash:'conflito'}))
  assert.ok(M.idem(action,60,10,75).join(' ').includes(word))
 assert.throws(()=>M.idem('lease',10,20,15))
})
test('rollback, retry, duplicação e reconciliação',()=>{
 for(const [action,word] of Object.entries({commit:'Commit',rollback:'Nada',fail:'pendente',retry:'Retry',duplicate:'novo',replay:'manual',reconcile:'Conciliar'}))
  assert.ok(M.outbox(action).join(' ').includes(word))
})
test('DLQ, redrive e recuperação transitória',()=>{
 assert.match(M.queue(30,5,2,false,0,false).at(-1),/t=60 .*Sucesso/)
 assert.match(M.queue(30,5,2,true,0,false).at(-1),/t=150 .*DLQ/)
 assert.match(M.queue(10,2,3,true,15,true).join(' '),/t=45 .*redrive/)
 assert.throws(()=>M.queue(0,5,3,true,15,true))
})
test('catálogo, rotas, dados públicos e arquivos locais',()=>{
 const source=fs.readFileSync(root+'assets/app.js','utf8')
 const catalog=fs.readFileSync(root+'data/catalog.js','utf8')
 const c=vm.runInNewContext(catalog+'\n'+source.split('const $=')[0]+'\n;({DATA,nodes,sections})',{}, {timeout:2000})
 assert.equal(c.sections.length,30)
 assert.equal(new Set(c.sections.map(x=>x[1])).size,30)
 assert.equal(c.DATA.adr.length,10)
 assert.ok(c.DATA.api.paths['/v1/contratos/{id_contrato}/autorizacoes'].post.responses['201'])
 assert.equal(c.DATA.example.event_type,'TransacaoAutorizada')
 for(const n of Object.values(c.nodes)){
  assert.ok(c.DATA.sha[n.repo])
  if(n.icon)assert.ok(fs.existsSync(root+'assets/icons/'+n.icon+'.svg'))
 }
 for(const file of fs.readdirSync(root,{recursive:true})){
  const path=root+file
  if(!fs.statSync(path).isFile())continue
  assert.match(file,/\.(js|css|svg|html|md)$/)
  assert.doesNotMatch(fs.readFileSync(path,'utf8'),/fraud-consumer|github_pat_|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN .*PRIVATE KEY|_authToken=/i)
 }
})
