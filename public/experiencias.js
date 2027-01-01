const $=s=>document.querySelector(s)
const whatsapp=text=>'https://wa.me/56966635509?text='+encodeURIComponent(text)
const want=whatsapp('Hola, quiero probar '+product+' en '+place+'. ¿Podemos coordinar una demostración?')
document.querySelectorAll('.contact').forEach(a=>a.href=a.dataset.message?whatsapp(a.dataset.message):want)
const planes=offers.map(([name,benefit,...features])=>({name,benefit,features,tarifa:null}))
const clp=new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP'})
planes.forEach((p,i)=>{
 const item=document.createElement('article')
 item.id='plan-'+i
 item.className='planCard'+(i===1?' featured':'')
 const link=whatsapp('Hola, quiero '+product+' '+p.name+' para '+place+'. ¿Podemos coordinar una demostración?')
 item.innerHTML=`<div class="planName"><h3>${p.name}</h3><span hidden></span></div>
 <p>${p.benefit}</p>
 ${p.tarifa==null?'':'<div class="monthly">'+clp.format(p.tarifa)+' <span>/ mes</span></div>'}
 <ul>${p.features.map(f=>'<li>'+f+'</li>').join('')}</ul>
 <a class="pill ${i===1?'':'ghost'}" href="${link}" target="_blank" rel="noopener">Quiero ${p.name}</a>`
 $(i===3?'#enterprise':'#cards').append(item)
})
const needs=goals.map((label,i)=>[label,[
'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
'M4 12l5 5L20 6',
'M3 4v16h18M6 15l5-6 4 3 6-8m-6 0h6v6',
'M3 21V4h11v17M14 10h7v11H2M7 8h3m-3 4h3m-3 4h3m7-2h1m-1 3h1'
][i]])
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

const sim=$('#sim'),relay=$('#relay')
const button=(cmd,name,cls='')=>`<button type="button" class="${cls}" data-do="${cmd}">${name}</button>`
const contact=label=>`<a class="pill" target="_blank" rel="noopener" href="${want}">${label} ↗</a>`
const symbol=(path)=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
function display(el,html,focus=true){
 el.innerHTML=html
 if(!focus)return
 const heading=el.querySelector('h3')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 Aurora.enter(el.querySelector('.sheet')||heading||el,0,0,9)
 const panel=innerWidth>900 && el.closest('.desk,.device') || el
 const box=panel.getBoundingClientRect()
 const section=panel.closest('#experiencia')
 const target=innerWidth>900 && section && section.offsetHeight<=innerHeight ? section : panel
 if(box.top<76||box.bottom>innerHeight-12)target.scrollIntoView({block:'start',behavior:Aurora.enabled()?'smooth':'instant'})
}
for(const el of [sim,relay])el.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(b)act(b.dataset.do,el)
})
startDemo()
