/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        wg: {
          blue:   '#0693E3',
          purple: '#9B51E0',

          dark:   '#0A0E1A',
          darker: '#060910',
          slate:  '#1E2A3A',
          bg:     '#F4F6FA',
          muted:  '#8899AA',
        },
      },
      /* Una sola familia en todo el sitio (dirección «The product performs»,
         2026-10-30). serif y mono apuntan a la misma a propósito: las páginas
         interiores todavía usan font-serif y font-mono en títulos y etiquetas, y
         así heredan la tipografía nueva sin cargar Cormorant ni JetBrains. */
      fontFamily: {
        sans:  ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono:  ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '3rem',
      },
    },
  },
  plugins: [],
}
