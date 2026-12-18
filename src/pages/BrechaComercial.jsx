import { useEffect, useMemo, useState } from 'react'
import { Navbar, Footer, WhatsAppFab } from '../components/Chrome'
import { useSeo, useJsonLd, breadcrumb } from '../hooks/useSeo'

/* Calculadora de la brecha comercial.

   Misma lógica y mismos textos que la versión que Alfredo usa en las
   presentaciones comerciales: cuatro palancas (alcance, conversión, frecuencia
   y permanencia), hoy frente a con WebGuru, proyectadas a 5 años.

   Sin librería de gráficos a propósito: las barras son divs con ancho en %,
   así la página pesa poco y no arrastra recharts. */

export const BRECHA_PATH = '/calculadora'

const C_ALC = '#F2B705'
const C_CON = '#8B4DE0'
const C_RET = '#1E9E6A'
const C_HOY = '#5B6278'
const C_WG = '#9B51E0'

const LEVERS = [
  { k: 'L', c: C_ALC, t: 'Alcance', d: 'Leads de calidad al mes', step: 1, pct: false },
  { k: 'c', c: C_CON, t: 'Conversión', d: 'De cada 100 leads, cuántos compran (%)', step: 1, pct: true },
  { k: 'F', c: C_RET, t: 'Retención: frecuencia', d: 'Compras por cliente al año', step: 0.1, pct: false },
  { k: 'r', c: C_RET, t: 'Retención: permanencia', d: 'Clientes que siguen comprando al año siguiente (%)', step: 1, pct: true },
]

const PRESETS = {
  dental: { label: 'Clínica dental (ejemplo)', T: 180000, h: { L: 120, c: 15, F: 1.5, r: 40 }, w: { L: 140, c: 20, F: 1.8, r: 55 } },
  serv: { label: 'Empresa de servicios (ejemplo)', T: 450000, h: { L: 60, c: 10, F: 1.2, r: 30 }, w: { L: 70, c: 14, F: 1.4, r: 45 } },
}

const KEY = 'wg-brecha-v1'

const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })
const short = (v) => {
  const a = Math.abs(v)
  if (a >= 1e9) return '$' + (v / 1e9).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' mil millones'
  if (a >= 1e6) return '$' + (v / 1e6).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' millones'
  return clp.format(v)
}

const num = (s) => { const v = parseFloat(s); return isFinite(v) && v > 0 ? v : 0 }
const sum = (a) => a.reduce((s, x) => s + x, 0)

function read(vals, side) {
  const o = {}
  for (const l of LEVERS) {
    let v = num(vals[`${side}_${l.k}`])
    if (l.pct) v = Math.min(v, 100) / 100
    o[l.k] = v
  }
  return o
}

function run(p, T) {
  const N = p.L * 12 * p.c
  let A = 0
  const out = []
  for (let y = 0; y < 5; y++) { A = N + p.r * A; out.push(A * p.F * T) }
  return out
}

function presetValues(name) {
  const p = PRESETS[name]
  const o = { T: String(p.T) }
  for (const l of LEVERS) { o[`h_${l.k}`] = String(p.h[l.k]); o[`w_${l.k}`] = String(p.w[l.k]) }
  return o
}

function loadSaved() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!o) return null
    const vals = { T: o.T ?? '' }
    for (const l of LEVERS) { vals[`h_${l.k}`] = o[`h_${l.k}`] ?? ''; vals[`w_${l.k}`] = o[`w_${l.k}`] ?? '' }
    return vals
  } catch { return null }
}

const inputCls = 'w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#0c111e] border border-white/10 text-white ' +
  'focus:outline-none focus:border-wg-blue/60 focus-visible:ring-2 focus-visible:ring-wg-blue/40 tabular-nums'

function Bar({ width, color }) {
  return (
    <div className="h-4 rounded-md transition-[width] duration-300 motion-reduce:transition-none"
      style={{ width: `${width.toFixed(1)}%`, background: color }} />
  )
}

export default function BrechaComercial() {
  useSeo({
    title: 'Calculadora de la brecha comercial | WebGuru',
    description:
      'Estima cuánto vale mejorar el alcance, la conversión y la retención de tu negocio: lo que hoy se escapa al mes, al año y en 5 años, en pesos chilenos.',
    path: BRECHA_PATH,
  })
  useJsonLd(breadcrumb([{ name: 'Calculadora de la brecha comercial', path: BRECHA_PATH }]), 'bc-brecha')

  const [saved] = useState(() => (typeof window !== 'undefined' ? loadSaved() : null))
  const [vals, setVals] = useState(() => saved ?? presetValues('dental'))
  const [preset, setPreset] = useState(saved ? '' : 'dental')

  const set = (key) => (e) => { setPreset(''); setVals((v) => ({ ...v, [key]: e.target.value })) }
  const fill = (name) => { setPreset(name); setVals(presetValues(name)) }

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(vals)) } catch { /* sin almacenamiento */ }
  }, [vals])

  const r = useMemo(() => {
    const T = num(vals.T)
    const h = read(vals, 'h')
    const w = read(vals, 'w')
    const a = run(h, T)
    const b = run(w, T)
    const d1 = b[0] - a[0]
    const d5 = sum(b) - sum(a)
    const max = Math.max(...a, ...b, 1)
    const gains = LEVERS.map((l) => { const m = { ...h, [l.k]: w[l.k] }; return sum(run(m, T)) - sum(a) })
    const gmax = Math.max(...gains.map(Math.abs), 1)
    const rows = a.map((x, i) => ({ x, y: b[i], d: b[i] - x, acc: sum(b.slice(0, i + 1)) - sum(a.slice(0, i + 1)) }))
    return { a, b, d1, d5, max, gains, gmax, rows }
  }, [vals])

  return (
    <>
      <Navbar />

      <main>
        {/* ── Encabezado y resultados ── */}
        <section className="px-6 md:px-12 pt-36 pb-12">
          <div className="max-w-6xl mx-auto">
            <span className="section-label mb-5 block">Calculadora de la brecha comercial</span>
            <h1 className="font-sans font-extrabold tracking-tight mb-6"
              style={{ fontSize: 'clamp(2.1rem, 5.5vw, 3.5rem)', lineHeight: 1.04 }}>
              ¿Cuánto vale <span className="wg-gradient-text font-serif italic font-normal">cerrar la brecha?</span>
            </h1>
            <p className="text-wg-muted text-lg leading-relaxed max-w-2xl">
              Ajusta las cuatro palancas del negocio, hoy y con WebGuru, y mira cuánto cuesta no
              mejorarlas: al mes, al año y en 5 años.
            </p>

            <div className="flex flex-wrap gap-3 mt-8" role="group" aria-label="Casos de ejemplo">
              {Object.entries(PRESETS).map(([k, p]) => (
                <button key={k} type="button" onClick={() => fill(k)} aria-pressed={preset === k}
                  className={`min-h-[44px] px-5 rounded-full text-sm font-semibold border transition-colors ${
                    preset === k ? 'bg-white text-wg-dark border-white' : 'border-white/20 text-white hover:border-wg-blue'}`}>
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 mt-8 sm:grid-cols-3">
              <div className="rounded-3xl p-5 wg-gradient">
                <span className="block text-sm text-white/85">Lo que hoy se escapa al mes</span>
                <b className="block font-extrabold text-white mt-1 tabular-nums"
                  style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.4rem)', lineHeight: 1.1 }}>{short(r.d1 / 12)}</b>
              </div>
              <div className="rounded-3xl p-5 card-surface">
                <span className="block text-sm text-wg-muted">Diferencia en el año 1</span>
                <b className="block font-extrabold text-white mt-1 tabular-nums"
                  style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.4rem)', lineHeight: 1.1 }}>{short(r.d1)}</b>
              </div>
              <div className="rounded-3xl p-5 card-surface">
                <span className="block text-sm text-wg-muted">Diferencia acumulada en 5 años</span>
                <b className="block font-extrabold text-white mt-1 tabular-nums"
                  style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.4rem)', lineHeight: 1.1 }}>{short(r.d5)}</b>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 md:px-12 pb-24">
          <div className="max-w-6xl mx-auto">
            <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
              {/* ── Entradas ── */}
              <div className="card-surface rounded-4xl p-6">
                <h2 className="text-2xl font-extrabold tracking-tight mb-1">Tus números</h2>
                <p className="text-wg-muted text-sm mb-5">Escribe los del negocio. Si no los sabes, parte de un ejemplo.</p>

                <div className="grid grid-cols-2 gap-3 items-center mb-5">
                  <label htmlFor="brecha-T" className="font-semibold text-sm">Ticket promedio por compra (CLP)</label>
                  <input id="brecha-T" type="number" inputMode="numeric" min="0" step="1000"
                    value={vals.T} onChange={set('T')} className={inputCls} />
                </div>

                {LEVERS.map((l) => (
                  <div key={l.k} className="mt-4 py-2 pl-4" style={{ borderLeft: `6px solid ${l.c}` }}>
                    <h3 className="text-lg font-bold">{l.t}</h3>
                    <p className="text-wg-muted text-sm mb-2">{l.d}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {['h', 'w'].map((side) => (
                        <div key={side}>
                          <small className="block text-xs text-wg-muted mb-1">{side === 'h' ? 'Hoy' : 'Con WebGuru'}</small>
                          <input type="number" inputMode="decimal" min="0" step={l.step}
                            aria-label={`${l.d}, ${side === 'h' ? 'hoy' : 'con WebGuru'}`}
                            value={vals[`${side}_${l.k}`]} onChange={set(`${side}_${l.k}`)} className={inputCls} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 content-start">
                {/* ── Ingresos por año ── */}
                <div className="card-surface rounded-4xl p-6">
                  <h2 className="text-2xl font-extrabold tracking-tight mb-1">Ingresos por año</h2>
                  <p className="text-wg-muted text-sm mb-4">Hoy frente a con WebGuru, antes de costos.</p>
                  <div className="flex gap-4 flex-wrap text-sm text-wg-muted mb-2">
                    <span><i className="inline-block w-3 h-3 rounded-sm mr-1.5 align-[-1px]" style={{ background: C_HOY }} />Hoy</span>
                    <span><i className="inline-block w-3 h-3 rounded-sm mr-1.5 align-[-1px]" style={{ background: C_WG }} />Con WebGuru</span>
                  </div>
                  {r.a.map((x, i) => (
                    <div key={i} className="grid grid-cols-[4.5em_minmax(0,1fr)] gap-3 items-center my-2">
                      <span className="text-sm text-wg-muted">Año {i + 1}</span>
                      <div>
                        <Bar width={(x / r.max) * 100} color={C_HOY} />
                        <div className="mt-1"><Bar width={(r.b[i] / r.max) * 100} color={C_WG} /></div>
                        <div className="text-xs text-wg-muted mt-1 tabular-nums">{short(x)} → {short(r.b[i])}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ── Peso de cada palanca ── */}
                <div className="card-surface rounded-4xl p-6">
                  <h2 className="text-2xl font-extrabold tracking-tight mb-1">¿Qué palanca pesa más?</h2>
                  <p className="text-wg-muted text-sm mb-4">Lo que suman los 5 años si mejoras solo esa palanca y el resto queda como hoy.</p>
                  {LEVERS.map((l, i) => (
                    <div key={l.k} className="grid grid-cols-2 sm:grid-cols-[9em_minmax(0,1fr)_8.5em] gap-3 items-center my-3">
                      <span className="text-sm">{l.t}</span>
                      <div className="col-span-2 sm:col-span-1 order-3 sm:order-none">
                        <Bar width={(Math.max(r.gains[i], 0) / r.gmax) * 100} color={l.c} />
                      </div>
                      <span className="text-right font-semibold text-sm tabular-nums">{short(r.gains[i])}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Caso de negocio ── */}
            <div className="card-surface rounded-4xl p-6 mt-6">
              <h2 className="text-2xl font-extrabold tracking-tight mb-1">Caso de negocio a 5 años</h2>
              <p className="text-wg-muted text-sm mb-4">Ingresos estimados en pesos chilenos.</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm md:text-[15px] tabular-nums">
                  <thead>
                    <tr className="text-wg-muted text-xs font-semibold">
                      {['Año', 'Hoy', 'Con WebGuru', 'Diferencia', 'Diferencia acumulada'].map((t, i) => (
                        <th key={t} className={`py-2.5 px-2 border-b border-white/10 ${i === 0 ? 'text-left' : 'text-right'}`}>{t}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.rows.map((row, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-2 border-b border-white/10 text-left">Año {i + 1}</td>
                        <td className="py-2.5 px-2 border-b border-white/10 text-right">{clp.format(row.x)}</td>
                        <td className="py-2.5 px-2 border-b border-white/10 text-right">{clp.format(row.y)}</td>
                        <td className="py-2.5 px-2 border-b border-white/10 text-right font-bold text-[#C9A8F5]">{clp.format(row.d)}</td>
                        <td className="py-2.5 px-2 border-b border-white/10 text-right">{clp.format(row.acc)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="py-2.5 px-2 text-left">Total</td>
                      <td className="py-2.5 px-2 text-right">{clp.format(sum(r.a))}</td>
                      <td className="py-2.5 px-2 text-right">{clp.format(sum(r.b))}</td>
                      <td className="py-2.5 px-2 text-right text-[#C9A8F5]">{clp.format(r.d5)}</td>
                      <td className="py-2.5 px-2" />
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-wg-muted text-sm mt-4">
                Es una estimación con cifras de ejemplo o las que escribas, antes de costos, impuestos y
                límites de capacidad de atención. No es una promesa de resultados.
              </p>
              <details className="mt-4 text-sm text-wg-muted">
                <summary className="cursor-pointer font-semibold text-white min-h-[44px] flex items-center">Cómo se calcula</summary>
                <div className="space-y-2 pb-2">
                  <p>Clientes nuevos al año = leads de calidad al mes × 12 × conversión.</p>
                  <p>Clientes activos en el año = clientes nuevos del año + clientes activos del año anterior × % que sigue comprando.</p>
                  <p>Ingresos del año = clientes activos × compras por cliente al año × ticket promedio.</p>
                  <p>Lo que se escapa al mes = (ingresos del año 1 con WebGuru − ingresos del año 1 hoy) ÷ 12.</p>
                </div>
              </details>
            </div>

            <p className="text-wg-muted text-sm mt-8 max-w-3xl">
              Alcance: leads de calidad, porque pescamos donde está el cliente que buscas. Conversión: cuántos de
              esos leads compran. Retención: cuántas veces vuelve a comprar y cuántos siguen contigo.
            </p>

          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFab />
    </>
  )
}
