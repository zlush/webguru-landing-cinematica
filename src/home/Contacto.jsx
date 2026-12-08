import { useId, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'

/* ──────────────────────────────────────────
   CONTACTO — «Clip-out coupon form»
   El formulario es un cupón para recortar: una tarjeta del color del acento
   con dos muescas y una perforación. Se tomó este plano en vez del de «un solo
   campo» porque el CRM espera los siete campos de siempre (nombre, apellido,
   correo, teléfono, empresa, sitio y mensaje) y su flujo de confirmación por
   WhatsApp usa el nombre.

   El envío es el mismo de antes, sin cambios: POST JSON al webhook del CRM.
────────────────────────────────────────── */

const WEBHOOK = 'https://services.leadconnectorhq.com/hooks/LkfSBtiKQRBvcEILtZlA/webhook-trigger/74e5b345-12b3-485d-aab6-60050adab8f1'

function LeadForm() {
  const uid = useId()
  const [status, setStatus] = useState('idle')

  const handleSubmit = async e => {
    e.preventDefault()
    setStatus('loading')
    const formData = new FormData(e.target)

    // Auto-añadir https:// si falta y el usuario escribió algo
    let websiteUrl = formData.get('website')?.toString().trim() || ''
    if (websiteUrl && !/^https?:\/\//i.test(websiteUrl)) websiteUrl = 'https://' + websiteUrl

    // Limpiar si el usuario pegó el número con el código de país (ej. +56 9...)
    let phoneValue = formData.get('phoneNumber')?.toString().trim() || ''
    if (phoneValue.startsWith('+')) phoneValue = phoneValue.replace(/^\+\d{1,3}\s*/, '')

    const payload = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      phone: `${formData.get('countryCode')} ${phoneValue}`,
      companyName: formData.get('companyName'),
      website: websiteUrl,
      message: formData.get('message'),
    }

    try {
      await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      setStatus('success')
      e.target.reset()
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="coupon-done" role="status">
        <Check size={28} aria-hidden="true" />
        <p className="t-lead">Solicitud enviada.</p>
        <p className="t-body">En breve te escribimos por WhatsApp al número que nos diste para coordinar la demo.</p>
        <button type="button" onClick={() => setStatus('idle')} className="coupon-submit mt-4">Enviar otra solicitud</button>
      </div>
    )
  }

  const f = (name, label, props = {}) => (
    <div className={props.wide ? 'col-span-2' : ''}>
      <label htmlFor={`${uid}-${name}`} className="sr-only">{label}</label>
      <input id={`${uid}-${name}`} name={name} placeholder={label} className="coupon-input" {...props.input} />
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="coupon-form" noValidate={false}>
      {f('firstName', 'Nombre', { input: { required: true, autoComplete: 'given-name', type: 'text' } })}
      {f('lastName', 'Apellido', { input: { required: true, autoComplete: 'family-name', type: 'text' } })}
      {f('email', 'Correo', { wide: true, input: { required: true, autoComplete: 'email', type: 'email' } })}
      <div className="col-span-2 flex gap-2.5">
        <label htmlFor={`${uid}-countryCode`} className="sr-only">Código de país</label>
        <select id={`${uid}-countryCode`} name="countryCode" defaultValue="+56" className="coupon-input is-code">
          <option value="+56">CL +56</option>
          <option value="+54">AR +54</option>
          <option value="+52">MX +52</option>
          <option value="+57">CO +57</option>
          <option value="+51">PE +51</option>
          <option value="+34">ES +34</option>
          <option value="+1">US +1</option>
        </select>
        <label htmlFor={`${uid}-phoneNumber`} className="sr-only">Teléfono con WhatsApp</label>
        <input id={`${uid}-phoneNumber`} name="phoneNumber" type="tel" required autoComplete="tel-national"
          placeholder="Teléfono con WhatsApp" className="coupon-input is-phone" />
      </div>
      {f('companyName', 'Empresa', { input: { autoComplete: 'organization', type: 'text' } })}
      {f('website', 'Sitio web', {
        input: {
          autoComplete: 'url', type: 'text', pattern: '.*\\..*',
          title: 'Debe incluir al menos un punto (ej: empresa.com o www.empresa.com)',
        },
      })}
      {f('message', '¿En qué te podemos ayudar?', { wide: true, input: { type: 'text' } })}

      <button type="submit" disabled={status === 'loading'} className="coupon-submit col-span-2">
        {status === 'loading' ? 'Enviando…' : <>Solicitar mi demo <ArrowRight size={18} aria-hidden="true" /></>}
      </button>
      <p className="col-span-2 t-small coupon-fine">
        {status === 'error'
          ? 'No se pudo enviar. Revisa tu conexión y vuelve a intentarlo, o escríbenos por WhatsApp.'
          : 'Nombre, apellido, correo y teléfono son obligatorios. Te confirmamos por WhatsApp.'}
      </p>
    </form>
  )
}

export default function Contacto() {
  return (
    <section id="contacto" className="wrap coupon-sec" aria-labelledby="contacto-h">
      <div className="coupon" data-reveal>
        <div className="coupon-left">
          <h2 id="contacto-h" className="t-head">Agenda tu demo gratis.</h2>
          <p className="t-body coupon-copy">
            30 minutos por videollamada. Vemos dónde se te escapan clientes y te mostramos el sistema armado
            para tu negocio. Si te sirve, queda funcionando en 3 a 7 días, sin permanencia.
          </p>
        </div>
        <div className="coupon-perf" aria-hidden="true" />
        <div className="coupon-right">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
