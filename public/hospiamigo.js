const product='HospiAmigo',place='mi centro de salud'
const goals=['Orientar en un sector','Conectar varios pisos','Gestionar cambios de rutas','Coordinar una red de recintos']
const offers=[
 ['Sector','Empieza por los destinos más consultados.','Plano interactivo','Búsqueda de destinos','Indicaciones paso a paso'],
 ['Smart','Guía de puerta a puerta entre pisos.','Todo lo de Sector','Rutas por ascensor o escalera','Puntos de inicio señalizados'],
 ['Pro','Adapta las rutas a los cambios del recinto.','Todo lo de Smart','Editor de recorridos','Desvíos y cierres temporales'],
 ['Red','Coordina varios establecimientos.','Todo lo de Pro','Permisos por recinto','Implementación por etapas']]
const icons={
 heart:'M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12ZM4 11H9L11 8 14 15 16 11H20',
 lab:'M8 3h8m-6 0v8L3 21h18l-7-10V3M7 16h10',
 pill:'M4 13 13 4a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7-7ZM9 8l7 7',
 book:'M7 5H5v16h14V5h-2M8 3h8v4H8ZM9 12h6m-6 4h4',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.5',
 voice:'M3 10h4l5-5v14l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
 help:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM3 8h18m-9 0v6l-5 8m5-8 5 8',
 find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 lift:'M2 5h20v16H2zM12 5v16M5 11l2-3 2 3m6 3 2 3 2-3',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2'
}
const ico=k=>symbol(icons[k])
const catalog=[
 ['Consultas médicas','heart','Cardiología','Pediatría'],
 ['Exámenes','lab','Radiología','Toma de muestras'],
 ['Farmacia','pill','Farmacia'],['Admisión','book','Admisión'],
 ['Informaciones y espera','info','Informaciones','Sala de espera']]
const names=catalog.flatMap(a=>a.slice(2))
const places=['Entrada principal','Hall central','Hall del piso 2']
let page='home',prior='',dest=0,origin=0,position=0,noStairs=true,large=false,lines=[],closure=0,via='',selected=0
const levels=[2,2,1,1,1,1,1,2],cols=[55,275,275,55,55,275,165,165]
const flat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const own=(cmd,text,cls='')=>button(cmd,text,'haBtn '+cls)
function options(ids){return ids.map(i=>own('dest'+i,names[i]+'<span>Piso '+levels[i]+' ›</span>','pick')).join('')||'<div class="empty">Sin resultados. Pruebe otro nombre.</div>'}
function layout(floor,path,x,y,label,arrival=false){
 const blocks=floor===1?['Muestras','Información','Radiología','Farmacia','Entrada','Admisión']:['Cardiología','Espera','Pediatría','Sala A','Hall','Sala B']
 const destName=dest===3?'Muestras':dest===6?'Información':dest===7?'Espera':names[dest]
 const [tx,ty]=path.at(-1)
 return `<svg class="haMap" viewBox="0 0 330 240" role="img" aria-label="Plano simulado del piso ${floor}. ${label}">
 <rect width="330" height="240" rx="17" fill="#fff"/>
 ${blocks.map((t,i)=>`<rect x="${8+i%3*106}" y="${i<3?8:170}" width="102" height="62" rx="7" fill="${t===destName?'#b8ebd9':'#e3eef2'}" stroke="#b3cdd4"/><text x="${59+i%3*106}" y="${i<3?39:205}">${t}</text>`).join('')}
 <path d="M16 119H314M55 70V170M165 70V170M275 70V170" fill="none" stroke="#c6dce4" stroke-width="4"/>
 <polyline points="${path.join(' ')}" stroke="#087d65" stroke-width="6" stroke-linejoin="round" fill="none" stroke-linecap="round"/>
 <g transform="translate(${tx} ${ty})"><circle r="6" fill="#087d65"/><path d="M0 0v-23h16l-4 6 4 6H0" fill="#087d65" stroke="#087d65" stroke-width="2"/></g>
 <g transform="translate(${x} ${y})"><circle r="14" fill="#bde6ff"/><circle r="9" fill="#12577c" stroke="white" stroke-width="3"/></g>
 <text x="44" y="153">Asc. A</text><text x="286" y="153">Asc. B</text><text x="165" y="153">Escalera</text></svg>`
}
function build(){
 lines=[];position=0
 const floor=origin===2?2:1,end=levels[dest],side=cols[dest],target=dest===4||dest===5?170:70
 const add=(f,path,title,cmd,desc)=>lines.push({f,path,title,cmd,desc})
 const move=(a,b)=>b>a?'derecha':'izquierda'
 if(!origin)add(1,[[165,170],[165,119]],'Avance hasta el hall','Estoy en el hall','Desde la entrada, siga recto hasta el cruce.')
 let start=165
 if(floor!==end){
  start=noStairs?(closure===2?275:55):165
  via=noStairs?'ascensor '+(start===55?'A':'B'):'acceso a la escalera'
  if(start!==165)add(floor,[[165,119],[start,119]],'Vaya al '+via,'Ya estoy ahí','Está a la '+move(165,start)+' del plano.')
  add(floor,[[start,119],[start,119]],(end===2?'Suba':'Baje')+' al piso '+end,'Estoy en el piso '+end,'Use el '+via+'. Confirme al salir.')
 }
 if(start!==side)add(end,[[start,119],[side,119]],'Siga por el pasillo','Estoy frente al acceso','Avance hacia la '+move(start,side)+' del plano hasta '+names[dest]+'.')
 add(end,[[side,119],[side,target]],'Entre a '+names[dest],'Ya llegué','Busque la puerta marcada con la bandera verde.')
 page='walk'
}
function draw(focus=true){
 const back=own('back','← Volver','sub')
 let body='',title='',footer=''
 if(page==='home'){
  title='¿Adónde quiere ir?'
  body=`<div class="searchBox">${ico('find')}<input id="searchPlace" type="search" aria-label="Buscar un servicio" placeholder="Buscar un servicio" autocomplete="off"><button data-do="read" aria-label="Escuchar opciones">${ico('voice')}</button></div>
  <div id="services"></div>`
 }else if(page==='all'||page==='category'){
  title=page==='all'?'Todos los destinos':catalog[selected][0]
  body=options(names.map((_,i)=>i).filter(i=>page==='all'||catalog[selected].slice(2).includes(names[i])))
  footer=back
 }else if(page==='origin'||page==='lost'){
  title=page==='lost'?'Volvamos a ubicarnos':'¿Dónde está ahora?'
  body=`<div class="haNote">Destino · ${names[dest]} · Piso ${levels[dest]}</div>`+places.map((n,i)=>own('from'+i,n+'<span>›</span>','pick')).join('')+toggle()
  footer=page==='lost'?own('resume','Volver a mi ruta','sub'):own('home','Cambiar destino','sub')
 }else if(page==='walk'){
  const {f,path,title:t,desc,cmd}=lines[position]
  title=t
  body=`<div class="haNote">Piso ${f} · Paso ${position+1} de ${lines.length}</div>${layout(f,path,...path[0],t)}<div class="desc">${desc}</div>
  <div class="pair">${own('read',ico('voice')+' Escuchar')}${own('lost','Me perdí')}</div>`
  footer=own('forward',cmd,'primary')+'<div class="pair">'+back+own('home','Cambiar ruta','sub')+'</div>'
 }else if(page==='help'){
  title='Ayudas'
  body=toggle()+own('large','Texto grande <span>'+(large?'Sí':'No')+'</span>','pick')+own('read',ico('voice')+' Escuchar')+'<div class="desc">El mapa se mueve cuando confirma un paso. Su teléfono no calcula su ubicación.</div>'
  footer=own('resume','Volver','primary')
 }else{
  title='Llegó a '+names[dest]
  body='<div class="checkmark">✓</div><div class="haNote">Piso '+levels[dest]+' · Recorrido completado</div>'
  footer=own('home','Ir a otro destino','primary')+contact('Quiero HospiAmigo')
 }
 sim.classList.toggle('bigger',large)
 display(sim,`<div class="haBar"><strong>${ico('heart')}HospiAmiGO</strong>${page!=='help'&&page!=='lost'?own('help',ico('help')+' Ayudas'):''}</div>
 <div class="sheet"><h3>${title}</h3>${body}<div id="speechNote" role="status"></div></div><div class="haFoot">${footer}</div><div class="disclaimer">Plano ficticio · Solo demostración</div>`,focus)
 if(page==='home'){
  const input=$('#searchPlace')
  input.oninput=()=>{
   const q=flat(input.value.trim())
   $('#services').innerHTML=q?options(names.map((_,i)=>i).filter(i=>flat(names[i]+' '+catalog.find(a=>a.slice(2).includes(names[i]))[0]).includes(q))):
   '<div class="categories">'+catalog.map(([n,k],i)=>button('cat'+i,ico(k)+n)).join('')+'</div>'+own('all',ico('list')+' Ver todos los destinos')
  };input.oninput()
 }
}
function toggle(){return own('stairs','Sin escaleras <span>'+(noStairs?'✓ Sí':'No')+'</span>','pick')}
function act(k,el){
 if(el===relay)return changeClosure(k)
 if('speechSynthesis' in window)speechSynthesis.cancel()
 if(k==='read'){
  const fail=()=>{const n=$('#speechNote');if(n)n.textContent='Lectura no disponible en este navegador.'}
  if(!('speechSynthesis' in window))return fail()
  const msg=new SpeechSynthesisUtterance(page==='walk'?lines[position].title+'. '+lines[position].desc:$('.sheet').innerText)
  msg.lang='es-CL';msg.onerror=fail;speechSynthesis.speak(msg);return
 }
 if(k==='stairs'){noStairs=!noStairs;el.querySelector('[data-do="stairs"] span').textContent=noStairs?'✓ Sí':'No';return}
 if(k==='large')large=!large
 if(k==='help'||k==='lost'){prior=page;page=k}
 if(k==='resume'){page=prior;if((page==='walk'||(['help','lost'].includes(page)&&prior==='walk'))&&levels[dest]!== (origin===2?2:1)&&noStairs===(via==='acceso a la escalera'))page='origin'}
 if(k==='home'||k==='all')page=k
 if(k.startsWith('cat')){
  selected=+k.slice(3);page='category'
  if(catalog[selected].length===3){dest=names.indexOf(catalog[selected][2]);page='origin'}
 }
 if(k.startsWith('dest')){dest=+k.slice(4);page='origin'}
 if(k.startsWith('from')){origin=+k.slice(4);build()}
 if(k==='forward'&&++position===lines.length)page='done'
 if(k==='back'){if(page!=='walk')page='home';else if(!position)page='origin';else position--}
 draw()
}
function changeClosure(k){
 if(k==='try'){
  dest=0;origin=1;noStairs=true;build();draw(false)
  sim.scrollIntoView({block:'center',behavior:Aurora.enabled()?'smooth':'instant'})
  sim.querySelector('h3').focus({preventScroll:true})
  return
 }
 const wasLive=closure===2
 closure=k==='close'?1:k==='publish'?2:0
 if(wasLive!==(closure===2)&&(page==='walk'||(['help','lost'].includes(page)&&prior==='walk'))&&levels[dest]!== (origin===2?2:1)&&noStairs){page='origin';draw(false)}
 showClosure()
}
function showClosure(focus=true){
 const x=closure?275:55
 display(relay,`<div class="eyeline">${['Administración · Piso 1','Orientación · Vista previa','Visitante · Ruta actualizada'][closure]}</div>
 <h3>${['Ascensor A en mantención','¿Hay otro acceso sin escaleras?','Ahora siga al ascensor B.'][closure]}</h3>
 <div class="miniMap">${layout(1,[[165,170],[165,119],[x,119]],165,170,'Ruta hacia ascensor '+(closure?'B':'A')).replace('</svg>',closure?'<circle cx="55" cy="119" r="13" fill="#ac3939"/><path d="M49 113l12 12m0-12-12 12" stroke="white" stroke-width="3"/></svg>':'</svg>')}</div>
 <p>${['La ruta a Consultas todavía usa el ascensor A.','El ascensor B sigue disponible. Confirma el cambio para las nuevas rutas.','El acceso en mantención queda fuera de la ruta.'][closure]}</p>
 ${button(['close','publish','try'][closure],['Cerrar ascensor A','Aplicar desvío','Probar la nueva ruta →'][closure],'pill')}
 ${closure?button('undo','Restablecer accesos','quiet'):''}`,focus)
}
function startDemo(){draw(false);showClosure(false)}
