import { useId } from 'react'
import { MessageCircle, Instagram, Mail } from 'lucide-react'

/* ──────────────────────────────────────────
   RECORDATORIOS — «Fixed output, live controls»
   A la izquierda, fijo mientras se lee, el recordatorio que la plataforma le
   manda al paciente. A la derecha, cinco bloques con un control cada uno; cada
   control cambia el mensaje al instante y el cambio se queda, así que al final
   el visitante armó el suyo. El nombre del negocio viaja también al hero.
────────────────────────────────────────── */

/* La cita de ejemplo es el jueves a las 10:30. Cada anticipación trae sus
   propias horas de envío y de segundo aviso, para que el mensaje cuadre. */
const ANTICIPACION = [
  { id: '48', corto: '48 h', cuando: 'el jueves', envio: '10:30', segundo: '12:30', guarda: 'hasta mañana a las 10:00', pie: 'Se envía el martes, 48 horas antes' },
  { id: '24', corto: '24 h', cuando: 'mañana jueves', envio: '10:30', segundo: '12:30', guarda: 'hasta hoy a las 18:00', pie: 'Se envía el miércoles, 24 horas antes' },
  { id: '3', corto: '3 h', cuando: 'hoy', envio: '07:30', segundo: '08:30', guarda: 'hasta las 9:00', pie: 'Se envía el jueves, 3 horas antes' },
  { id: '1', corto: '1 h', cuando: 'hoy', envio: '09:30', segundo: '09:45', guarda: 'hasta las 10:00', pie: 'Se envía el jueves, 1 hora antes' },
]

const CANALES = [
  { id: 'wa', nombre: 'WhatsApp', Icon: MessageCircle },
  { id: 'ig', nombre: 'Instagram', Icon: Instagram },
  { id: 'mail', nombre: 'Correo', Icon: Mail },
]

const capital = s => s.charAt(0).toUpperCase() + s.slice(1)

function Salida({ cfg, negocio }) {
  const titulo = capital(negocio)
  const a = ANTICIPACION[cfg.anticipacion]
  const cuerpo = `Hola Camila, te recordamos tu limpieza ${a.cuando} a las 10:30 en ${negocio}.`
  const pregunta = cfg.botones ? '¿Nos confirmas tu asistencia?' : 'Si no puedes venir, respóndenos este mensaje.'
  const canal = CANALES.find(c => c.id === cfg.canal)

  if (cfg.canal === 'mail') {
    return (
      <div data-ui className="ui ui-out-card" aria-live="polite">
        <div className="ui-mail-head">
          <p className="ui-meta">De: {titulo} · Para: camila.rojas@correo.cl</p>
          <p className="ui-strong mt-1">Tu hora de limpieza, {a.cuando}</p>
        </div>
        <div className="ui-body">
          <p>{cuerpo}</p>
          <p className="mt-2">Dirección y estacionamiento están en la ficha de tu cita.</p>
          {cfg.botones && (
            <div className="ui-actions">
              <span className="ui-btn is-primary">Confirmar asistencia</span>
              <span className="ui-btn">Cambiar la hora</span>
            </div>
          )}
          {cfg.segundo && <p className="ui-note">Si no abre este correo, a las {a.segundo} sale un segundo aviso por WhatsApp.</p>}
          <p className="ui-note">{a.pie} · {canal.nombre}</p>
        </div>
      </div>
    )
  }

  return (
    <div data-ui className="ui ui-out-card" aria-live="polite">
      <div className="ui-head">
        <span className="ui-disc">{titulo.slice(0, 2).toUpperCase()}</span>
        <div className="min-w-0">
          <p className="ui-strong truncate">{titulo}</p>
          <p className="ui-meta"><canal.Icon size={13} aria-hidden="true" className="inline -mt-0.5" /> {canal.nombre} · cuenta verificada</p>
        </div>
      </div>
      <div className="ui-body">
        <p className="ui-out">{cuerpo} {pregunta}<span className="ui-time num">{a.envio}</span></p>
        {cfg.botones && (
          <div className="ui-quick">
            <span>Confirmo</span>
            <span>Necesito cambiar la hora</span>
          </div>
        )}
        {cfg.segundo && (
          <p className="ui-out">Camila, ¿pudiste ver el mensaje anterior? Te guardamos la hora {a.guarda}.<span className="ui-time num">{a.segundo}</span></p>
        )}
        <p className="ui-note">{a.pie}{cfg.segundo ? ' · segundo aviso si no responde' : ''}</p>
      </div>
    </div>
  )
}

function Bloque({ titulo, texto, children }) {
  return (
    <div className="rec-block" data-reveal>
      <h3 className="t-lead ink">{titulo}</h3>
      <p className="t-body soft mt-3">{texto}</p>
      <div className="mt-6">{children}</div>
    </div>
  )
}

export default function Recordatorio({ negocio, nombre, setNombre, cfg, setCfg }) {
  const uid = useId()
  const set = patch => setCfg(c => ({ ...c, ...patch }))

  return (
    <section id="recordatorios" className="rec" aria-labelledby={`${uid}-h`}>
      <div className="rec-stage">
        <div className="rec-output">
          <Salida cfg={cfg} negocio={negocio} />
        </div>
      </div>

      <div className="rec-text">
        <h2 id={`${uid}-h`} className="t-head" data-reveal>Arma tu recordatorio.</h2>
        <p className="t-body soft mt-5 max-w-[44ch]" data-reveal style={{ '--d': '90ms' }}>
          Los pacientes que no llegan casi nunca avisan. WebGuru les escribe antes de cada cita y la agenda se
          actualiza con lo que contesten. Prueba los ajustes: el mensaje cambia con cada uno.
        </p>

        <Bloque titulo="Con el nombre de tu negocio."
          texto="El mensaje sale firmado por ti, desde tu número, no desde una plataforma desconocida.">
          <label htmlFor={`${uid}-n`} className="t-small soft block mb-2">Nombre de tu negocio</label>
          <input id={`${uid}-n`} type="text" value={nombre} maxLength={40} autoComplete="organization"
            onChange={e => setNombre(e.target.value)} placeholder="Clínica Dental Providencia"
            className="field" />
        </Bloque>

        <Bloque titulo="Por el canal donde ya conversan."
          texto="Si el paciente llegó por Instagram, el recordatorio le llega por Instagram.">
          <div className="seg" role="radiogroup" aria-label="Canal del recordatorio">
            {CANALES.map(c => (
              <button key={c.id} type="button" role="radio" aria-checked={cfg.canal === c.id}
                onClick={() => set({ canal: c.id })} className="seg-opt">
                <c.Icon size={16} aria-hidden="true" /> {c.nombre}
              </button>
            ))}
          </div>
        </Bloque>

        <Bloque titulo="Con la anticipación justa."
          texto="Cada rubro tiene la suya: una limpieza se recuerda el día antes, un test drive unas horas antes.">
          <label htmlFor={`${uid}-a`} className="t-small soft block mb-2">
            Enviar {ANTICIPACION[cfg.anticipacion].corto} antes
          </label>
          <input id={`${uid}-a`} type="range" min="0" max="3" step="1" value={cfg.anticipacion}
            onChange={e => set({ anticipacion: Number(e.target.value) })}
            aria-valuetext={`${ANTICIPACION[cfg.anticipacion].corto} antes de la cita`}
            className="range" />
          <div className="range-labels t-small soft" aria-hidden="true">
            {ANTICIPACION.map(a => <span key={a.id}>{a.corto}</span>)}
          </div>
        </Bloque>

        <Bloque titulo="Confirmar con un toque."
          texto="Con botones de respuesta, el paciente confirma o pide otra hora sin escribir, y la agenda lo registra.">
          <Toggle id={`${uid}-b`} checked={cfg.botones} onChange={v => set({ botones: v })} label="Botones de confirmación" />
        </Bloque>

        <Bloque titulo="Y un segundo aviso si no contestan."
          texto="Si no hay respuesta, sale otro mensaje; si tampoco contesta, la hora se libera para la lista de espera.">
          <Toggle id={`${uid}-s`} checked={cfg.segundo} onChange={v => set({ segundo: v })} label="Segundo aviso" />
        </Bloque>
      </div>
    </section>
  )
}

function Toggle({ id, checked, onChange, label }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="toggle">
      <span className="toggle-track" aria-hidden="true"><span className="toggle-thumb" /></span>
      <span className="t-body">{label}</span>
      <span className="t-small soft">{checked ? 'Activado' : 'Desactivado'}</span>
    </button>
  )
}
