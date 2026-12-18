import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
/* Tipografías servidas desde el propio dominio. Antes venían de Google Fonts:
   dos conexiones nuevas (googleapis para el CSS, gstatic para los archivos)
   antes del primer pintado, ~800 ms bloqueando en móvil. Mismas familias y
   pesos que se pedían allá; Jakarta va en su versión variable (400-800). */
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/cormorant-garamond/latin-700-italic.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import './index.css'
import { marcarDocumento } from './lib/movimiento.js'
import App from './App.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import NotFound from './pages/NotFound.jsx'

/* La home va en el paquete principal; cada otra página es su propio archivo.
   Antes todo iba junto: quien abría la home descargaba los 14 artículos, los
   rubros y la calculadora de entonces, con recharts (1 MB de JS, 326 KB comprimido).

   pagina() devuelve un componente que, una vez cargado su módulo, se dibuja
   directo, sin pasar por Suspense. Eso importa en la primera carga: #root
   trae el HTML prerenderizado y createRoot lo reemplaza; si la página
   suspendiera, se vería un cuadro vacío entre medio. Por eso abajo se precarga
   la página de la URL actual ANTES de render(). En la navegación interna sí
   entra React.lazy, y como react-router 7 navega dentro de una transición,
   la página anterior se queda en pantalla mientras llega la siguiente. */
function pagina(cargar) {
  let Modulo = null
  const precargar = () => cargar().then(m => { Modulo = m.default; return m })
  const Perezosa = lazy(precargar)
  function Pagina(props) {
    return Modulo ? <Modulo {...props} /> : <Perezosa {...props} />
  }
  return { elemento: <Pagina />, precargar }
}

// Debe coincidir con ROUTES + SOLO_SPA en scripts/prerender.mjs: una ruta que
// no esté allá no tiene archivo en dist/ y Vercel le responde 404.
const RUTAS = [
  ['/calculadora', pagina(() => import('./pages/BrechaComercial.jsx'))],
  ['/sobre-nosotros', pagina(() => import('./pages/SobreNosotros.jsx'))],
  ['/clinicas', pagina(() => import('./pages/Clinicas.jsx'))],
  ['/inmobiliarias', pagina(() => import('./pages/Inmobiliarias.jsx'))],
  ['/automotriz', pagina(() => import('./pages/Automotriz.jsx'))],
  ['/partners', pagina(() => import('./pages/Partners.jsx'))],
  ['/terminos', pagina(() => import('./pages/Terminos.jsx'))],
  ['/privacidad', pagina(() => import('./pages/Privacidad.jsx'))],
  ['/blog', pagina(() => import('./pages/Blog.jsx'))],
  ['/blog/que-es-un-crm', pagina(() => import('./pages/articles/QueEsUnCrm.jsx'))],
  ['/blog/automatizar-whatsapp-business-agendar-citas', pagina(() => import('./pages/articles/AutomatizarWhatsapp.jsx'))],
  ['/blog/glosario-marketing-digital', pagina(() => import('./pages/articles/GlosarioMarketing.jsx'))],
  ['/blog/estrategias-de-marketing-digital-para-pymes', pagina(() => import('./pages/articles/EstrategiasMarketing.jsx'))],
  ['/blog/tipos-de-anuncios-publicitarios', pagina(() => import('./pages/articles/TiposAnuncios.jsx'))],
  ['/blog/que-es-el-engagement', pagina(() => import('./pages/articles/QueEsElEngagement.jsx'))],
  ['/blog/que-es-la-segmentacion-de-clientes', pagina(() => import('./pages/articles/SegmentacionClientes.jsx'))],
  ['/blog/que-es-un-copywriter', pagina(() => import('./pages/articles/QueEsUnCopywriter.jsx'))],
  ['/blog/que-es-un-webinar', pagina(() => import('./pages/articles/QueEsUnWebinar.jsx'))],
  ['/blog/que-es-la-planeacion-estrategica', pagina(() => import('./pages/articles/PlaneacionEstrategica.jsx'))],
  ['/blog/como-hacer-un-estudio-de-mercado', pagina(() => import('./pages/articles/EstudioDeMercado.jsx'))],
  ['/blog/como-hacer-una-encuesta-en-whatsapp', pagina(() => import('./pages/articles/EncuestaWhatsapp.jsx'))],
  ['/blog/mensaje-cerrado-por-vacaciones-whatsapp-business', pagina(() => import('./pages/articles/CerradoPorVacaciones.jsx'))],
  ['/blog/como-crear-un-pie-de-firma-profesional', pagina(() => import('./pages/articles/PieDeFirma.jsx'))],
]

/* Antes del render: marca el <html> cuando la URL trae ?movimiento=1, para que
   el bloque de reduced-motion de index.css se deje saltar. Va acá y no dentro
   de un componente porque tiene que estar puesto antes del primer pintado. */
marcarDocumento()

function render() {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<App />} />
            {RUTAS.map(([ruta, { elemento }]) => (
              <Route key={ruta} path={ruta} element={elemento} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </StrictMode>,
  )
}

// react-router compara sin distinguir mayúsculas y tolera la barra final.
const actual = window.location.pathname.toLowerCase().replace(/\/+$/, '')
const entrada = RUTAS.find(([ruta]) => ruta === actual)
if (entrada) {
  // Si el archivo no llega (red caída), se dibuja igual y React.lazy reintenta.
  entrada[1].precargar().catch(() => {}).finally(render)
} else {
  render()
}
