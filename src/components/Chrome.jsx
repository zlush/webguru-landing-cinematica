import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { CONTACT, waHref, NAV_LINKS, NAV_ROUTES, NICHE_ROUTES, APP_URL } from '../lib/site'

/* Shared site chrome: navbar, footer and the floating WhatsApp button.
   Lives outside App.jsx so the standalone pages can reuse it without pulling
   the whole landing page in. */

/* Desplegable de rubros (escritorio).

   Abre por clic y no por hover: en una barra el hover dispara el panel al pasar
   de largo hacia el CTA, y además el hover no existe en táctil. El clic
   funciona igual en los tres casos. */
function NicheMenu({ pathname }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const active = NICHE_ROUTES.some(n => pathname.startsWith(n.to))

  /* El panel se cierra al navegar por remontaje: quien lo usa le pasa
     key={pathname}. Hacerlo con un setOpen(false) dentro de un efecto
     encadenaba un render extra en cada cambio de ruta. */

  useEffect(() => {
    if (!open) return
    const onDown = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`inline-flex items-center gap-1 text-[15px] transition-colors
          ${active || open ? 'text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
      >
        Rubros
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* El panel sí flota sobre la página: es el único lugar del sitio con
          sombra, porque es lo único que de verdad está encima de algo. */}
      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-5 w-80 rounded-[var(--radius)] p-2 z-50
                        bg-[var(--raised)] shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          {NICHE_ROUTES.map(n => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block rounded-[var(--radius)] px-3 py-3 hover:bg-[var(--field)] transition-colors"
            >
              <span className="block text-[15px] text-[var(--ink)]">{n.label}</span>
              <span className="block t-small text-[var(--muted)] mt-0.5">{n.desc}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

/* ──────────────────────────────────────────
   NAVBAR
   Una barra simple: logo, cuatro enlaces y una sola acción. Fondo sólido del
   color de la página, sin píldora flotante, sin vidrio y sin borde: se separa
   del contenido por estar fija, no por una línea.
────────────────────────────────────────── */
export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const onHome = pathname === '/'

  // In-page anchors only resolve on the landing page. Everywhere else they have
  // to navigate home first, so the browser can then jump to the hash.
  const anchor = id => (onHome ? `#${id}` : `/#${id}`)

  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    window.addEventListener('scroll', close, { passive: true })
    return () => window.removeEventListener('scroll', close)
  }, [menuOpen])

  const link = 'text-[15px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors'

  /* La columna de la barra sigue a la de la página. La portada usa la grilla
     nueva (.wrap, márgenes de 16 a 32px); las páginas interiores todavía usan
     la columna anterior (max-w-6xl dentro de px-6 md:px-12), y con .wrap el
     logo les quedaba hasta 224px a la izquierda del título. Cuando esas páginas
     se rehagan con la grilla nueva, esto vuelve a ser .wrap en todas. */
  const col = onHome ? 'wrap' : 'w-full max-w-6xl mx-auto'
  const pad = onHome ? '' : 'px-6 md:px-12'

  return (
    <header className={`fixed inset-x-0 top-0 z-50 bg-[var(--bg)] ${pad}`}>
      <nav className={`${col} flex items-center h-16 gap-8`} aria-label="Principal">
        <Link to="/" aria-label="WebGuru, ir al inicio" className="shrink-0">
          <img src="/webguru-logo-dark.webp" alt="WebGuru" width="305" height="120" className="h-8 w-auto" />
        </Link>

        <div className="hidden lg:flex items-center gap-7 ml-auto">
          {NAV_LINKS.map(([l, id]) => <a key={l} href={anchor(id)} className={link}>{l}</a>)}
          <NicheMenu key={pathname} pathname={pathname} />
          {NAV_ROUTES.map(([l, to]) => <Link key={l} to={to} className={link}>{l}</Link>)}
          {/* «Acceder» es para clientes actuales y «Agenda demo» para
              prospectos: dos públicos, por eso el login es texto y no otro
              botón que compita con la acción principal. */}
          <a href={APP_URL} className={link}>Acceder</a>
          <a href={waHref('Quiero saber más de WebGuru')} target="_blank" rel="noopener noreferrer"
            className="btn btn-primary min-h-[40px] py-2 px-4 text-[15px]">
            Agenda una demo
          </a>
        </div>

        <button
          className="lg:hidden ml-auto -mr-2 grid place-items-center min-w-[44px] min-h-[44px] text-[var(--ink)]"
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Menú móvil. 80vh y overflow-y-auto: con un alto fijo se recortaba el
          botón «Agenda demo» en pantallas bajas. */}
      {menuOpen && (
        <div className={`lg:hidden ${col} max-h-[80vh] overflow-y-auto pb-6`}>
          <div className="flex flex-col gap-1 pt-2">
            {NAV_LINKS.map(([l, id]) => (
              <a key={l} href={anchor(id)} onClick={() => setMenuOpen(false)} className="t-lead py-2">{l}</a>
            ))}
            {NAV_ROUTES.map(([l, to]) => (
              <Link key={l} to={to} onClick={() => setMenuOpen(false)} className="t-lead py-2">{l}</Link>
            ))}
          </div>
          {/* Los rubros van desplegados y no en otro acordeón: son pocos, y un
              segundo toque para llegar a una página comercial es fricción. */}
          <p className="t-small text-[var(--faint)] mt-5 mb-1">Rubros</p>
          {NICHE_ROUTES.map(n => (
            <Link key={n.to} to={n.to} onClick={() => setMenuOpen(false)} className="block t-body py-2">
              {n.label}
            </Link>
          ))}
          <div className="flex flex-col gap-3 mt-6">
            <a href={APP_URL} onClick={() => setMenuOpen(false)} className="btn btn-outline justify-center">
              Acceder a mi cuenta
            </a>
            <a href={waHref('Quiero saber más de WebGuru')} target="_blank" rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)} className="btn btn-primary justify-center">
              Agenda una demo
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

/* ──────────────────────────────────────────
   FOOTER
   Invierte fondo y tinta y ocupa una pantalla: cuatro columnas arriba, el
   nombre a todo lo ancho abajo. Con `reveal` queda fijo al fondo y la última
   sección se desliza hacia arriba para destaparlo; solo la portada lo pide,
   porque necesita que el contenido de encima tenga fondo y z-index propios.
────────────────────────────────────────── */
export function Footer({ reveal = false }) {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const anchor = id => (onHome ? `#${id}` : `/#${id}`)

  const plataforma = [
    ['Bandeja omnicanal', anchor('plataforma')],
    ['Asistente IA 24/7', anchor('plataforma')],
    ['Recordatorios de citas', anchor('recordatorios')],
    ['Precios', anchor('precios')],
    ['Calculadora de rentabilidad', '/calculadora'],
  ]
  const rubros = NICHE_ROUTES.map(n => [n.label, n.to])
  const empresa = [
    ['Acceder a mi cuenta', APP_URL],
    ['Casos de éxito', anchor('testimonios')],
    ['Sobre nosotros', '/sobre-nosotros'],
    ['Blog', '/blog'],
    ['Partners', '/partners'],
  ]

  // Rutas internas usan <Link>; anclas y dominios externos, <a>.
  const isRoute = href => href.startsWith('/') && !href.startsWith('/#')
  const item = ([label, href]) => (
    <li key={label}>
      {isRoute(href)
        ? <Link to={href} className="link block py-1.5">{label}</Link>
        : <a href={href} className="link block py-1.5">{label}</a>}
    </li>
  )

  return (
    <footer
      className={`bg-[var(--ink)] text-[var(--bg)] min-h-[100svh] grid grid-rows-[auto_1fr_auto] ${reveal ? 'sticky bottom-0 z-0' : ''}`}>
      {/* pt de 64px de la barra fija + 40px: con el footer destapado del todo, la
          barra queda encima de su borde superior. */}
      <div className="wrap grid grid-cols-2 md:grid-cols-4 gap-x-[var(--gutter)] gap-y-8 pt-[6.5rem] t-small">
        <div>
          <p className="font-semibold">WebGuru</p>
          <p className="text-[#3B4558] mt-1.5">CRM, IA y automatizaciones para negocios de servicios.</p>
          <address className="not-italic text-[#3B4558] mt-4 leading-relaxed">
            {CONTACT.address}<br />
            <a className="link" href={`tel:+${CONTACT.whatsapp}`}>{CONTACT.phoneDisplay}</a><br />
            <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </address>
        </div>
        {[['Plataforma', plataforma], ['Rubros', rubros], ['Empresa', empresa]].map(([heading, items]) => (
          <div key={heading}>
            <h2 className="font-semibold mb-1.5">{heading}</h2>
            <ul className="text-[#3B4558]">{items.map(item)}</ul>
          </div>
        ))}
      </div>

      <div aria-hidden="true" />

      <div className="wrap pb-6">
        {/* El nombre corre de margen a margen sin cortarse: textLength lo
            ajusta al ancho del viewBox, que escala con el contenedor. */}
        <svg viewBox="0 0 1000 212" className="block w-full h-auto" role="img" aria-label="WebGuru">
          <text x="0" y="200" textLength="1000" lengthAdjust="spacingAndGlyphs"
            fill="currentColor"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 268, letterSpacing: '-0.04em' }}>
            WebGuru
          </text>
        </svg>
        {/* md:pr-20 deja libre la esquina del botón flotante de WhatsApp. */}
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 t-small text-[#3B4558] md:pr-20">
          <span>© {new Date().getFullYear()} WebGuru</span>
          <Link to="/terminos" className="link">Términos</Link>
          <Link to="/privacidad" className="link">Privacidad</Link>
          <span>35+ clientes en 9 países</span>
        </div>
      </div>
    </footer>
  )
}

/* ──────────────────────────────────────────
   BOTÓN FLOTANTE DE WHATSAPP
   Flota de verdad sobre la página, así que lleva una sombra neutra (sin el
   brillo verde de antes).
────────────────────────────────────────── */
export function WhatsAppFab() {
  return (
    <a
      href={waHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-6 right-6 z-50 grid place-items-center rounded-full
                 transition-transform duration-150 active:scale-95"
      style={{
        width: 56, height: 56,                 // ≥44px tap target
        background: '#25D366',                 // official WhatsApp green
        boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
      }}
    >
      {/* Official WhatsApp glyph (Simple Icons), inlined — no external request. */}
      <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true" focusable="false">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.35-.497.116-.198.058-.371-.03-.52-.087-.148-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.375a9.861 9.861 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      </svg>
    </a>
  )
}

/* ──────────────────────────────────────────
   SHELL PARA PÁGINAS SUELTAS
────────────────────────────────────────── */
export function PageShell({ title, kicker, intro, updated, children }) {
  return (
    <>
      <Navbar />
      <main className="px-6 md:px-12 pt-36 pb-24">
        <article className="max-w-3xl mx-auto">
          {kicker && <span className="section-label mb-4 block">{kicker}</span>}
          <h1 className="font-sans font-extrabold tracking-tight mb-6"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', lineHeight: 1.05 }}>
            {title}
          </h1>
          {intro && <p className="text-wg-muted text-lg leading-relaxed mb-4">{intro}</p>}
          {updated && (
            <p className="text-sm text-wg-muted mb-12">Última actualización: {updated}</p>
          )}
          <div className="wg-prose">{children}</div>
        </article>
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
