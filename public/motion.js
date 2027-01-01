const Aurora=(()=>{
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const enabled=()=>!reduce.matches&&!root.classList.contains('paused')&&!!Element.prototype.animate
 const ease='cubic-bezier(.2,.77,.18,1)'
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 function animate(el,frames,duration,delay=0,fill='backwards',easing=ease){
  if(!el||!enabled())return Promise.resolve()
  return el.animate(frames,{duration,delay,easing,fill}).finished.catch(()=>{})
 }
 function enter(el,delay=0,x=0,y=18){
  return animate(el,[{opacity:0,translate:x+'px '+y+'px'},{opacity:1,translate:'0 0'}],350,delay)
 }
 function visible(el){
  const r=el.getBoundingClientRect()
  return r.width&&r.height&&r.bottom>0&&r.top<innerHeight
 }
 const profiles={
  hospi:['hospi','#155d8c'],innovando:['innovando','#5e3c9d'],carbon:['carbono','#16684a'],food:['foodies','#ae4d17'],story:['restaurante','#984421'],contact:['avion','#803970'],home:['marca','#66305a']
 }
 let overlay,busy=false,arrival,returnId,finishIntro
 const homeAnchors={foodies:'food',carbono:'carbon',hospi:'hospi',innovando:'innovando'}
 const canonical=u=>u.pathname.replace(/(?:^|\/)index\.html$/,'/').replace(/\.html$/,'').replace(/\/$/,'')+u.search+u.hash
 const exitAnimations=new Set()
 function bridge(key){
  const [image,light]=profiles[key]
  overlay=document.createElement('div')
  overlay.className='aurora-bridge'
  overlay.setAttribute('aria-hidden','true')
  overlay.style.setProperty('--light',light)
  overlay.innerHTML='<div></div><img src="'+image+'.webp" alt="">'
  document.body.append(overlay)
  return overlay.lastChild
 }
 // A transition owns only its own artwork. Never leave a viewport copy over the next scene.
 function watchArrival(cover){
  const controller=new AbortController()
  const opts={passive:true,signal:controller.signal}
  const y=scrollY, width=innerWidth
  const stop=()=>{
   if(overlay!==cover)return
   if(finishIntro)finishIntro()
   else cleanup()
  }
  cover.controller=controller
  addEventListener('scroll',()=>{if(Math.abs(scrollY-y)>1)stop()},opts)
  addEventListener('resize',()=>{if(innerWidth!==width)stop()},opts)
  addEventListener('pagehide',stop,opts)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},opts)
 }
 function cleanup(){
  overlay?.controller?.abort()
  if(returnId){
   if(!location.hash)history.replaceState(history.state,'','#'+returnId)
   returnId=null
  }
  exitAnimations.forEach(a=>a.cancel());exitAnimations.clear()
  overlay?.remove();overlay=null;busy=false;root.classList.remove('crossing','returning')
  document.querySelectorAll('[data-faded]').forEach(el=>{el.style.removeProperty('visibility');delete el.dataset.faded})
 }
 function hide(el){
  if(!el)return
  el.dataset.faded='';el.style.visibility='hidden'
 }
 function shift(el,art){
  const a=el.getBoundingClientRect(),b=art.getBoundingClientRect()
  return 'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+(a.width/b.width)+')'
 }
 async function move(path){
  const url=new URL(path,location.href)
  if(busy&&finishIntro)finishIntro()
  if(busy)return
  if(!enabled()){location.href=url.href;return}
  busy=true
  const key=url.pathname.endsWith('hospiamigo.html')||url.hash==='#hospi'?'hospi':url.pathname.endsWith('innovandotp.html')||url.hash==='#innovando'?'innovando':url.pathname.endsWith('carbono-zero.html')||url.hash==='#carbono'?'carbon':url.pathname.endsWith('foodies.html')||url.hash==='#foodies'?'food':url.hash==='#idea'?'contact':url.pathname.endsWith('historia.html')?'story':'home'
  const source=['hospi','innovando'].includes(key)?[...document.querySelectorAll('#'+key+' .object>img,#inicio>img')].find(visible):key==='carbon'?[...document.querySelectorAll('#carbono .object>img,#inicio>img')].find(visible):key==='food'?[...document.querySelectorAll('#foodies .object>img,#inicio>img')].find(visible):null
  const img=bridge(key)
  root.classList.add('crossing')
  const returning=Object.hasOwn(homeAnchors,url.hash.slice(1))
  const origin=source?shift(source,img):returning?'translate(0px,36px) rotate(0deg) scale(.87)':'translateY(14vh) rotate(-12deg) scale(.54)'
  if(source)hide(source)
  const end='translate(0px,0px) rotate(0deg) scale(1)'
  animate(overlay.firstChild,[{opacity:0},{opacity:1}],390,0,'both','ease-in-out')
  const leaving=[...document.querySelectorAll('header,main,footer,#stage,body>nav,#crystal')]
  // Preserve the last frame until the page is restored or navigation is cancelled.
  leaving.forEach((el,i)=>{
   const animation=el.animate([{opacity:1},{opacity:0,translate:'0 '+(i===0?'-42px':'38px'),scale:returning?'1':'.97'}],
    {duration:returning?400:300,easing:returning?'ease-in-out':ease,fill:'forwards'})
   exitAnimations.add(animation)
  })
  await animate(img,[{transform:origin,opacity:source?1:0},{transform:end,opacity:1}],returning?580:490,0,'both','cubic-bezier(.42,0,.23,1)')
  try{sessionStorage.setItem('aurora-cross',JSON.stringify({key,url:url.href,time:Date.now()}))}catch{}
  location.assign(url.href)
  setTimeout(()=>{if(overlay?.lastChild===img)cleanup()},12000)
 }
 try{
  const record=JSON.parse(sessionStorage.getItem('aurora-cross'))
  sessionStorage.removeItem('aurora-cross')
  if(record&&canonical(new URL(record.url))===canonical(location)&&Date.now()-record.time<12000&&profiles[record.key]&&enabled()){
   arrival=record.key;busy=true;bridge(arrival)
   const initialCover=overlay
   setTimeout(()=>{if(!foodIntro&&overlay===initialCover)cleanup()},2600)
  }
 }catch{}
 // Align the destination behind the bridge before native fragment scrolling starts.
 const fragment=location.hash.slice(1)
 if(Object.hasOwn(homeAnchors,fragment)&&/(?:\/|\/index(?:\.html)?)$/.test(location.pathname)&&enabled()&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  returnId=fragment
  root.classList.add('returning')
  if(!overlay){arrival=homeAnchors[fragment];busy=true;bridge(arrival)}
  history.replaceState(history.state,'',location.pathname+location.search)
  setTimeout(()=>{if(returnId&&overlay)cleanup()},3000)
 }
 // The destination owns its entrance, including in embedded previews without sessionStorage.
 const carbonPage=/carbono-zero/.test(location.pathname)
 const foodIntro=location.pathname.replace(/\/$/,'').match(/\/(?:hospiamigo|innovandotp|carbono-zero|foodies)(?:\.html)?$/i)
  && (!location.hash||location.hash==='#inicio') && enabled()
  && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'
 if(foodIntro){
  if(!overlay){arrival=location.pathname.includes('hospiamigo')?'hospi':location.pathname.includes('innovandotp')?'innovando':carbonPage?'carbon':'food';bridge(arrival)}
  root.classList.add('food-arriving')
 }
 async function arriveFood(){
  const art=document.querySelector('#inicio>img')
  if(!art){root.classList.remove('food-arriving');return cleanup()}
  const cover=overlay
  const poster=cover.lastChild
  const motion=[]
  const finish=()=>{
   finishIntro=null
   root.classList.remove('food-arriving')
   motion.forEach(a=>a.cancel())
   if(overlay===cover)cleanup()
  }
  finishIntro=finish
  watchArrival(cover)
  try{
   await Promise.race([Promise.all([art.decode().catch(()=>{}),document.fonts.ready]),wait(1200)])
   if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   if(overlay!==cover||scrollY>50||!enabled())return
   const rect=art.getBoundingClientRect(),start=poster.getBoundingClientRect()
   const dx=start.left+start.width/2-rect.left-rect.width/2
   const dy=start.top+start.height/2-rect.top-rect.height/2
   const scale=start.width/rect.width
   const play=(el,frames,duration,delay,easing=ease)=>{
    const a=el.animate(frames,{duration,delay,easing,fill:'both'})
    motion.push(a)
    return a
   }
   // The centered poster stays on screen for the full slide. Swap only at rest.
   hide(art)
   const slide=play(poster,[
    {transform:'translate(0,0) scale(1)'},
    {transform:'translate('+(-dx)+'px,'+(-dy)+'px) scale('+(1/scale)+')'}
   ],850,110,'cubic-bezier(.42,0,.16,1)')
   const rise=(el,y,delay,duration)=>play(el,[
     {opacity:0,transform:'translateY('+y+'px)'},
     {opacity:1,transform:'translateY(0)'}
   ],duration,delay,'cubic-bezier(.19,.75,.21,1)')
   rise(document.querySelector('header'),-48,760,540)
   const copy=document.querySelector('#inicio>div')
   rise(copy.querySelector('small'),48,850,510)
   rise(copy.querySelector('h1'),86,940,650)
   rise(copy.querySelector('p'),66,1080,590)
   copy.querySelectorAll('.buttons a').forEach((a,i)=>rise(a,62,1210+100*i,560))
   cover.style.pointerEvents='none'
   play(cover.firstChild,[{opacity:1},{opacity:0}],400,0)

   // Hand the artwork back to its section as soon as it lands, before the last button rises.
   slide.finished.then(()=>{
    if(overlay!==cover)return
    poster.hidden=true
    poster.style.display='none'
    art.style.removeProperty('visibility')
    delete art.dataset.faded
   }).catch(()=>{})
   await Promise.all(motion.map(a=>a.finished.catch(()=>{})))
  }finally{
   finish()
  }
 }
 async function reveal(){
  if(foodIntro&&overlay)return arriveFood()
  if(!arrival||!overlay)return
  const cover=overlay,img=cover.lastChild
  if(returnId){
   const section=document.getElementById(returnId)
   const target=section?.querySelector('.object>img')
   try{
    if(!target)return
    await Promise.race([Promise.allSettled([document.fonts.ready,target.decode(),img.decode()]),wait(500)])
    if(overlay!==cover)return
    section.scrollIntoView({block:'center',behavior:'instant'})
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    if(overlay!==cover)return
    watchArrival(cover)
    const dest=shift(target,img)
    hide(target)
    const smooth='cubic-bezier(.32,0,.16,1)'
    animate(overlay.firstChild,[{opacity:1},{opacity:0}],650,30,'both',smooth)
    enter(document.querySelector('header'),260,0,-20)
    const words=section.querySelector('.words')
    ;[...words.children].forEach((el,i)=>enter(el,240+60*i,0,22))
    await animate(img,[{transform:'translate(0px,0px) scale(1)'},{transform:dest}],830,0,'both',smooth)
   }finally{
    if(overlay===cover)cleanup()
   }
   return
  }
  await Promise.race([document.fonts.ready,wait(240)])
  if(location.hash&&location.hash!=='#idea')document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  if(overlay!==cover)return
  const selector=['hospi','innovando'].includes(arrival)?'#'+arrival+' .object>img':arrival==='carbon'?'#carbono .object>img':arrival==='food'?'#foodies .object>img,#inicio>img':arrival==='story'?'#stage .layer:first-child img,main section:first-child .mobile img':arrival==='home'?'#crystal':''
  const target=selector&&[...document.querySelectorAll(selector)].find(visible)
  if(target)await Promise.race([target.decode?.().catch(()=>{}),wait(170)])
  if(overlay!==cover)return
  watchArrival(cover)
  const dest=target?shift(target,img):'translate(18vw,-16vh) scale(.35) rotate(14deg)'
  if(target)hide(target)
  animate(overlay.firstChild,[{opacity:1},{opacity:0}],390,0,'both')
  enter(document.querySelector('header'),100,0,-25)
  const copy=[...document.querySelectorAll('main section .copy,main section .words,#inicio>div:first-child,#nosotros')].find(visible)
  if(copy)[...copy.children].forEach((e,i)=>enter(e,130+i*50,-16,12))
  await animate(img,[{transform:'translate(0,0) scale(1)'},{transform:dest,opacity:target?1:0}],520,0,'both')
  if(overlay===cover)cleanup()
 }
 window.addEventListener('DOMContentLoaded',reveal)
 window.addEventListener('pageshow',e=>{if(e.persisted)cleanup()})

 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const a=e.target.closest('a[href]')
  if(!a||a.target||a.hasAttribute('download'))return
  const url=new URL(a.href)
  if(url.origin!==location.origin||!/(index|historia|foodies|carbono-zero|hospiamigo|innovandotp)\.html$/.test(url.pathname)||a.getAttribute('href').startsWith('#'))return
  e.preventDefault();move(a.href)
 })
 async function dismiss(d){
  if(!d.open||d.dataset.closing)return
  d.dataset.closing='1'
  await animate(d,[{opacity:1},{opacity:0,translate:'0 22px',scale:'.98'}],180,0,'none','ease-in')
  d.close();delete d.dataset.closing
 }
 document.addEventListener('cancel',e=>{if(e.target.matches('dialog')){e.preventDefault();dismiss(e.target)}},true)
 document.addEventListener('submit',e=>{if(e.target.method==='dialog'){e.preventDefault();dismiss(e.target.closest('dialog'))}},true)
 return {move,dismiss,enter,animate,enabled}
})()
;(()=>{
 const {animate,enter,enabled}=Aurora
 let lastTarget
 document.addEventListener('click',e=>{
  const button=e.target.closest('button,.pill,.cta,.brand,.close,summary')
  if(!button||!enabled())return
  const {width,height,left,top}=button.getBoundingClientRect()
  if(!width)return
  const pulse=document.createElement('span')
  const host=button.closest('dialog')||document.body
  const base=host===document.body?{top:0,left:0}:host.getBoundingClientRect()
  pulse.setAttribute('aria-hidden','true')
  pulse.style.cssText='position:absolute;pointer-events:none;z-index:100;overflow:hidden;border-radius:'+getComputedStyle(button).borderRadius+';width:'+width+'px;height:'+height+'px;left:'+(left-base.left+(host===document.body?scrollX:host.scrollLeft))+'px;top:'+(top-base.top+(host===document.body?scrollY:host.scrollTop))+'px'
  const dot=document.createElement('span'),size=2*Math.max(width,height)
  dot.style.cssText='position:absolute;border-radius:50%;background:#ffdacb69;width:'+size+'px;height:'+size+'px;left:'+((e.detail?e.clientX-left:width/2)-size/2)+'px;top:'+((e.detail?e.clientY-top:height/2)-size/2)+'px'
  pulse.append(dot);host.append(pulse)
  animate(dot,[{scale:0,opacity:.85},{scale:1,opacity:0}],350).then(()=>pulse.remove())
 },true)
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(!a||!enabled()||e.ctrlKey||e.metaKey||e.shiftKey)return
  const dest=document.getElementById(a.hash.slice(1))
  if(!dest||Math.abs(dest.getBoundingClientRect().top)<innerHeight*1.35)return
  e.preventDefault()
  const main=document.querySelector('main')
  const token=lastTarget={}
  animate(main,[{opacity:1},{opacity:0,translate:'0 -28px'}],180,0,'none','ease-in').then(()=>{
   if(lastTarget!==token)return
   history.pushState(null,'',a.hash)
   dest.scrollIntoView({behavior:'instant'})
   enter(main,0,0,38)
   const art=dest.querySelector('.object,.endmark,:scope>img')
   if(art)enter(art,25,25,14)
  })
 })
 document.addEventListener('toggle',e=>{
  if(!e.target.matches('details[open]'))return
  Array.from(e.target.children).slice(1).forEach((el,i)=>enter(el,i*32,0,-9))
 },true)
 document.addEventListener('DOMContentLoaded',()=>{
  for(const group of document.querySelectorAll('.interests,#switch')){
   let last=group.querySelector(':checked+span,[aria-pressed=true]')
   group.addEventListener('click',()=>{
    requestAnimationFrame(()=>{
     const next=group.querySelector(':checked+span,[aria-pressed=true]')
     if(next&&last&&next!==last){
      const a=last.getBoundingClientRect(),b=next.getBoundingClientRect()
      animate(next,[{translate:(a.left-b.left)+'px '+(a.top-b.top)+'px',scale:(a.width/b.width)+' 1',opacity:.42},{translate:'0 0',scale:'1',opacity:1}],255)
      if(group.id!=='switch')enter(document.querySelector('#prompt'),0,8,0)
     }
     last=next
    })
   })
  }
 })
})()

document.addEventListener('DOMContentLoaded',()=>{
 if(!window.IntersectionObserver)return
 const nearby=new IntersectionObserver(entries=>{
  for(const e of entries)e.target.closest('.product,.scene').classList.toggle('distant',!e.isIntersecting)
 },{rootMargin:'150px 0px'})
 document.querySelectorAll('.product .object,.scene>img').forEach(el=>nearby.observe(el))
})

// A floating menu must not obscure the content when a wheel or trackpad
// stops partway through a scene. Keep native scrolling and keyboard focus.
document.addEventListener('DOMContentLoaded',()=>{
 const header=document.querySelector('body > header:has(nav)')
 if(!header)return
 const laptop=matchMedia('(min-width:901px) and (max-height:900px)')
 const sections=Array.from(document.querySelectorAll('main section'))
 let frame=0
 function update(){
  frame=0
  const edge=header.offsetTop+header.offsetHeight+10
  const reading=laptop.matches && scrollY>0 && sections.some(section=>{
   const rect=section.getBoundingClientRect()
   if(rect.top>=edge || rect.bottom<=0)return false
   const content=section.querySelectorAll(':scope > :not(.hero,.life),:scope > :is(.hero,.life) > *')
   return Array.from(content).some(el=>{
    const box=el.getBoundingClientRect()
    return box.height>0 && box.top<edge && box.bottom>0
   })
  })
  header.classList.toggle('reading',reading)
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(update)
 }
 let peek=false
 // Moving to the top edge deliberately brings the menu back.
 addEventListener('pointermove',e=>{
  if(e.clientY<=6){peek=true;header.classList.remove('reading')}
  else if(e.clientY>90 && peek){peek=false;schedule()}
 },{passive:true})
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 const observer=new ResizeObserver(schedule)
 sections.forEach(section=>observer.observe(section))
 update()
})
