import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'

/* ──────────────────────────────────────────
   HERO — «Sentence split by a frame»
   La frase de la marca partida en dos y, entre las mitades, una tira vertical
   de fragmentos del producto que avanza con el scroll: el mensaje que llega,
   la cita que queda en la agenda y el recordatorio confirmado. Es la historia
   de un solo paciente contada por la propia interfaz.

   Lo vivo: el primer fragmento usa la hora real del visitante. El mensaje
   llega «ahora» y el pie dice cuánto falta para que abra la recepción, o que
   está abierta y el asistente contestó primero.

   Sin entrada animada, a propósito: el HTML viene prerenderizado y animar lo
   que está sobre el pliegue llevó el LCP a 10,4 s. Lo único que se mueve es la
   tira, y solo cuando el visitante hace scroll.
────────────────────────────────────────── */

const pad = n => String(n).padStart(2, '0')
const hhmm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/* Horario de ejemplo de una recepción: lunes a viernes, 9:00 a 19:00. */
const ABRE = 9, CIERRA = 19
function estadoRecepcion(now) {
  const dia = now.getDay()           // 0 domingo … 6 sábado
  const habil = dia >= 1 && dia <= 5
  const h = now.getHours() + now.getMinutes() / 60
  if (habil && h >= ABRE && h < CIERRA) return { abierta: true }
  const abre = new Date(now)
  abre.setHours(ABRE, 0, 0, 0)
  if (!(habil && h < ABRE)) abre.setDate(abre.getDate() + 1)
  while (abre.getDay() === 0 || abre.getDay() === 6) abre.setDate(abre.getDate() + 1)
  const min = Math.round((abre - now) / 60000)
  const horas = Math.floor(min / 60), resto = min % 60
  return { abierta: false, falta: horas ? `${horas} h ${resto} min` : `${resto} min` }
}

/* El próximo jueves (o el de la semana siguiente si hoy ya es jueves o
   viernes): es el día que el asistente ofrece en la conversación. */
function proximoJueves(now) {
  const d = new Date(now)
  const delta = (4 - d.getDay() + 7) % 7 || 7
  d.setDate(d.getDate() + delta)
  return d
}
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

function useAhora() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000)
    return () => clearInterval(t)
  }, [])
  return now
}

function Disco({ children }) {
  return <span className="ui-disc" aria-hidden="true">{children}</span>
}

/* Fragmento 1: la conversación que llega a la hora del visitante. */
function Conversacion({ now, negocio }) {
  const t = hhmm(now)
  const r = estadoRecepcion(now)
  return (
    <div data-ui className="ui ui-frame">
      <div className="ui-head">
        <Disco>CR</Disco>
        <div className="min-w-0">
          <p className="ui-strong">Camila Rojas</p>
          <p className="ui-meta">WhatsApp · escribió a las <span className="num">{t}</span></p>
        </div>
      </div>
      <div className="ui-body">
        <p className="ui-in">Hola, ¿tienen hora para una limpieza esta semana?<span className="ui-time num">{t}</span></p>
        <p className="ui-out">Hola Camila, soy el asistente de {negocio}. Tengo jueves a las 10:30 o viernes a las 16:00. ¿Cuál te acomoda?<span className="ui-time num">{t}</span></p>
        <p className="ui-in">El jueves, por favor.<span className="ui-time num">{t}</span></p>
        <p className="ui-out">Listo, quedaste el jueves a las 10:30. El día antes te escribo para confirmar.<span className="ui-time num">{t}</span></p>
        <p className="ui-note">
          {r.abierta
            ? 'Contestó el asistente en 4 segundos, mientras tu recepción atendía a otro paciente.'
            : `Contestó el asistente en 4 segundos. Tu recepción abre en ${r.falta}.`}
        </p>
      </div>
    </div>
  )
}

/* Fragmento 2: la agenda de ese jueves con la hora recién tomada. */
function Agenda({ now }) {
  const j = proximoJueves(now)
  const filas = [
    ['09:00', 'Ocupado', 'Evaluación · Jorge T.'],
    ['09:30', 'Ocupado', 'Control · Martín S.'],
    ['10:00', 'Libre', ''],
    ['10:30', 'Nueva', 'Limpieza · Camila Rojas'],
    ['11:00', 'Ocupado', 'Ortodoncia · Paula V.'],
    ['11:30', 'Libre', ''],
    ['12:00', 'Ocupado', 'Blanqueamiento · Inés M.'],
  ]
  return (
    <div data-ui className="ui ui-frame">
      <div className="ui-head">
        <div className="min-w-0">
          <p className="ui-strong">Agenda · {DIAS[j.getDay()]} {j.getDate()} de {MESES[j.getMonth()]}</p>
          <p className="ui-meta">Sillón 2 · Dra. Fernández</p>
        </div>
      </div>
      <ul className="ui-slots">
        {filas.map(([h, estado, quien]) => (
          <li key={h} className={estado === 'Nueva' ? 'is-new' : estado === 'Libre' ? 'is-free' : ''}>
            <span className="num">{h}</span>
            <span className="min-w-0 truncate">{quien || 'Disponible'}</span>
            {estado === 'Nueva' && <span className="ui-pill">Agendó el asistente</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Fragmento 3: el recordatorio del día anterior, ya confirmado. */
function Recordatorio({ negocio }) {
  return (
    <div data-ui className="ui ui-frame">
      <div className="ui-head">
        <Disco>CR</Disco>
        <div className="min-w-0">
          <p className="ui-strong">Camila Rojas</p>
          <p className="ui-meta">WhatsApp · recordatorio del miércoles</p>
        </div>
      </div>
      <div className="ui-body">
        <p className="ui-out">Hola Camila, te recordamos tu limpieza mañana jueves a las 10:30 en {negocio}. ¿Nos confirmas?<span className="ui-time num">10:30</span></p>
        <p className="ui-in">Confirmo, ahí estaré.<span className="ui-time num">10:41</span></p>
        <p className="ui-out">Gracias, Camila. Te esperamos el jueves.<span className="ui-time num">10:41</span></p>
        <p className="ui-note"><span className="ui-pill is-ok">Confirmada</span> La agenda se actualizó sola.</p>
      </div>
    </div>
  )
}

export default function Hero({ negocio }) {
  const now = useAhora()
  const wrap = useRef(null)
  const [paso, setPaso] = useState(0)

  /* El paso sale del avance del scroll dentro de la sección (200svh): un paso
     cada tercio de pantalla, así el título no queda más de dos pantallas. La tira se mueve con transform; el texto no se mueve. */
  useEffect(() => {
    const el = wrap.current
    let raf = 0
    const update = () => {
      raf = 0
      const total = el.offsetHeight - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)) : 0
      const n = Math.min(2, Math.floor(p * 3))
      setPaso(prev => (prev === n ? prev : n))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const frames = [
    <Conversacion key="c" now={now} negocio={negocio} />,
    <Agenda key="a" now={now} />,
    <Recordatorio key="r" negocio={negocio} />,
  ]

  return (
    <section ref={wrap} className="hero" aria-label="Presentación">
      <div className="hero-stage">
        <h1 className="hero-title t-display">
          <span className="hero-a">Vende más</span>{' '}
          <span className="hero-gap" aria-hidden="true" />
          <span className="hero-b">con menos esfuerzo.</span>
        </h1>

        <div className="hero-window">
          <div className="hero-reel" style={{ '--paso': paso }}>
            {frames.map((f, i) => (
              <div key={i} className="hero-frame" aria-hidden={i !== paso}>{f}</div>
            ))}
          </div>
        </div>

        <div className="hero-foot">
          <p className="t-body ink">
            WebGuru contesta el WhatsApp, Instagram y correo de tu negocio con IA, de día y de noche,
            y agenda cada cita en tu calendario.
          </p>
          <a href="#contacto" className="btn btn-primary mt-5">
            Agenda tu demo gratis <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
