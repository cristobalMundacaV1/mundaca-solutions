const product='InnovandoTP',place='mi establecimiento'
const goals=['Practicar con un curso','Evaluar competencias','Coordinar varios cursos','Implementar en varios liceos']
const offers=[
 ['Aula','Abre una empresa simulada para tu curso.','Casos de Administración','Roles por estudiante','Historial de decisiones'],
 ['Smart','Convierte la práctica en evidencia.','Todo lo de Aula','Rúbricas por competencia','Retroalimentación docente'],
 ['Liceo','Coordina la práctica entre cursos.','Todo lo de Smart','Empresas por curso','Seguimiento por especialidad'],
 ['Red','Conecta varios establecimientos.','Todo lo de Liceo','Vista por establecimiento','Acompañamiento por etapas']]
let mode='mail',qty=9,reply='',mistakes=[],feedback=0,criterion=0,score=''
const stock=9
const boxIcon=()=>symbol('M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M7 4.5l10 5V14')
const stockChart=()=>`<div class="boxGrid">${Array.from({length:12},(_,i)=>`<span class="${i>=stock?'shortage':i>=qty?'held':''}">${boxIcon()}</span>`).join('')}</div>`
const summary=(a,b)=>`<div class="pairLine"><span>${a}</span><b>${b}</b></div>`
function desk(focus=true){
 const progress=['mail','stock','write','client','done'].indexOf(mode)
 const pane=`<div class="casePaper"><div class="eyeline">Orden de compra · N.º 0128</div><h4>Librería Central</h4>
 ${stockChart()}${summary('Cajas de cuadernos','12')}
 ${progress?summary('En bodega','9')+summary('Reposición','Mañana · 09:00'):summary('Entrega solicitada','Hoy · 16:00')}
 </div>`
 const msg=(by,text)=>`<div class="bubble"><b>${by}</b><div>${text}</div></div>`
 let content=''
 if(mode==='mail')content=`<h3>Tienes un pedido urgente.</h3>${msg('Camila · Compras','Necesito las 12 cajas para hoy. Si no están todas, avísame antes de despachar. ¿Qué me puedes confirmar?')}${button('stock','Abrir bodega →','pill')}`
 if(mode==='stock')content=`<h3>Hay 9 cajas disponibles.</h3><p>El proveedor entrega otras 6 mañana. Prepara una respuesta para Camila.</p>${button('write','Preparar respuesta →','pill')}`
 if(mode==='write')content=`<h3>¿Cuántas enviarías hoy?</h3>
 <div class="counter">${button('minus','−')}<strong id="today">${qty}</strong>${button('plus','+')}</div>
 <div class="replyText" id="draft"></div>
 ${button('propose','Proponer al cliente','pill')}${button('dispatch','Despachar sin preguntar','quiet')}`
 if(mode==='client')content=`<h3>${reply==='yes'?'Camila aceptó tu propuesta.':'Hay un problema.'}</h3>${msg(reply==='low'?'Bodega':'Camila · Compras',({yes:'Perfecto. Recibo 9 hoy y las otras 3 mañana. ¿Me confirmas el acuerdo?',low:'No podemos preparar '+qty+' cajas hoy. Solo tenemos 9.',silent:'Me llegó un pedido incompleto. Necesitaba que me avisaras antes.',few:'Necesito al menos 9 cajas hoy. ¿Puedes revisar si quedan más?'})[reply])}${button(reply==='yes'?'done':'write',reply==='yes'?'Registrar el acuerdo':'Corregir mi respuesta','pill')}`
 if(mode==='done')content=`<div class="eyeline">✓ Acuerdo registrado</div><h3>La entrega quedó coordinada.</h3>${summary('Hoy · 16:00','9 cajas')}${summary('Mañana · Tras la reposición','3 cajas')}<a class="pill" href="#equipo">Ver mi trabajo como docente ↓</a>`
 display(sim,`<div class="progressCase">${['Pedido','Bodega','Respuesta','Cliente','Acuerdo'].map((n,i)=>`<span class="${i<=progress?'past':''}">${n}</span>`).join('')}</div><div class="caseBody">${pane}<div class="sheet">${content}</div></div>`,focus)
 if(mode==='write')draft()
}
function draft(){
 $('#today').textContent=qty
 $('#draft').textContent='“Puedo enviar '+qty+' '+(qty===1?'caja':'cajas')+' hoy'+(qty===12?'': ' y '+(12-qty)+' mañana')+'. ¿Te sirve?”'
 $('[data-do="minus"]').disabled=qty===1
 $('[data-do="plus"]').disabled=qty===12
}
function act(k,el){
 if(el===relay)return teach(k)
 if(k==='minus'||k==='plus'){qty+=k==="plus"?1:-1;$(".boxGrid").outerHTML=stockChart();draft();return}
 if(k==='propose'||k==='dispatch'){
  reply=qty>9?'low':k==='dispatch'?'silent':qty<9?'few':'yes'
  if(reply!=='yes')mistakes.push(reply)
  mode='client'
 }else mode=k
 feedback=0;score='';desk();review(false)
}
function teach(k){
 if(k==='again'){feedback=0;score=''}
 if(k==='inventory'||k==='communication'){criterion=k==='inventory'?0:1;feedback=1}
 if(k==='assign')feedback=2
 if(k==='wrong'||k==='right'){score=k;feedback=3}
 if(k==='repeat'){feedback=2;score=''}
 review()
}
function review(focus=true){
 const example=mode!=='done'
 const record=example?['silent']:mistakes
 const labels={silent:'Despachó sin avisar',low:'Prometió más de lo disponible',few:'Ofreció menos de lo necesario'}
 let html=''
 if(!feedback)html=`<div class="eyeline">Docente · ${example?'Caso de ejemplo':'Tu actividad'}</div><h3>¿Qué reforzarías?</h3><div class="record">${summary('Bodega consultada','✓')}${record.length?summary(labels[record[0]],'Corregido'):summary('Primer intento','Acertado')}${summary('Acuerdo','9 hoy · 3 mañana')}</div>
 ${button('inventory','Control de stock →','pickCase')}${button('communication','Comunicación con el cliente →','pickCase')}`
 if(feedback===1)html=`<div class="eyeline">Docente · Retroalimentación</div><h3>Una pista para el siguiente turno.</h3><div class="bubble">${criterion?'Antes de despachar, confirma con el cliente la cantidad y la fecha de cada entrega.':'Compara las unidades disponibles con lo que ya está reservado antes de prometer una entrega.'}</div>${button('assign','Asignar otro pedido','pill')}`
 if(feedback===2)html=`<div class="eyeline">Estudiante · Nuevo desafío</div><h3>${criterion?'El pedido no está completo.':'¿Cuántas puedes ofrecer?'}</h3><p>${criterion?'Te piden 8 cajas y tienes 6. El resto llega mañana.':'Hay 14 cajas en bodega y 5 ya están reservadas para otro cliente.'}</p>${button('wrong',criterion?'Despachar 6 de inmediato':'14 cajas','pickCase')}${button('right',criterion?'Acordar 6 hoy y 2 mañana':'9 cajas','pickCase')}`
 if(feedback===3)html=`<div class="eyeline">Resultado · ${criterion?'Comunicación':'Inventario'}</div><h3>${score==='right'?'Aplicaste la pista.':'Inténtalo otra vez.'}</h3><p>${criterion?(score==='right'?'El cliente conoce ambas fechas antes del despacho.':'El cliente todavía espera las 8 cajas juntas.'):(score==='right'?'Descontaste las 5 cajas reservadas. Quedan 9 disponibles.':'Las cajas reservadas ya tienen dueño. Descuéntalas del total.')}</p>${score==='right'?contact('Quiero InnovandoTP'):button('repeat','Volver al desafío','pill')}`
 display(relay,html+(feedback?button('again','Volver a la revisión','quiet'):''),focus)
}
function startDemo(){
 $('#restart').onclick=()=>{mode='mail';qty=9;mistakes=[];feedback=0;desk();review(false)}
 desk(false);review(false)
}
