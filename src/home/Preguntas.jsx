import { useId, useState } from 'react'
import { FAQS } from '../content/faqs'

/* ──────────────────────────────────────────
   PREGUNTAS — «Question index, one answer»
   Las preguntas a la izquierda y una sola respuesta a la derecha, que es el
   texto grande. La selección sigue al hover, al clic y al foco del teclado.
   En el teléfono no hay panel: cada respuesta se abre bajo su pregunta.

   Las preguntas viven en src/content/faqs.js, que también alimenta el JSON-LD
   FAQPage de App: la página y lo que lee Google nunca se separan.
────────────────────────────────────────── */

export default function Preguntas() {
  const uid = useId()
  const [sel, setSel] = useState(0)     // escritorio: la respuesta del panel
  const [open, setOpen] = useState(-1)  // teléfono: el acordeón

  return (
    <section className="wrap sec" aria-labelledby={`${uid}-h`}>
      <div className="grid-12 faq">
        <div className="faq-list">
          <h2 id={`${uid}-h`} className="faq-title soft" data-reveal>Preguntas frecuentes</h2>
          <ul>
            {FAQS.map((f, i) => (
              <li key={f.q} data-reveal="fila" style={{ '--d': `${i * 60}ms` }}>
                <button
                  type="button"
                  className={`faq-q ${sel === i ? 'is-sel' : ''} ${open === i ? 'is-open' : ''}`}
                  aria-expanded={open === i}
                  aria-controls={`${uid}-a${i}`}
                  onMouseEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  onClick={() => { setSel(i); setOpen(o => (o === i ? -1 : i)) }}
                >
                  <span className="faq-dot" aria-hidden="true" />
                  <span>{f.q}</span>
                </button>
                {/* Respuesta en línea: solo se ve en el teléfono. */}
                <p id={`${uid}-a${i}`} className="faq-inline t-body soft" hidden={open !== i}>{f.a}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="faq-pane" aria-live="polite">
          <p key={sel} className="t-lead ink faq-answer">{FAQS[sel].a}</p>
        </div>
      </div>
    </section>
  )
}
