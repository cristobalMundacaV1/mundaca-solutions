const $=s=>document.querySelector(s)
const whatsapp=text=>'https://wa.me/56966635509?text='+encodeURIComponent(text)
const want=whatsapp('Hola, quiero probar Carbono Zero en una obra. ¿Podemos coordinar una demostración?')
document.querySelectorAll('.contact').forEach(a=>a.href=a.dataset.message?whatsapp(a.dataset.message):want)
const planes=[
 {name:'Obra',tarifa:null,benefit:'Reúne los datos de tu primer proyecto.',features:['Modelos IFC y planillas','Huella por actividad','Documentos de respaldo','Informes de obra']},
 {name:'Smart',tarifa:null,benefit:'Decide antes de comprometer una compra.',features:['Todo lo de Obra','Alertas de oportunidades','Copiloto ambiental','Escenarios y seguimiento']},
 {name:'Pro',tarifa:null,benefit:'Compara el desempeño de tus proyectos.',features:['Todo lo de Smart','Cartera de obras','Metas por proyecto','Informes consolidados']},
 {name:'Enterprise',tarifa:null,benefit:'Conecta organizaciones y sistemas internos.',features:['Todo lo de Pro','Integraciones a medida','Gobierno de datos','Implementación por etapas']}]
const clp=new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'})
planes.forEach((p,i)=>{
 const item=document.createElement('article')
 item.id='plan-'+i
 item.className='planCard'+(i===1?' featured':'')
 const link=whatsapp('Hola, quiero Carbono Zero '+p.name+' para mi equipo. ¿Podemos coordinar una demostración?')
 item.innerHTML=`<div class="planName"><h3>${p.name}</h3><span hidden></span></div>
 <p>${p.benefit}</p>
 ${p.tarifa==null?'':'<div class="monthly">'+clp.format(p.tarifa)+' <span>/ mes</span></div>'}
 <ul>${p.features.map(f=>'<li>'+f+'</li>').join('')}</ul>
 <a class="pill ${i===1?'':'ghost'}" href="${link}" target="_blank" rel="noopener">Quiero ${p.name}</a>`
 $(i===3?'#enterprise':'#cards').append(item)
})
const needs=[
 ['Medir la huella de una obra','M3 11h18v9H3zM6 11V7h12v4M9 7V3h6v4M6 15h5m5 0h2'],
 ['Comparar alternativas','M6 15a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v6H6zm0 2h12M10 12v2m4-2v2'],
 ['Gestionar varias obras','M3 4v16h18M6 15l5-6 4 3 6-8m-6 0h6v6'],
 ['Integrar sistemas internos','M3 21V4h11v17M14 10h7v11H2M7 8h3m-3 4h3m-3 4h3m7-2h1m-1 3h1']
]
$('#needs').innerHTML=needs.map(([label,path],i)=>`<button aria-pressed="false" value="${i}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${label}<i aria-hidden="true"></i></button>`).join('')
function recommend(){
 const active=Array.from(document.querySelectorAll('#needs [aria-pressed=true]'),b=>Number(b.value))
 const best=Math.max(-1,...active)
 planes.forEach((p,i)=>{
  const card=$('#plan-'+i),badge=card.querySelector('.planName span')
  badge.hidden=best<0?i!==1:i!==best
  badge.textContent=best<0?'Recomendado':'Para ti'
  card.classList.toggle('matched',i===best)
 })
 $('.match').hidden=best<0
 if(best<0)return
 const plan=planes[best]
 $('#answer').innerHTML='Te recomendamos <b>'+plan.name+'</b>'
 $('#choose').textContent='Ver '+plan.name+' →'
 $('#choose').onclick=()=>{
  $('#guide').open=false
  const card=$('#plan-'+best)
  card.scrollIntoView({block:'center',behavior:Aurora.enabled()?'smooth':'instant'})
  card.querySelector('a').focus({preventScroll:true})
 }
 Aurora.enter($('.match'),0,0,6)
 if($('.match').getBoundingClientRect().bottom>innerHeight-16)$('.match').scrollIntoView({block:'center',behavior:Aurora.enabled()?'smooth':'instant'})
}
$('#needs').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true')
 recommend()
}
$('#guide').addEventListener('toggle',()=>{
 if($('#guide').open)$('#guide').scrollIntoView({block:'start',behavior:Aurora.enabled()?'smooth':'instant'})
})
recommend()

$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu')){$('nav').classList.remove('show');$('#menu').setAttribute('aria-expanded',false)}})
const ambience=$('.ambience')
function glow(){
 const y=Math.max(0,Math.min(1,scrollY/Math.max(1,document.body.scrollHeight-innerHeight)))
 ambience.style.setProperty('--light-x',(25-50*Math.sin(y*Math.PI*2))+'vw')
 ambience.style.setProperty('--violet',Math.max(0,(y-.75)*4))
}
onscroll=glow;glow()

// Axonometric model. Each floor moves independently as the decision progresses.
const floor=n=>{
 const z=226-n*37
 const posts=Array.from({length:7},(_,i)=>`<path d="M${53+i*26} ${7+i*12}v-37"/>`).join('')
 const side=Array.from({length:5},(_,i)=>`<path d="M${209+i*33} ${79-i*16}v-37"/>`).join('')
 return `<g transform="translate(0 ${z})"><g class="level l${n}">
 <path d="M42 0 190 -72 354 4 206 86Z" fill="url(#plate)"/>
 <path d="M42 0v8l164 86 148-82V4L206 86Z" fill="#175749"/>
 <path d="M42 0 206 86 354 4M206 86v8M116 -36l164 81M97 29l148-76M150 57l148-79" fill="none"/>
 ${n<5?`<path d="M53 7v-37l156 72 132-64v37L209 79Z" fill="#48bfa02b"/>${posts+side}`:''}
 </g></g>`
}
$('#model').innerHTML=`<defs><linearGradient id="plate" x2="1" y2="1"><stop stop-color="#288777"/><stop offset="1" stop-color="#103b35"/></linearGradient></defs>
 <g stroke="#a4ffcf" stroke-width="1.1" stroke-linejoin="round">${Array.from({length:6},(_,n)=>floor(n)).join('')}</g>`
const panel=$('#decision'), num=n=>n.toLocaleString('es-CL',{maximumFractionDigits:2})
let step=0,factor=240,volume=100
const action=label=>`<button class="pill" id="next">${label} →</button>`
const source=(title,desc)=>`<details><summary>${title}</summary><div>${desc}</div></details>`
const emissions=f=>num(volume*f/1000)
function render(){
 const cut=emissions(300-factor)
 const plan=emissions(factor)
 const ratio=Math.round(100-factor/3)
 $('.workspace').dataset.step=step
 $('#caption').textContent=['Modelo IFC · 6 niveles','Nivel 03 · Losa de hormigón','Comparación · Fabricación','Propuesta · Nivel 03','Seguimiento · Nivel 03'][step]
 const title=['La obra ya tiene los datos.','Antes de pedir el hormigón…','¿Qué mezcla elegirías?','De la idea a la obra.','Ya sabes qué verificar.'][step]
 let body=''
 if(step===0)body=`<p>Abre los documentos de ejemplo o analízalos juntos.</p>
 ${source('Los Robles.ifc','Nivel 03 · La losa requiere 100 m³ de hormigón.')}
 ${source('Presupuesto.xlsx','Fabricación estimada de los materiales del nivel 03. Hormigón 30 t, acero 12 t y otros 8 t de CO₂e.')}
 ${source('Fichas de proveedores','Tres mezclas simuladas. La equivalencia técnica queda sujeta a revisión.')}
 ${action('Analizar la obra')}`
 if(step===1)body=`<p>El hormigón representa el <b>60 %</b> de la huella de fabricación de los materiales del tercer nivel.</p>
 <div class="split"><i></i><i></i><i></i></div>
 <div class="legend">Hormigón 30 · Acero 12 · Otros 8 t CO₂e</div>
 ${source('¿Cómo lo sabe el copiloto?','El modelo indica 100 m³. Con el factor base de 300 kg CO₂e/m³ son 30 t de las 50 t estimadas en el presupuesto. Solo se compara fabricación.')}
 ${action('Comparar mezclas')}`
 if(step===2)body=`<div id="mixes">${[240,210].map((f,i)=>`<button data-factor="${f}" aria-pressed="${factor===f}">Mezcla ${i?'B':'A'}<span>${f} kg CO₂e/m³</span></button>`).join('')}</div>
 <label for="volume">Volumen a pedir <b id="qty"></b></label><input type="range" min="20" max="100" step="5" value="${volume}" id="volume">
 <div id="estimate" aria-live="polite"></div>
 ${action('Preparar propuesta')}`
 if(step===3)body=`<p>Solicita a la oficina técnica que valide la mezcla ${factor===240?'A':'B'} para ${volume} m³ antes de comprar.</p>
 <div class="summaryMetric">${cut} t CO₂e <span>de reducción potencial</span></div>
 ${source('Ver cálculo y alcance',volume+' m³ × (300 − '+factor+') kg CO₂e/m³. Solo fabricación. Faltan la ficha vigente y la aprobación técnica.')}
 ${action('Simular envío a revisión')}`
 if(step===4)body=`<div class="review">✓ &nbsp; En revisión · Oficina técnica</div>
 <p>Compara las guías de despacho y la ficha del proveedor con tu propuesta. La reducción sigue pendiente de verificación.</p>
 <button class="export" id="export">Descargar ficha de decisión ↓</button>
 <a href="#equipo" class="pill">Seguir el pedido ↓</a>`
 panel.innerHTML=`<div class="step"><span>0${step+1} / 05</span>${step?'<button id="prev">← Atrás</button>':''}</div><h3 tabindex="-1">${title}</h3>`+body
 if(step===2){
  function refresh(){
   syncOrder()
   $('#qty').textContent=volume+' m³'
   $('#estimate').innerHTML=`<b>${emissions(300)} → ${emissions(factor)} t CO₂e</b><span>${emissions(300-factor)} t menos · ${Math.round(100-factor/3)} % del pedido</span>`
   $('#model').style.setProperty('--accent',factor===210?'#b4fc57':'#69fcca')
  }
  $('#volume').oninput=e=>{volume=+e.target.value;refresh()}
  document.querySelectorAll('[data-factor]').forEach(btn=>btn.onclick=()=>{
   factor=+btn.dataset.factor
   document.querySelectorAll('[data-factor]').forEach(b=>b.setAttribute('aria-pressed',btn===b))
   refresh()
   Aurora.enter($('#estimate'),0,0,5)
  })
  refresh()
 }
 if(step===4)$('#export').onclick=()=>{
  const file=new Blob([`Carbono Zero · Simulación con datos ficticios
Edificio Los Robles · Nivel 03 · Losa
Responsable de revisión: Oficina técnica
Estado: pendiente de validación técnica y documental
Alcance: fabricación del hormigón del pedido, sin transporte ni instalación.
Fuente: modelo Los Robles.ifc, presupuesto y fichas simuladas.
Volumen a evaluar: ${volume} m³ de 100 m³.
Base: 300 kg CO₂e/m³ · ${emissions(300)} t CO₂e
Mezcla ${factor===240?'A':'B'}: ${factor} kg CO₂e/m³ · ${plan} t CO₂e
Reducción potencial: ${cut} t CO₂e (${ratio} % del pedido).
Revisar equivalencia, ficha vigente, cantidades entregadas y guías de despacho.
Esta propuesta no acredita una reducción real.`],{type:'text/plain;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download='Carbono-Zero-Los-Robles.txt';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
function go(n){
 step=n;render()
 Aurora.enter(panel,0,14,0)
 panel.querySelector('h3').focus({preventScroll:true})
 const rect=$('.workspace').getBoundingClientRect()
 if(rect.top<76||rect.bottom>innerHeight-12){
  const section=$('#experiencia')
  const target=innerWidth>900 && section.offsetHeight<=innerHeight ? section : $('.workspace')
  target.scrollIntoView({block:'start'})
 }
}
panel.onclick=e=>{if(e.target.closest('#next'))go(step+1);else if(e.target.closest('#prev'))go(step-1)}
$('#reset').onclick=()=>{factor=240;volume=100;go(0);syncOrder(true)}
render()
// A simulated partial delivery. The document does not certify the result.
let hand=0,chapter=0,lastOrder=''
const actors=['Obra','Proveedor','Mandante']
const icons=['M3 16v-3a9 9 0 0 1 18 0v3M9 4v6m6-6v6M2 16h20v4H2z','M2 6h12v11H8m-4 0H2V6m12 4h5l3 4v3h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0','M4 20V4h16v16H4zm4-4v-3m4 3V8m4 8v-6']
const glyph=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const people=$('#people'),fileView=$('#fileView'),pass=$('#pass')
function handoff(n,animate=true){
 hand=n
 const mix=factor===240?'A':'B',first=volume*4/5,missing=volume-first
 const done=n===2
 const title=['Faltan '+missing+' m³ por respaldar.','Encontraste la segunda guía.','Ya tienes ambas guías.'][n]
 const lead=['El pedido figura como entregado. Solo hay una guía adjunta.','La obra solicitó el respaldo del último despacho.','Ahora la oficina técnica puede revisar el pedido completo.'][n]
 const doc=(text,value,ok)=>`<div class="proof ${ok?'ok':''}">${glyph('M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4')}<span>${text}</span><b>${value} m³</b></div>`
 fileView.innerHTML=`<div class="orderRef">Simulación · Mezcla ${mix} · ${volume} m³</div><h3>${title}</h3><p>${lead}</p>
 <div class="proofs">${doc('Guía 104',first,true)}${doc(['Sin guía','Guía 105 · Por enviar','Guía 105'][n],missing,done)}</div>
 <div class="meter"><span style="width:${done?100:80}%"></span></div><div class="measure">${done?volume:first} de ${volume} m³ documentados <b>${done?100:80} %</b></div>
 ${done?`<div class="potential">${emissions(300-factor)} t CO₂e de reducción potencial · Pendiente de validar</div>`:''}`
 pass.textContent=['Solicitar guía →','Compartir con la obra →','↺ Repetir simulación'][n]
 ;[...people.children].forEach((b,k)=>{
  b.disabled=k>n
  b.setAttribute('aria-current',k===n?'step':'false')
 })
 if(animate)Aurora.enter(fileView,0,12,0)
}
actors.forEach((label,k)=>{
 const b=document.createElement('button')
 b.innerHTML=glyph(icons[k])+label
 b.onclick=()=>{if(k<hand)handoff(k)}
 people.append(b)
})
pass.onclick=()=>handoff((hand+1)%3)
const twin=$('#twin')
twin.innerHTML=$('#model').innerHTML.replaceAll('plate','lifePlate')
const chapters=$('#chapters')
function showChapter(i,animate=true){
 chapter=i
 const stages=[
 ['Diseño','¿Qué mezcla conviene?',`Para ${volume} m³, la mezcla ${factor===240?'A':'B'} podría evitar ${emissions(300-factor)} t CO₂e frente a la mezcla base. Guarda la comparación antes de comprar.`],
 ['Construcción','¿Llegó lo que pediste?',`Hay guías para ${hand===2?volume:volume*4/5} de ${volume} m³ en la simulación. Contrasta la ficha del material con lo instalado antes de informar el resultado.`],
 ['Uso y mantenimiento','¿Qué se instaló aquí?','Años después, el equipo que repara el tercer piso puede consultar la ficha de la losa y registrar el material usado en la reparación.'],
 ['Fin de vida','¿Qué se puede recuperar?','Antes de desmontar, consulta las cantidades instaladas y las reparaciones. Evalúa qué se puede recuperar y registra a dónde va el material.']
 ]
 chapters.innerHTML=stages.map(([label,question,detail],k)=>`<div class="chapter"><button aria-expanded="${k===i}" aria-controls="life-${k}"><span>0${k+1}</span>${label}<b aria-hidden="true">${k===i?'−':'+'}</b></button><div id="life-${k}" ${k===i?'':'hidden'}><h3>${question}</h3><p>${detail}</p></div></div>`).join('')
 twin.dataset.phase=i
 if(animate)Aurora.enter($('#life-'+i),0,0,10)
}
chapters.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const i=[...chapters.querySelectorAll('button')].indexOf(b)
 if(i===chapter){
  const open=b.getAttribute('aria-expanded')==='true'
  b.setAttribute('aria-expanded',!open)
  b.querySelector('b').textContent=open?'+':'−'
  $('#life-'+i).hidden=open
  return
 }
 showChapter(i)
 chapters.querySelectorAll('button')[i].focus({preventScroll:true})
}
function syncOrder(force=false){
 const key=[factor,volume].join('-')
 if(!force&&lastOrder===key)return
 lastOrder=key
 handoff(0,false)
 showChapter(0,false)
}
syncOrder()
pass.addEventListener('click',()=>showChapter(chapter,false))
people.addEventListener('click',()=>showChapter(chapter,false))
