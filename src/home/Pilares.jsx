import { useEffect, useId, useRef, useState } from 'react'

/* ──────────────────────────────────────────
   PILARES — «Drag through the stages»
   Dos campos planos y un control que maneja los dos. A la izquierda, la etapa
   como frase; a la derecha, el video del gurú, que es material propio de la
   marca: en cada etapa le aparece en las manos el ícono del pilar.

   Antes este video avanzaba con el scroll en una sección de 200vh. Ahora lo
   mueve el visitante con un control deslizante (o las flechas del teclado):
   nada depende del scroll y se puede volver atrás a voluntad.

   Los cortes salen del propio video (5,08 s): el ícono de Alcance aparece
   cerca del 30%, el de Conversión del 55% y el de Retención del 85%.
────────────────────────────────────────── */

const SRC = '/pillars-scrub.mp4'
const POSTER = '/pillars-scrub-poster.webp'

const ETAPAS = [
  {
    nombre: 'Alcance', en: 30,
    frase: 'Primero, más gente te encuentra.',
    detalle: 'Sitios web y landing pages, campañas en Meta y Google, correo masivo y SEO, conectados a la misma bandeja.',
  },
  {
    nombre: 'Conversión', en: 58,
    frase: 'Luego, cada contacto avanza.',
    detalle: 'El asistente IA contesta, califica y agenda; las automatizaciones hacen el seguimiento y el CRM muestra en qué etapa va cada uno.',
  },
  {
    nombre: 'Retención', en: 90,
    frase: 'Después, vuelven solos.',
    detalle: 'Recordatorios de citas y tratamientos, reactivación de clientes dormidos, pedidos de reseña y un panel con lo que pasó cada semana.',
  },
]

const etapaDe = v => (v < 45 ? 0 : v < 75 ? 1 : 2)

export default function Pilares() {
  const uid = useId()
  const box = useRef(null)
  const video = useRef(null)
  // Sin IntersectionObserver (navegadores muy viejos) se carga de una.
  const [cargar, setCargar] = useState(() => typeof window !== 'undefined' && !('IntersectionObserver' in window))
  const [valor, setValor] = useState(ETAPAS[0].en)
  const etapa = etapaDe(valor)
  const pendiente = useRef(null)
  const buscando = useRef(false)

  // El video (540 KB) se pide recién cuando la sección está cerca.
  useEffect(() => {
    const el = box.current
    if (!el || cargar) return
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setCargar(true) }, { rootMargin: '100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [cargar])

  /* Una sola búsqueda en vuelo a la vez: si llegan valores mientras el video
     busca, se guarda el último y se aplica en `seeked`. Así arrastrar rápido
     no deja cuadros pegados. */
  useEffect(() => {
    const v = video.current
    if (!v || !cargar) return
    const ir = () => {
      if (!v.duration) return
      const t = (valor / 100) * v.duration
      if (buscando.current) { pendiente.current = t; return }
      buscando.current = true
      v.currentTime = t
    }
    const onSeeked = () => {
      buscando.current = false
      if (pendiente.current !== null) { const t = pendiente.current; pendiente.current = null; buscando.current = true; v.currentTime = t }
    }
    v.addEventListener('seeked', onSeeked)
    if (v.readyState >= 1) ir()
    else v.addEventListener('loadedmetadata', ir, { once: true })
    return () => v.removeEventListener('seeked', onSeeked)
  }, [valor, cargar])

  // Flechas: saltan de etapa en etapa en vez de avanzar de a un punto.
  const onKey = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1
    const n = Math.min(2, Math.max(0, etapa + dir))
    setValor(ETAPAS[n].en)
  }

  const e = ETAPAS[etapa]

  return (
    <section ref={box} className="pil" aria-labelledby={`${uid}-h`}>
      <div className="pil-left">
        <h2 id={`${uid}-h`} className="t-display pil-frase" aria-live="polite">
          <span key={etapa} className="pil-swap">{e.frase}</span>
        </h2>
        <p key={`d${etapa}`} className="t-body ink pil-detalle pil-swap">{e.detalle}</p>
      </div>

      <div className="pil-right">
        <video
          ref={video}
          src={cargar ? SRC : undefined}
          poster={POSTER}
          preload={cargar ? 'auto' : 'none'}
          muted playsInline disablePictureInPicture
          width="720" height="720"
          aria-label={`El gurú de WebGuru mostrando el pilar ${e.nombre}`}
          className="pil-video"
        />
      </div>

      <div className="pil-control">
        <label htmlFor={`${uid}-r`} className="sr-only">Etapa: {e.nombre}</label>
        {/* El tramo recorrido, en tinta clara: Chrome no pinta el progreso de un
            range, así que va como un elemento debajo del control. */}
        <span className="pil-fill" style={{ width: `${valor}%` }} aria-hidden="true" />
        <input
          id={`${uid}-r`}
          type="range" min="0" max="100" step="1" value={valor}
          onChange={ev => setValor(Number(ev.target.value))}
          onKeyDown={onKey}
          aria-valuetext={e.nombre}
          className="range range-big"
        />
        <div className="pil-stops">
          {ETAPAS.map((s, i) => (
            <button key={s.nombre} type="button" onClick={() => setValor(s.en)}
              className={`t-body ${i === etapa ? 'ink' : 'soft'}`}
              /* El corrimiento proporcional (−30%, −58%, −90%) deja cada rótulo
                 bajo su marca sin que el último se salga por el borde. */
              style={{ left: `${s.en}%`, transform: `translateX(-${s.en}%)` }}>
              {s.nombre}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
