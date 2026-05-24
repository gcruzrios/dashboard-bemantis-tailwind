import { useEffect, useState } from 'react'

const THEME_KEY = 'bemantis-theme'

function applyTheme(theme) {
  const html = document.documentElement
  html.classList.toggle('dark', theme === 'dark')
  html.classList.toggle('light', theme === 'light')
  html.classList.add('selected')
  html.setAttribute('data-color-theme', 'Blue_Theme')
  html.setAttribute('data-layout', 'vertical')
  html.setAttribute('data-boxed-layout', 'boxed')
  html.setAttribute('data-card', 'shadow')
}

export default function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')

  useEffect(() => {
    applyTheme(theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={`theme-toggle ${compact ? 'theme-toggle--compact' : ''}`}
      onClick={() => setTheme(nextTheme)}
      title={`Cambiar a modo ${nextTheme === 'dark' ? 'oscuro' : 'claro'}`}
      aria-label={`Cambiar a modo ${nextTheme === 'dark' ? 'oscuro' : 'claro'}`}
    >
      <iconify-icon icon={theme === 'dark' ? 'solar:sun-2-linear' : 'solar:moon-linear'} />
      {!compact && <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>}
    </button>
  )
}
