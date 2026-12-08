import { useState } from 'react'
import { MessageCircle, Instagram, Mail } from 'lucide-react'

/* ──────────────────────────────────────────
   BANDEJA — «One row, three states»
   La fila central del producto, un mensaje en la bandeja, mostrada tres veces:
   cuando llega, cuando alguien la toma (con sus acciones a la vista) y cuando
   ya quedó agendada. La copia del medio funciona: «Agendar» la convierte en la
   tercera.
────────────────────────────────────────── */

const CANALES = [
  { Icon: MessageCircle, nombre: 'WhatsApp' },
  { Icon: Instagram, nombre: 'Instagram' },
  { Icon: Mail, nombre: 'Correo' },
]

function Fila({ estado, onAgendar, onDeshacer }) {
  const tomada = estado === 'tomada'
  const lista = estado === 'agendada'
  return (
    <div data-ui className={`ui ui-row ${tomada ? 'is-hover' : ''}`}>
      <span className="ui-disc">CR</span>
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="ui-strong">Camila Rojas</p>
          <span className="ui-chan"><MessageCircle size={13} aria-hidden="true" /> WhatsApp</span>
          <span className="ui-meta ml-auto">Ahora</span>
        </div>
        <p className={`ui-preview ${estado === 'llega' ? 'is-unread' : ''}`}>
          {lista ? 'Asistente: Listo, te agendé el jueves a las 10:30.' : 'Hola, ¿tienen hora para una limpieza esta semana?'}
        </p>
        {tomada && (
          <div className="ui-actions">
            <button type="button" className="ui-btn is-primary" onClick={onAgendar}>Agendar jueves 10:30</button>
            <button type="button" className="ui-btn">Responder</button>
            <button type="button" className="ui-btn">Asignar a Paula</button>
            {/* El puntero dibujado marca la acción que se va a tomar. */}
            <svg className="ui-pointer" width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
              <path d="M1 1v17l4.6-4.3 3 6.8 3-1.3-3-6.6H15z" fill="#fff" stroke="#0A0E1A" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        {lista && (
          <div className="ui-actions">
            <span className="ui-pill is-ok">Agendada · jueves 10:30</span>
            <span className="ui-meta">Recordatorio programado para el miércoles</span>
            {onDeshacer && <button type="button" className="ui-btn ml-auto" onClick={onDeshacer}>Deshacer</button>}
          </div>
        )}
      </div>
      {estado === 'llega' && <span className="ui-dot" aria-label="Sin leer" />}
    </div>
  )
}

export default function Bandeja() {
  const [vivaAgendada, setVivaAgendada] = useState(false)

  const estados = [
    ['Llega', 'llega'],
    ['La tomas', vivaAgendada ? 'agendada' : 'tomada'],
    ['Queda agendada', 'agendada'],
  ]

  return (
    <section id="plataforma" className="wrap sec">
      <div className="grid-12">
        <div className="bandeja-head" data-reveal>
          <h2 className="t-head">Una bandeja, todos los canales.</h2>
          <ul className="bandeja-canales t-body soft">
            {CANALES.map(c => (
              <li key={c.nombre}><c.Icon size={18} aria-hidden="true" /> {c.nombre}</li>
            ))}
          </ul>
        </div>

        {estados.map(([palabra, estado], i) => (
          <div key={palabra} className="bandeja-step" data-reveal style={{ '--d': `${i * 90}ms` }}>
            <p className="bandeja-word t-lead soft">{palabra}</p>
            <div className="bandeja-copy">
              <Fila
                estado={estado}
                onAgendar={i === 1 ? () => setVivaAgendada(true) : undefined}
                onDeshacer={i === 1 && vivaAgendada ? () => setVivaAgendada(false) : undefined}
              />
            </div>
          </div>
        ))}

        <p className="bandeja-pie t-body soft" data-reveal>
          Cada conversación queda en la ficha del cliente, con su historial, sus citas y quién la atendió.
          Nadie tiene que saltar entre el celular de la recepción, el Instagram y el correo.
        </p>
      </div>
    </section>
  )
}
