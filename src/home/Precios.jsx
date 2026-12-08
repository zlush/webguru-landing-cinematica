import { Link } from 'react-router-dom'
import { waHref } from '../lib/site'

/* ──────────────────────────────────────────
   PRECIOS — «Plans as a large table»
   Los precios no se publican a propósito: varían según el alcance de cada
   cliente. Lo que sí se explicita es por qué no están y qué los determina;
   sin esa explicación, una tabla sin números se lee como un dato faltante y
   el visitante asume «es caro».

   Las celdas responden con palabras, nunca con ticks. El plan recomendado se
   marca solo con su columna completa en el tono del acento.
────────────────────────────────────────── */

const PLANES = [
  { nombre: 'Esencial', sub: 'Para empezar', cta: 'Pedir cotización', msg: 'Hola, quiero cotizar el plan Esencial de WebGuru' },
  { nombre: 'Rendimiento', sub: 'Para escalar', cta: 'Agenda una demo', msg: 'Hola, quiero una demo del plan Rendimiento de WebGuru', destacado: true },
  { nombre: 'Enterprise', sub: 'A medida', cta: 'Hablemos', msg: 'Hola, quiero conversar el plan Enterprise de WebGuru' },
]

const FILAS = [
  ['Para quién', ['Negocios que arrancan con automatización', 'Negocios que quieren escalar', 'Equipos y franquicias']],
  ['Bandeja omnicanal', ['Incluida', 'Incluida', 'Incluida']],
  ['Asistente IA', ['Básico', 'Avanzado', 'Avanzado']],
  ['Recordatorios de citas', ['Incluidos', 'Incluidos', 'Incluidos']],
  ['Email marketing', ['No incluido', 'Incluido', 'Incluido']],
  ['Gestión de Ads', ['No incluida', 'Incluida', 'Incluida']],
  ['Automatizaciones a medida', ['No incluidas', 'No incluidas', 'Incluidas']],
  ['API e integraciones', ['No incluidas', 'No incluidas', 'Incluidas']],
  ['Contactos', ['Hasta 500', 'Hasta 5.000', 'Ilimitados']],
  ['Soporte', ['Por correo', 'Prioritario', 'Onboarding dedicado y SLA']],
]

export default function Precios() {
  return (
    <section id="precios" className="wrap sec">
      {/* Escritorio y tablet: la tabla. */}
      <div className="price-table-wrap" data-reveal>
        <table className="price-table">
          <caption className="sr-only">Comparación de los planes de WebGuru</caption>
          <thead>
            <tr>
              <th scope="col" className="price-corner">
                <h2 className="t-head">Elige tu plan.</h2>
              </th>
              {PLANES.map(p => (
                <th key={p.nombre} scope="col" className={p.destacado ? 'is-pick' : ''}>
                  <span className="price-name">{p.nombre}</span>
                  <span className="price-sub">{p.sub}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FILAS.map(([que, valores]) => (
              <tr key={que}>
                <th scope="row">{que}</th>
                {valores.map((v, i) => <td key={i} className={PLANES[i].destacado ? 'is-pick' : ''}>{v}</td>)}
              </tr>
            ))}
            <tr className="price-actions">
              <td />
              {PLANES.map(p => (
                <td key={p.nombre} className={p.destacado ? 'is-pick' : ''}>
                  <a href={waHref(p.msg)} target="_blank" rel="noopener noreferrer"
                    className={`btn w-full justify-center ${p.destacado ? 'btn-dark' : 'btn-primary'}`}>
                    {p.cta}
                  </a>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Teléfono: cada plan en su bloque. */}
      <div className="price-blocks">
        {/* Solo uno de los dos títulos se muestra a la vez (el otro está en
            display:none), así que ninguno se lee dos veces. */}
        <h2 className="t-head">Elige tu plan.</h2>
        {PLANES.map((p, i) => (
          <div key={p.nombre} className={`price-block ${p.destacado ? 'is-pick' : ''}`} data-reveal>
            <p className="price-name">{p.nombre}</p>
            <p className="price-sub">{p.sub}</p>
            <dl className="mt-6">
              {FILAS.map(([que, valores]) => (
                <div key={que} className="price-pair">
                  <dt>{que}</dt>
                  <dd>{valores[i]}</dd>
                </div>
              ))}
            </dl>
            <a href={waHref(p.msg)} target="_blank" rel="noopener noreferrer"
              className={`btn w-full justify-center mt-6 ${p.destacado ? 'btn-dark' : 'btn-primary'}`}>
              {p.cta}
            </a>
          </div>
        ))}
      </div>

      <div className="price-notes">
        <p className="t-body ink" data-reveal>
          Ningún plan tiene precio de lista. Depende de cuántos canales conectes, del volumen de contactos y
          conversaciones, de las integraciones y de cuántas automatizaciones a medida necesites. En la demo de
          30 minutos sale el número exacto, sin permanencia y sin costo de salida.
        </p>
        <p className="t-body soft" data-reveal style={{ '--d': '90ms' }}>
          ¿Cuánto te cuesta una hora vacía? Pon tus leads, tu ticket promedio y tu tasa de conversión, y mira qué
          pasa con tu margen si respondes más rápido y pierdes menos citas.{' '}
          <Link to="/calculadora" className="link ink">Abrir la calculadora</Link>
        </p>
      </div>
    </section>
  )
}
