const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const products=[
['carbono','Carbono Zero','¿Y si pudieras anticipar el impacto de tu obra?','Compara la huella de dos materiales antes de comprar.','#70f1ab','#175e48','¿Qué medida elegirías?',['Iluminación','Equipos','Ambas'],['125 kWh','96 kWh','221 kWh'],'Ahorro estimado de energía'],
['hospi','HospiAmigo','Llegar también debería ser fácil.','De la entrada a tu consulta, giro a giro.','#75e5ff','#175688','¿Adónde necesitas ir?',['Farmacia','Radiología','Consultas'],['Desde recepción, sigue recto hasta el mesón.','Gira a la derecha después del ascensor.','Sube al piso 2 y sigue el pasillo izquierdo.'],'Hospital ficticio · Solo demostración'],
['innovando','InnovandoTP','¿Y si aprender se pareciera más a trabajar?','Una empresa simulada. Decisiones de verdad.','#c0acff','#553595','Llegó un pedido. ¿Qué harías primero?',['Despachar','Revisar stock'],['Faltan tres unidades. ¿Cómo avisarías al cliente?','Hay 9 de 12 unidades. Puedes negociar una entrega parcial.'],'Desafío de logística'],
['foodies','Foodies','Cada venta tiene algo que contarte.','Lo que vendes hoy te dice qué comprar mañana.','#ffbd77','#903f20','¿Cuántos cafés vendiste?',['1 café','2 cafés','3 cafés'],['$2.500 · Quedan 19',' $5.000 · Quedan 18','$7.500 · Quedan 17'],'Venta e inventario · 20 cafés iniciales']]
$('#proyectos').innerHTML=products.map(([id,name,title,sub,color],i)=>`<section class="product wrap" id="${id}" style="--accent:${color}"><div class="words"><small>${[0,3].includes(i)?`<img class="signature ${id}" src="${id}-logo.png" alt="${name}">`:name}</small><h2>${title}</h2><p>${sub}</p><button class="pill ghost discover">Descubrir ${name}</button></div><div class="object"><img src="${id}.webp" alt="" width="900" height="900" decoding="async"></div></section>`).join('')
const dialog=$('dialog'),inside=$('#inside'),wa='https://wa.me/56966635509',email='mailto:cristobal@mundacasolutions.com'
function show(label,title,html,color='#ffd2c6'){
 dialog.style.setProperty('--accent',color)
 inside.innerHTML=`<small>${label}</small><h3 id="dtitle">${title}</h3>${html}`
 dialog.showModal()
}
dialog.onclick=e=>{if(e.target===dialog&&!inside.contains(e.target)){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)Aurora.dismiss(dialog)}}
const pages=['carbono-zero','hospiamigo','innovandotp','foodies']
all('.discover').forEach((b,i)=>b.onclick=()=>Aurora.move('./'+pages[i]+'.html'))
function menu(show){$('nav').classList.toggle('show',show);$('#menu').setAttribute('aria-expanded',show)}
$('#menu').onclick=() =>menu(!$('nav').classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const root=document.documentElement, sky=$('#sky'), crystal=$('#crystal'), parts=all('#crystal img')
const scenes=all('main section'), objects=all('.object')
objects.forEach((o,i)=>{
 const shards=document.createElement('div')
 shards.className='shards'
 shards.style.setProperty('--hue',[160,225,310,55][i]+'deg')
 parts.forEach((part,k)=>{const copy=part.cloneNode();shards.append(copy)})
 o.append(shards)
})
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)
let stops,from,to,paused=false
function measure(){
 const rect=s=>{const r=$(s).getBoundingClientRect();return [r.left,r.top+scrollY,r.width]}
 from=rect('.art');to=rect('.endmark')
 stops=scenes.map(el=>el.offsetTop+el.offsetHeight/2)
 render()
}
function render(){
 const h=innerHeight,y=scrollY+h/2
 let i=stops.findIndex(t=>t>y)-1
 if(i===-2)i=stops.length-1
 i=Math.max(0,i)
 const p=ease(clamp((y-stops[i])/(stops[i+1]-stops[i]||1)))
 const index=p>.5?i+1:i
 const weights=products.map((_,k)=>k+1===i?1-p:k===i?p:0)
 const sun=$('#sun'),light=1-weights.reduce((a,b)=>a+b,0)
 sun.style.opacity=light
 sun.classList.toggle('distant',light===0)
 objects.forEach((obj,k)=>{
 obj.style.setProperty('--weight',paused?1:weights[k])
 obj.style.setProperty('--delta',paused?0:Math.max(-1,Math.min(1,(stops[k+1]-y)/h)))
 obj.parentElement.style.setProperty('--visibility',paused?1:.68+.32*weights[k])
 })
 all('.glow').forEach((g,k)=>g.style.opacity=weights[k])
 sun.style.filter=i===5||i===6?'saturate('+(1-.86*(i===6?1-p:p))+')':'none';const end=clamp(1-(to[1]-scrollY-h*.22)/(h*.82))
 const start=clamp(scrollY/(h*.85))
 const last=end>0
 const [x,top,size]=last?to:from
 const split=paused?0:ease(last?1-end:start)
 const hidden=!paused&&split>=1
 crystal.classList.toggle('distant',hidden)
 if(hidden)crystal.style.opacity=0
 else{
 crystal.style.width=size+'px'
 crystal.style.transform='translate3d('+x+'px,'+(top-scrollY+(last?-1:1)*split*h*.59)+'px,0)'
 crystal.style.opacity=paused?1:1-ease(clamp((split-.38)/.62))
 parts.forEach((el,k)=>el.style.transform='translate('+([ -54,0,43][k]*split)+'%,'+([15,-44,23][k]*split)+'%) rotate('+([-38,14,44][k]*split)+'deg)')
 }
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(index>=1&&index<=4?'proyectos':scenes[index].id)))
}
products.forEach((p,k)=>{const el=document.createElement('div');el.className='glow';el.style.background='radial-gradient(ellipse 64% 76% at '+(k%2?'25%':'75%')+' 52%, '+p[5]+',transparent),radial-gradient(ellipse at 50% 95%, '+p[5]+'64,transparent 70%),#0c0b15';sky.append(el)})
function motion(stop){paused=stop;root.classList.toggle('paused',stop);$('#play').setAttribute('aria-label',stop?'Reanudar movimiento':'Pausar movimiento');measure()}
motion(matchMedia('(prefers-reduced-motion: reduce)').matches)
$('#play').onclick=()=>motion(!paused)
let frame
onscroll=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})}
onresize=measure
new ResizeObserver(measure).observe($('main'))
document.fonts.ready.then(measure)
if(location.hash==='#idea'){
 history.replaceState(null,'','#alianza')
 document.querySelector('#alianza').scrollIntoView({behavior:'instant'})
 document.querySelector('#alianza .idea').click()
}
