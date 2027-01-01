;(()=>{
 const box=document.querySelector('#conversation'),el=s=>box.querySelector(s)
 el('.brand').append(...Array.from(document.querySelector('header .brand').childNodes,n=>n.cloneNode(true)))
 const field=el('#message')
 function update(){
  const message=field.value.trim()
  el('#count').textContent=field.value.length?field.value.length+' / 700':''
  el('.draft').hidden=!message
  el('.draft p').textContent=message
  const url='https://wa.me/56966635509?text='+encodeURIComponent((field.dataset.hello+'\n\n'+message).trim())
  el('#whats').href=url
  el('#real-chat').href=url
 }
 field.oninput=update
 el('.dismiss').onclick=()=>{if(!pending)Aurora.dismiss(box)}
 document.querySelectorAll('.idea').forEach(b=>b.onclick=()=>{
  update()
  step(pending?1:0,false)
  box.showModal()
  box.scrollTop=0
 })
 el('#whats').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.6a9 9 0 0 1-13.3 8L3 21l1.3-4.6A9 9 0 1 1 21 11.6Z"/><path d="M8 8c0 4 4 8 8 8l1-2-2.5-1.2-1.2 1a8 8 0 0 1-3.1-3.1l1-1.2L10 7Z"/></svg>')
 const form=el('#contact-step')
 const steps=[el('#compose-step'),form,el('#finish-step')]
 function step(n,focus=true){
  const id=['question','contact-title','finish-title'][n]
  box.dataset.scene=n
  box.setAttribute('aria-labelledby',id)
  steps.forEach((panel,i)=>panel.hidden=i!==n)
  box.scrollTop=0
  if(focus)el('#'+id).focus({preventScroll:true})
 }
 el('#question').tabIndex=-1
 el('#request').onclick=()=>step(1)
 el('.return').onclick=()=>step(0)
 el('#review').onclick=()=>box.close()
 const fields=['person','address','phone'].map(id=>el('#'+id))
 function validate(input){
  const value=input.value.trim()
  let error=''
  if(input.required&&!value)error=input.id==='person'?'Escribe tu nombre.':'Escribe tu correo.'
  else if(input.id==='address'&&(input.validity.typeMismatch||!/@[^@]+\.[^@.]+$/.test(value)))error='Revisa el formato de tu correo. Por ejemplo, nombre@ejemplo.cl'
  else if(input.id==='phone'&&value&&(!/^\+?[\d ()-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))error='Escribe un teléfono de 7 a 15 dígitos.'
  el('#'+input.id+'-error').textContent=error
  input.setAttribute('aria-invalid',String(!!error))
  return !error
 }
 fields.forEach(input=>input.oninput=()=>{if(input.getAttribute('aria-invalid')==='true')validate(input)})
 const send=form.querySelector('[type=submit]')
 const error=el('#send-error')
 let pending=false
 form.onsubmit=async e=>{
  e.preventDefault()
  if(pending)return
  error.textContent=''
  const invalid=fields.filter(input=>!validate(input))
  if(invalid.length){invalid[0].focus();return}
  const consent=el('#consent').checked
  if(!consent){
   error.textContent='Acepta la política de privacidad para enviar tu solicitud.'
   el('#consent').focus()
   return
  }
  const name=el('#person').value.trim()
  const payload={
   name, email:el('#address').value.trim(), phone:el('#phone').value.trim(),
   company:el('#company').value.trim() || 'Particular',
   message:[field.dataset.hello,field.value.trim()].filter(Boolean).join('\n'),
   service:'Necesito orientación',timeline:'Por definir',consent
  }
  pending=true
  send.disabled=true
  send.textContent='Enviando…'
  try{
   const response=await fetch('/api/contact',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)
   })
   const data=await response.json()
   if(!response.ok || data.ok!==true){
    error.textContent=data.message || 'No pudimos confirmar el envío. Puedes escribirnos por WhatsApp.'
    return
   }
   el('#finish-step small').textContent=data.reference ? 'Solicitud MS-'+data.reference : 'Solicitud enviada'
   el('#finish-title').textContent='¿Seguimos por WhatsApp?'
   el('#finish-step p').textContent=data.notified===false
    ? 'Tu solicitud quedó registrada. No pudimos avisar al equipo por correo. Puedes contactarnos por WhatsApp.'
    : data.confirmationAccepted===false
     ? 'Recibimos tu solicitud, pero no pudimos enviarte la confirmación por correo.'
     : 'Gracias por escribirnos. Si prefieres continuar ahora, conversemos por WhatsApp.'
   step(2)
  }catch{
   error.textContent='No pudimos confirmar el envío. Puedes escribirnos por WhatsApp.'
  }finally{
   pending=false
   send.disabled=false
   send.textContent='Enviar solicitud'
  }
 }
 function clearContact(){
  if(pending)return
  error.textContent=''
  field.value=''
  form.reset()
  form.querySelectorAll("details").forEach(d=>d.open=false)
  fields.forEach(i=>{i.removeAttribute('aria-invalid');el('#'+i.id+'-error').textContent=''})
 }
 box.addEventListener('cancel',e=>{if(pending)e.preventDefault()})
 box.addEventListener('close',clearContact)
})()
