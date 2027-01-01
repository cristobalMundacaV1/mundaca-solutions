function recorrido(chapters){
 const $=s=>document.querySelector(s), main=$('main'), rail=$('#rail'),stage=$('#stage')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const art=c=>c.art==='marca'?'<div class="art logo">'+[1,2,3].map(()=>'<img alt="" src="marca.webp">').join('')+'</div>':'<div class="art"><img alt="" src="'+c.art+'.webp"></div>'
 let current=0, centers=[]
 function go(i){
  if(i===chapters.length){Aurora.move('./index.html#nosotros');return}
  if(!main.children[i])return
  if(!reduced.matches&&Math.abs(current-i)>1){
   Aurora.enter(stage,0,0,0)
   Aurora.enter(main.children[i],0,0,26)
  }
  main.children[i].scrollIntoView({behavior:reduced.matches||Math.abs(current-i)>1?'instant':'smooth',block:'start'})
 }
 chapters.forEach((c,i)=>{
  const sec=document.createElement('section'),h=i?'h2':'h1'
  sec.style.setProperty('--tone',c.color)
  sec.innerHTML=`<div class="mobile">${art(c)}</div><div class="copy"><small>${c.label}</small><${h}>${c.title}</${h}><p>${c.body}</p>${c.note?'<p class="note">'+c.note+'</p>':''}${c.action?c.action[1]==='next'?'<button class="cta">'+c.action[0]+'</button>':'<a class="cta" href="'+c.action[1]+'">'+c.action[0]+'</a>':''}</div>`
  if(c.calc){
   const calc=document.createElement('div')
   calc.className='calc'
   calc.innerHTML='<output>30 porciones · 21,9 kg</output><input type="range" min="1" max="80" value="30" aria-label="Porciones previstas">'
   const input=calc.lastChild
   input.oninput=()=>{calc.firstChild.value=input.value+' '+(input.value==1?'porción':'porciones')+' · '+(input.value*.73).toLocaleString('es-CL',{maximumFractionDigits:2})+' kg'}
   sec.lastChild.append(calc)
  }
  main.append(sec)
  const layer=document.createElement('div')
  layer.className='layer'
  layer.style.setProperty('--tone',c.color)
  layer.innerHTML=art(c)
  stage.append(layer)
  const dot=document.createElement('button')
  dot.title=c.label;dot.setAttribute('aria-label',c.label);dot.onclick=()=>go(i)
  rail.append(dot)
 })
 $('button.cta')?.addEventListener('click',()=>go(1))
 $('#prev').onclick=()=>go(current-1)
 $('#next').onclick=()=>go(current+1)
 addEventListener('keydown',e=>{
  if(e.target.matches('input')||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape')$('.close').click()
  if(['ArrowRight','ArrowLeft'].includes(e.key))go(current+(e.key==='ArrowRight'?1:-1))
 })
 function draw(){
  const y=scrollY+innerHeight/2
  let nearest=0
  centers.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(centers[nearest]-y))nearest=i})
  current=nearest
  const last=chapters.length-1
  $('#prev').disabled=current===0
  $('#next').textContent=current===last?'Volver':'Siguiente'
  centers.forEach((v,i)=>{
   const d=(v-y)/Math.abs((centers[i+(v>y?-1:1)]??v+innerHeight)-v)
   const t=Math.min(1,Math.abs(d)),w=1-t*t*(3-2*t)
   const layer=stage.children[i]
   layer.style.opacity=w
   layer.style.visibility=w?'visible':'hidden'
   layer.style.setProperty('--offset',reduced.matches?0:d)
   const active=i===current
   main.children[i].classList.toggle('active',active)
   rail.children[i].setAttribute('aria-current',active?'step':'false')
   if(i===last)document.body.style.setProperty('--split',reduced.matches?0:Math.min(1,t*1.6))
  })
 }
 function measure(){centers=Array.from(main.children,s=>s.offsetTop+s.offsetHeight/2);draw()}
 new ResizeObserver(measure).observe(main)
 let frame
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})})
 addEventListener('resize',measure)
 measure()
}
