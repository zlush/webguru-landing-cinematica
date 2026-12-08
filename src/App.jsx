import { useEffect, useState } from 'react'
import { Navbar, Footer, WhatsAppFab } from './components/Chrome'
import VideoTestimonials from './components/VideoTestimonials'
import { useSeo, useJsonLd, SITE_URL } from './hooks/useSeo'
import { useRevelar } from './lib/revelar'
import Hero from './home/Hero'
import Bandeja from './home/Bandeja'
import Recordatorio from './home/Recordatorio'
import Pilares from './home/Pilares'
import { Logos, Testimonios } from './home/Prueba'
import Precios from './home/Precios'
import Preguntas from './home/Preguntas'
import { FAQS } from './content/faqs'
import Contacto from './home/Contacto'
import './home/home.css'

/* ──────────────────────────────────────────
   PORTADA
   Rediseño del 2026-10-30 con taste-skill, dirección «The product performs»
   (semilla 57365590; la hoja vive en .taste-skill/direction.json). La idea:
   en vez de describir la plataforma, la página muestra fragmentos de ella
   funcionando, con contenido creíble y a tamaño real.

   Lo vivo: el hero usa la hora del visitante, y el nombre que escriba en
   «Arma tu recordatorio» firma también la conversación del hero.

   Cada sección vive en src/home/. La versión anterior (orbe, aurora, scrub
   por scroll, tarjetas de funciones) está en el historial de git.
────────────────────────────────────────── */

export default function App() {
  useSeo({
    title: 'WebGuru — CRM omnicanal, IA y automatizaciones para negocios de servicios',
    description:
      'CRM con WhatsApp, Instagram y correo en una bandeja, asistente IA 24/7 y recordatorios que bajan las ausencias. 35+ clientes en 9 países. Demo gratis de 30 min.',
    path: '/',
  })

  // FAQPage markup can earn an expandable Q&A block in Google's results. The
  // questions are read from the same array the section renders, so they can
  // never drift apart.
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }, 'faq')

  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'WebGuru',
    url: `${SITE_URL}/`,
    inLanguage: 'es-CL',
  }, 'website')

  useRevelar()

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    /* Con ancla (/#precios desde el footer de otra página), React reemplaza el
       HTML prerenderizado y el salto nativo del navegador se pierde: se hace a
       mano después del primer pintado. Sin ancla, arriba. */
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) { window.scrollTo(0, 0); return }
    const raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    return () => cancelAnimationFrame(raf)
  }, [])

  // Lo que el visitante configura en «Arma tu recordatorio». El nombre del
  // negocio firma también los fragmentos del hero.
  const [nombre, setNombre] = useState('')
  const [cfg, setCfg] = useState({ canal: 'wa', anticipacion: 1, botones: true, segundo: false })
  const negocio = nombre.trim() || 'tu clínica'

  return (
    <>
      <Navbar />
      {/* z-10 y fondo propio: el footer queda fijo debajo y esta capa se
          desliza hacia arriba para destaparlo. */}
      <main className="relative z-10 bg-[var(--bg)]">
        <Hero negocio={negocio} />
        <Bandeja />
        <Recordatorio negocio={negocio} nombre={nombre} setNombre={setNombre} cfg={cfg} setCfg={setCfg} />
        <Pilares />
        <Logos />
        <Testimonios />
        <VideoTestimonials />
        <Precios />
        <Preguntas />
        <Contacto />
      </main>
      <Footer reveal />
      <WhatsAppFab />
    </>
  )
}
