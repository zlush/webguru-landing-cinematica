import { useEffect } from 'react'
import { prefiereQuietud } from './movimiento'

/**
 * Entradas al hacer scroll, una sola vez por elemento.
 *
 * Marca el <html> con `anima` (solo si el visitante no pidió quietud, o si la
 * URL trae ?movimiento=1) y observa cada [data-reveal]. El CSS de index.css
 * esconde esos elementos únicamente bajo html.anima, así que sin JS, con el
 * sistema en "reducir movimiento" o si el observer nunca dispara, todo queda
 * visible en su estado final.
 *
 * Nada del hero lleva data-reveal: el HTML viene prerenderizado y animar lo que
 * está sobre el pliegue fue lo que llevó el LCP a 10,4 s (ver la nota en App).
 */
export function useRevelar() {
  useEffect(() => {
    if (prefiereQuietud() || !('IntersectionObserver' in window)) return
    const root = document.documentElement
    root.classList.add('anima')

    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 })
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el))

    return () => { io.disconnect(); root.classList.remove('anima') }
  }, [])
}
