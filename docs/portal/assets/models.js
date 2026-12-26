/* Valores expressos em centavos. A ordem informada representa os commits. */
'use strict'
const Models = (() => {
  function amounts(start, count, raw, order, mode, retry) {
    const cents = s => {
      if (!/^\d{1,9}(\.\d{1,2})?$/.test(String(s).trim())) throw Error('Use valores positivos com até duas casas decimais, separadas por ponto.')
      return Math.round(Number(s) * 100)
    }
    const initial = cents(start), numbers = String(raw).trim().split(/[ ,;]+/).map(cents)
    if (!Number.isInteger(+count) || count<1 || count>20 || numbers.some(x=>!x) || numbers.length>count) throw Error('Use entre 1 e 20 débitos positivos. A lista deve caber na quantidade escolhida.')
    const ops = Array.from({length:+count},(_,i)=>({id:i+1,value:numbers[i%numbers.length]}))
    if (order==='reverse') ops.reverse()
    let current = initial, version = 0, expected = initial
    return ops.map(({id,value})=>{
      let read = order==='serial'?current:initial, conflict = false, status='Aprovada'
      if (mode==='version' && order!=='serial' && version) {
        conflict=true
        if (retry) read=current
        else status='Conflito'
      }
      if(status==='Aprovada' && (read<value || (mode!=='naive' && current<value))) status='Recusada'
      const accepted=status==='Aprovada', reported=accepted?read-value:null
      if(accepted){current=mode==='naive'?reported:current-value;version++}
      if(accepted) expected-=value
      return {id,value,read,status,reported,current,conflict,expected,error:accepted&&(reported!==current||current!==expected)}
    })
  }
  function idem(action, ttl, lease, elapsed) {
    ttl=+ttl;lease=+lease;elapsed=+elapsed
    if(![ttl,lease,elapsed].every(Number.isSafeInteger)||ttl<=0||lease<0||elapsed<0||lease>=ttl) throw Error('Use segundos inteiros. O lease deve ser menor que o TTL. Zero desativa o lease.')
    const steps=['t=0 · A chave K foi adquirida com o conteúdo A. Estado EM_ANDAMENTO.']
    if(action==='parallel') steps.push('t=0 · O segundo pedido encontra a chave ocupada. Conflito sem novo débito.')
    if(action==='crash'||action==='lease'||action==='ttl'){
      steps.push('O processo parou antes do commit. Sem efeito financeiro.')
      if(action==='ttl' && elapsed>=ttl) steps.push('t='+elapsed+' · TTL atingido. O item pode continuar presente e impedir nova aquisição.','Após remoção física simulada, a chave volta a ficar livre. Verifique o histórico antes de reexecutar.')
      else if(action==='lease' && lease && elapsed>=lease) steps.push('t='+elapsed+' · Lease expirado. Recuperação proposta por troca condicional de proprietário.','O executor anterior perde o direito de gravar. O novo confirma ausência de resultado e conclui uma vez.')
      else steps.push('t='+elapsed+' · A chave continua ocupada. Retry retorna conflito enquanto o registro existir.')
      return steps
    }
    steps.push('Commit atômico. Uma autorização gravada e resposta associada a K.')
    if(action==='timeout') steps.push('Timeout após o commit. A resposta não chegou ao cliente.')
    if(action==='different') steps.push('K com conteúdo B → 409. O resultado original permanece.')
    if(['timeout','replay','parallel'].includes(action)) steps.push('K com conteúdo A → 200. Replay da resposta original sem segundo débito.')
    return steps
  }
  function outbox(action) {
    if(action==='rollback') return ['Transação iniciada.','Rollback. Nenhuma autorização ou linha de outbox persistida.','Nada a publicar.']
    const steps=['Commit. Autorização e evento E1 persistidos juntos.','Streams entrega INSERT ao relay.']
    if(['fail','retry','reconcile'].includes(action)){
      steps.push('Publicação falhou. E1 segue persistido.')
      if(action==='fail')return steps.concat('Janela de tentativas esgotada. Entrega pendente, sem recuperação automática confirmada.')
      steps.push(action==='retry'?'Retry do lote dentro da janela.':'Recuperação proposta. Conciliar eventos persistidos e efeitos ausentes, reenviar E1.')
    }
    steps.push('EventBridge aceita E1. Entrega à fila e processamento do efeito.')
    if(['duplicate','replay'].includes(action))steps.push(action==='replay'?'Replay manual preserva E1.':'A confirmação se perdeu. O mesmo E1 chegou de novo.','Com marcador durável, o consumidor reconhece E1 e não repete o efeito. Em memória há risco após reinício.')
    return steps
  }
  function queue(visibility,limit,failures,permanent,backoff,redrive){
    visibility=+visibility;limit=+limit;failures=+failures;backoff=+backoff
    if(![visibility,limit,failures,backoff].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=43200)||limit<1||limit>20||!visibility) throw Error('Informe segundos inteiros, visibilidade positiva e 1 a 20 recebimentos.')
    let t=0; const steps=['t=0 · Mensagem visível na fila.']
    for(let i=1;i<=limit;i++){
      steps.push('t='+t+' · Recebimento '+i+'. Mensagem invisível até t='+(t+visibility)+'.')
      if(!permanent&&i>failures)return steps.concat('t='+t+' · Sucesso. DeleteMessage confirma o processamento.')
      const delay=Math.max(visibility,Math.min(43200,backoff*2**(i-1)))
      t+=delay;steps.push('Falha sem ACK. Próxima avaliação em '+delay+' s.')
    }
    steps.push('t='+t+' · Limite atingido. Encaminhamento para DLQ.')
    if(redrive)steps.push('Após corrigir a causa, redrive para a fila de origem.','Consumidor recuperado processa e confirma uma vez.')
    return steps
  }
  return {amounts,idem,outbox,queue}
})()
if(typeof module!=='undefined')module.exports=Models
