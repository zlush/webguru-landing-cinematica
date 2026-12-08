/* ──────────────────────────────────────────
   PRUEBA — logos y testimonios
   Los logos son de clientes reales (public/logos). Van siete, los que se leen
   bien en un solo color, quietos y a una misma altura óptica.

   Los testimonios llegan como llegan las palabras dentro del producto: como
   un comentario y sus respuestas. Los textos son los reales; el comentario
   grande es un extracto (sus dos primeras frases completas) porque una cita a
   ese tamaño no debe pasar de unas 25 palabras. No llevan fecha porque no la
   tenemos registrada: en su lugar va la ciudad.
────────────────────────────────────────── */

// [archivo, nombre, ancho relativo]: los isotipos compactos van un poco más altos.
const LOGOS = [
  [18, 'CIEO, Centro Integral de Especialidades Odontológicas', 'is-wide'],
  [3, 'Dentyart', ''],
  [15, 'Clínica Dental ZOE', 'is-wide'],
  [16, 'Clínica Baquio', ''],
  [14, 'Clínica Jesed Salud', ''],
  [4, 'Odonthos Clínica Dental', ''],
  [12, 'Arxia', ''],
]

export function Logos() {
  return (
    <section className="wrap logos" aria-labelledby="logos-h">
      <h2 id="logos-h" className="t-body ink logos-intro" data-reveal>Ya trabajan con WebGuru</h2>
      <ul className="logos-row">
        {LOGOS.map(([n, nombre, cls], i) => (
          <li key={n} data-reveal="fila" style={{ '--d': `${i * 70}ms` }}>
            <img src={`/logos/${n}.webp`} alt={nombre} loading="lazy" decoding="async"
              width="213" height="120" className={`logo ${cls}`} />
          </li>
        ))}
      </ul>
    </section>
  )
}

const PRINCIPAL = {
  ini: 'EM', nombre: 'Edixon Monsalve', donde: 'CIEO Dental · Santiago, Chile',
  texto: 'WebGuru es el aliado perfecto para una clínica que busca crecimiento sostenible. La IA aplicada al CRM ha pensado en todo.',
}
const RESPUESTAS = [
  {
    ini: 'GR', nombre: 'Gunther Rochefort', donde: 'Clínica Rochefort · Santiago, Chile',
    texto: 'Desde que comencé a usar WebGuru, he podido automatizar muchos procesos e implementar un asistente virtual con IA, lo que me da más tiempo para concentrarme en mi negocio. Lo mejor es que todo es 100% personalizable.',
  },
  {
    ini: 'LM', nombre: 'Liliana Martínez', donde: 'Dentyart · Bogotá, Colombia',
    texto: 'Este es el momento para subirse al bus de la innovación. Mis hijos quedaron asombrados con el asistente virtual: hablaron en coreano, alemán e inglés y no podían creer lo avanzado que estaba. Herramienta increíble.',
  },
  {
    ini: 'LS', nombre: 'Luis Salvador Martínez', donde: 'QRO Dental Co · Querétaro, México',
    texto: 'WebGuru es fácil de usar para crear sitios web, incluso sin experiencia previa. El soporte al cliente es excelente y siempre están dispuestos a ayudar. ¡Lo recomiendo al 100%!',
  },
]

function Comentario({ c, grande }) {
  return (
    <article data-ui className={`ui ui-comment ${grande ? 'is-big' : ''}`}>
      <div className="ui-comment-head">
        <span className="ui-disc">{c.ini}</span>
        <p><span className="ui-strong">{c.nombre}</span> <span className="ui-meta">{c.donde}</span></p>
      </div>
      <blockquote className="ui-comment-body">{c.texto}</blockquote>
      <p className="ui-meta ui-comment-foot">Calificó 5 de 5</p>
    </article>
  )
}

export function Testimonios() {
  return (
    <section id="testimonios" className="wrap sec" aria-labelledby="testimonios-h">
      <div className="grid-12">
        <h2 id="testimonios-h" className="t-lead soft thread-h" data-reveal>Lo que cuentan nuestros clientes</h2>
        <div className="thread-main" data-reveal style={{ '--d': '90ms' }}>
          <Comentario c={PRINCIPAL} grande />
        </div>
        <div className="thread-replies">
          {RESPUESTAS.map((c, i) => (
            <div key={c.nombre} data-reveal style={{ '--d': `${180 + i * 90}ms` }}>
              <Comentario c={c} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
