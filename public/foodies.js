const $=s=>document.querySelector(s)
const kg=g=>(g/1000).toLocaleString('es-CL',{maximumFractionDigits:3})+' kg'
let count=1,stage=0,method='Tarjeta',table=4,drinks=0,bacon=true
const whatsapp=text=>'https://wa.me/56966635509?text='+encodeURIComponent(text)
const want=whatsapp('Hola, quiero Foodies para mi restaurante. ¿Cómo empezamos?')
function calculate(){
 const sold=stage===3?count:0, poured=stage===3?drinks:0
 const rows=[
  ['Papas',30,730,15730-sold*730],
  ['Queso cheddar',30,80,1800-sold*80],
  ['Limones',20,90,2400-poured*90]
 ].filter(([,n,g,stock])=>n*g>stock)
 $('#risk').textContent=rows.length+' productos en riesgo este fin de semana'
 const detail=$('#breakdown').getAttribute('aria-pressed')==='true'
 $('#shopping').innerHTML=rows.map(([name,n,g,stock])=>`<div class="supplyLine"><div class="line"><span>${name}</span><b>${kg(n*g-stock)}</b></div>${detail?`<div class="calc">${n} × ${g} g − ${kg(stock)} en stock</div>`:''}</div>`).join('')
}
$('#breakdown').onclick=e=>{
 const button=e.currentTarget, open=button.getAttribute('aria-pressed')!=='true'
 button.setAttribute('aria-pressed',open)
 button.textContent=open?'Ocultar cálculo':'Ver cálculo'
 $('#prevision').classList.toggle('expanded',open)
 calculate()
 Aurora.enter($('#shopping'),0,0,6)
}
const revealStock=new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)return
 Aurora.enter($('#prevision .device'),0,0,30)
 Aurora.enter($('.buy'),180,0,14)
 revealStock.disconnect()
})
revealStock.observe($('.supply'))
const panel=$('#ticket'), money=n=>'$'+n.toLocaleString('es-CL')
const total=()=>count*7990+drinks*1990
const pair=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`
const items=()=>pair(count+' × Crazy Papas',money(7990*count))+'<div class="note">'+(bacon?'Con tocino':'Sin tocino')+'</div>'+(drinks?pair(drinks+' × Limonada',money(1990*drinks)):'')
const counter=(id,label,n,min)=>`<div class="stepper"><button data-step="-1" data-id="${id}" aria-label="Quitar ${label}" ${n===min?'disabled':''}>−</button><b>${n}</b><button data-step="1" data-id="${id}" aria-label="Agregar ${label}" ${n===20?'disabled':''}>+</button></div>`
function draw(change=false){
 const narrative=[
 ['Toma el pedido.','Elige la mesa y arma la comanda. Prueba pedir las papas sin tocino.'],
 ['Ya está en cocina.','El equipo recibe cada detalle del pedido de la mesa '+table+'. Marca la comanda como lista.'],
 ['Cierra la mesa.','Elige cómo te pagan. Foodies ya tiene la cuenta.'],
 ['Así de simple.','']
 ][stage]
 $('#phase').textContent='Demo interactiva  ·  0'+(stage+1)+' / 04'
 $('#stageTitle').textContent=narrative[0]
 $('#hint').textContent=narrative[1]
 $('#hint').hidden=stage===3
 document.querySelectorAll('.route span').forEach((s,i)=>s.classList.toggle('done',i<=stage))
 const bar=`<div class="apphead"><h3 tabindex="-1">${['Nuevo pedido','Cocina','Cobrar mesa'][stage]}</h3>${stage===0?`<select aria-label="Mesa" id="table">${[1,2,3,4,5,6].map(t=>'<option value="'+t+'" '+(t===table?'selected':'')+'>Mesa '+t+'</option>').join('')}</select>`:'<b>Mesa '+table+'</b>'}</div>`
 const order=`<div class="dish"><img src="papas.webp" alt="Crazy Papas con cheddar"></div>
 <div class="menurow"><div><b>Crazy Papas</b><div class="note">$7.990</div></div>${counter('food','porción',count,1)}</div>
 <button id="bacon" role="switch" aria-checked="${!bacon}">Sin tocino<i></i></button>
 <div class="menurow"><div><b>Limonada</b><div class="note">$1.990</div></div>${counter('drink','limonada',drinks,0)}</div>`
 const kitchen=`<div class="thermal">
 <div class="printer" aria-hidden="true"><span>Foodies</span><i></i></div>
 <div class="outlet"><div class="slipPaper">
 <div class="sliphead">COCINA <span>#024</span></div>
 <div class="tableNo">MESA ${table}</div>
 <div class="time">SALÓN · 12:45</div>
 <div class="slipitems"><b>${count} × Crazy Papas</b>
 <div class="modifier">${bacon?'Con tocino':'** SIN TOCINO **'}</div>
 ${drinks?'<b>'+drinks+' × Limonada</b>':''}</div>
 <div class="slipfoot">FOODIES · SIMULACIÓN</div>
 </div></div></div>
 <button id="replay" aria-label="Repetir animación de la comanda">↺ &nbsp; Repetir impresión</button>`
 const pay=`<div class="receipt">${items()}<div class="tear">${pair('Total',money(total()))}</div></div>
 <div class="methods">${['Tarjeta','Efectivo'].map(m=>'<button data-method="'+m+'" aria-pressed="'+(m===method)+'">'+m+'</button>').join('')}</div>`
 if(stage===3){
  panel.innerHTML=`<div class="content success">
   <svg aria-hidden="true" viewBox="0 0 112 112"><circle cx="56" cy="56" r="56" fill="#d8f3e4"/>
    <path d="M30 57 48 75 83 38" fill="none" stroke="#14744c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
   </svg>
   <h3 tabindex="-1" aria-describedby="paid">Venta realizada con éxito</h3>
   <div id="paid"><strong>${money(total())}</strong><span>Pago ${method==='Tarjeta'?'con tarjeta':'en efectivo'} · Mesa ${table}</span></div>
   <details class="saleDetail"><summary>Ver detalle</summary><div>${items()}</div></details>
  </div><a id="send" href="${want}" target="_blank" rel="noopener">Quiero Foodies</a>`
 }else{
  panel.innerHTML=bar+'<div class="content">'+[order,kitchen,pay][stage]+'</div>'+
  '<button id="send"><span>'+['Enviar a cocina','Listo para servir','Simular cobro'][stage]+'</span><span aria-live="polite">'+(stage===1?'→':money(total()))+'</span></button>'
 }
 calculate()
 if(change){
  if(stage!==1)Aurora.enter($('#ticket .content'),0,stage===3?0:24,0)
  Aurora.enter($('#send'),65,0,10)
  Aurora.enter($('.narration'),0,0,14)
  $('#ticket h3').focus({preventScroll:true})
 }
}
panel.onchange=e=>{if(e.target.id==='table')table=Number(e.target.value)}
panel.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(b.id==='replay'){
  for(const anim of panel.querySelector('.thermal').getAnimations({subtree:true})){
   anim.currentTime=0
   anim.play()
  }
  return
 }
 if(b.id==='send'){
  stage++;draw(true);return
 }
 if(b.dataset.method){
  method=b.dataset.method
  panel.querySelectorAll('[data-method]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.method===method))
 }else if(b.id==='bacon'){
  bacon=!bacon;b.setAttribute('aria-checked',!bacon)
 }else if(b.dataset.step){
  const isFood=b.dataset.id==='food',d=Number(b.dataset.step)
  const n=isFood?(count+=d):(drinks+=d)
  const stepper=b.parentElement
  stepper.firstElementChild.disabled=n===(isFood?1:0)
  stepper.lastElementChild.disabled=n===20
  stepper.querySelector('b').textContent=n
  $('#send span:last-child').textContent=money(total())
  Aurora.enter($('#send span:last-child'),0,0,4)
 }
}
$('#again').onclick=()=>{stage=0;count=1;table=4;drinks=0;bacon=true;method='Tarjeta';draw(true)}
draw()
$('#direct').href=whatsapp('Hola, quiero ver cómo Foodies descuenta los ingredientes de un plato de mi carta.')
const clp=new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'})
planes.forEach((p,i)=>{
 const item=document.createElement('article')
 item.id='plan-'+i
 item.className='planCard'+(i===1?' featured':'')
 const link=whatsapp('Hola, quiero Foodies '+p.name+' para mi restaurante. ¿Cómo puedo contratar este plan?')
 item.innerHTML=`<div class="planName"><h3>${p.name}</h3><span hidden></span></div>
 <p>${p.benefit}</p>
 ${p.tarifa==null?'':'<div class="monthly">'+clp.format(p.tarifa)+' <span>/ mes</span></div>'}
 <ul>${p.features.map(f=>'<li>'+f+'</li>').join('')}</ul>
 <a class="pill ${i===1?'':'ghost'}" href="${link}" target="_blank" rel="noopener">Quiero ${p.name}</a>`
 $(i===3?'#enterprise':'#cards').append(item)
})
const needs=[
 ['Vender y cerrar caja','M3 11h18v9H3zM6 11V7h12v4M9 7V3h6v4M6 15h5m5 0h2'],
 ['Coordinar cocina e inventario','M6 15a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v6H6zm0 2h12M10 12v2m4-2v2'],
 ['Prever ventas y márgenes','M3 4v16h18M6 15l5-6 4 3 6-8m-6 0h6v6'],
 ['Gestionar varias sucursales','M3 21V4h11v17M14 10h7v11H2M7 8h3m-3 4h3m-3 4h3m7-2h1m-1 3h1']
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
