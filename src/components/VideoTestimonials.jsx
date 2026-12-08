import { useState } from 'react'
import { Play } from 'lucide-react'
import { useJsonLd, SITE_URL } from '../hooks/useSeo'

/* Testimonios en video, con patrón "facade": hasta que el usuario hace clic no
   se carga NADA de Vimeo — ni el iframe, ni su JS, ni sus cookies. Lo único que
   pesa al entrar son cinco miniaturas WebP de ~12 KB alojadas por nosotros.
   Incrustar los reproductores directamente habría sumado ~4 peticiones a un
   tercero y bastante JS a una página que ya venimos peleando por su LCP.

   REVISAR EN VIMEO: los videos deben permitir incrustación fuera de
   webgurulatam.com (Ajustes → Privacidad → "¿Dónde puede incrustarse?").
   No fue posible verificarlo automáticamente: Vimeo responde 403 a las
   peticiones que no vienen de un navegador real. */

const VIDEOS = [
  {
    type: 'vimeo',
    id: '1118232415',
    name: 'Esteban Monsalve',
    company: 'Clínica Cieo',
    thumb: '/testimonios/edixon.webp',
    duration: '2:08',
    seconds: 128,
  },
  {
    type: 'vimeo',
    id: '1118230851',
    name: 'Juan Carlos Jiménez',
    company: 'Jesed Salud',
    thumb: '/testimonios/juan-jimenez.webp',
    duration: '2:05',
    seconds: 125,
  },
  {
    type: 'vimeo',
    id: '1118229347',
    name: 'Liliana Martínez',
    company: 'Dentyart',
    thumb: '/testimonios/liliana-martinez.webp',
    duration: '1:22',
    seconds: 82,
  },
  {
    type: 'vimeo',
    id: '1045868145',
    name: 'Gunther Rochefort',
    company: 'Clínica Rochefort',
    thumb: '/testimonios/gunther-subs.webp',
    duration: '0:45',
    seconds: 45,
  },
  {
    // Este llegó como MP4 suelto, no como Vimeo. Se sirve desde el propio sitio:
    // el original en el CDN de GoHighLevel pesaba 10,2 MB a 60 fps para una
    // persona hablando. Reencodeado a 30 fps quedó en 3,3 MB, un 68% menos, y
    // sin reproductor de terceros de por medio.
    type: 'mp4',
    id: 'apolo',
    src: '/testimonios/apolo.mp4',
    name: 'Dr. Ignacio Beltrán',
    company: 'Clínica Apolo',
    thumb: '/testimonios/apolo.webp',
    duration: '1:09',
    seconds: 69,
  },
]

const iso = s => `PT${Math.floor(s / 60)}M${s % 60}S`

/* Mosaico con rótulo («Photo tiles with label strips»): la miniatura recortada
   a 4:5 y, pegada debajo, una franja con el nombre, la empresa y la duración.
   Las grabaciones son verticales dentro de un cuadro 16:9; el recorte 4:5
   quita las franjas negras de los lados y deja a la persona. */
function VideoCard({ v }) {
  const [playing, setPlaying] = useState(false)

  return (
    <figure className="vt-tile">
      <div className="vt-media">
        {playing ? (
          v.type === 'mp4' ? (
            <video src={v.src} poster={v.thumb} controls autoPlay playsInline preload="metadata"
              className="absolute inset-0 w-full h-full object-contain bg-black" />
          ) : (
            <iframe
              src={`https://player.vimeo.com/video/${v.id}?autoplay=1&title=0&byline=0&portrait=0`}
              title={`Testimonio de ${v.name}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
              style={{ border: 0 }}
            />
          )
        ) : (
          <button type="button" onClick={() => setPlaying(true)}
            aria-label={`Reproducir testimonio de ${v.name}, ${v.company}. Duración ${v.duration}`}
            className="vt-play">
            <img src={v.thumb} alt="" loading="lazy" decoding="async" width="800" height="450" />
          </button>
        )}
      </div>
      <figcaption className="vt-strip">
        <span className="min-w-0">
          <span className="block t-body ink truncate">{v.name}</span>
          <span className="block t-small soft truncate">{v.company}</span>
        </span>
        <span className="vt-dur t-small ink num">
          <Play size={14} aria-hidden="true" fill="currentColor" /> {v.duration}
        </span>
      </figcaption>
    </figure>
  )
}

export default function VideoTestimonials() {
  // VideoObject hace que cada testimonio pueda aparecer con miniatura de video
  // en los resultados de Google.
  useJsonLd(VIDEOS.map(v => ({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `Testimonio de ${v.name} — ${v.company}`,
    description: `${v.name} de ${v.company} cuenta su experiencia usando WebGuru.`,
    thumbnailUrl: `${SITE_URL}${v.thumb}`,
    duration: iso(v.seconds),
    uploadDate: '2025-09-12',
    ...(v.type === 'mp4'
      ? { contentUrl: `${SITE_URL}${v.src}` }
      : { embedUrl: `https://player.vimeo.com/video/${v.id}` }),
    publisher: {
      '@type': 'Organization',
      name: 'WebGuru',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/webguru-logo-dark.webp` },
    },
  })), 'video-testimonials')

  return (
    <section id="testimonios-video" className="wrap sec" aria-labelledby="vt-h">
      <div className="vt-head">
        <h2 id="vt-h" className="t-head" data-reveal>Grabados por ellos mismos.</h2>
        <p className="t-body soft max-w-[44ch]" data-reveal style={{ '--d': '90ms' }}>
          Cinco clientes cuentan qué tenían antes, qué cambió y en cuánto tiempo. Sin guion y sin edición nuestra.
        </p>
      </div>
      <div className="vt-grid">
        {VIDEOS.map((v, i) => (
          <div key={v.id} data-reveal style={{ '--d': `${i * 70}ms` }}><VideoCard v={v} /></div>
        ))}
      </div>
    </section>
  )
}
