import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'

// ─── Simplified, High-Contrast Color Palettes ───
// Dark mode: deep background, white text, purple accent
// Light mode: light background, near-black text, purple accent
// Both pass WCAG AA contrast requirements for readability

const themes = {
  dark: {
    bg: '#0d0d12',
    bgAlt: '#13131a',
    card: '#1a1a22',
    cardBorder: '#2a2a35',
    input: '#1a1a22',
    inputBorder: '#2a2a35',
    text: '#ffffff',
    textSecondary: '#c4c4cf',
    textMuted: '#7c7c8a',
    accent: '#a78bfa',
    accentHover: '#c4b5fd',
    accentBg: 'rgba(167, 139, 250, 0.12)',
    accentBgHover: 'rgba(167, 139, 250, 0.2)',
    accentBorder: 'rgba(167, 139, 250, 0.3)',
    danger: '#f87171',
    dangerBg: 'rgba(248, 113, 113, 0.12)',
    success: '#4ade80',
    successBg: 'rgba(74, 222, 128, 0.12)',
    warning: '#fbbf24',
    warningBg: 'rgba(251, 191, 36, 0.12)',
    info: '#60a5fa',
    infoBg: 'rgba(96, 165, 250, 0.12)',
    border: '#1f1f28',
    topbarBg: '#0d0d12',
    sidebarBg: '#13131a',
    hover: '#22222c',
    shadow: 'rgba(0,0,0,0.4)',
    isDark: true,
  },
  light: {
    bg: '#f4f4f6',
    bgAlt: '#e8e8ec',
    card: '#ffffff',
    cardBorder: '#d4d4d8',
    input: '#f4f4f6',
    inputBorder: '#d4d4d8',
    text: '#18181b',
    textSecondary: '#3f3f46',
    textMuted: '#71717a',
    accent: '#6d28d9',
    accentHover: '#7c3aed',
    accentBg: 'rgba(109, 40, 217, 0.08)',
    accentBgHover: 'rgba(109, 40, 217, 0.15)',
    accentBorder: 'rgba(109, 40, 217, 0.2)',
    danger: '#dc2626',
    dangerBg: 'rgba(220, 38, 38, 0.08)',
    success: '#16a34a',
    successBg: 'rgba(22, 163, 74, 0.08)',
    warning: '#d97706',
    warningBg: 'rgba(217, 119, 6, 0.08)',
    info: '#2563eb',
    infoBg: 'rgba(37, 99, 235, 0.08)',
    border: '#d4d4d8',
    topbarBg: '#ffffff',
    sidebarBg: '#e8e8ec',
    hover: '#e4e4e7',
    shadow: 'rgba(0,0,0,0.08)',
    isDark: false,
  },
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState(() => {
    try {
      const stored = localStorage.getItem('electra-theme')
      if (stored === 'light' || stored === 'dark') return stored
    } catch {}
    // Check system preference
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light'
    }
    return 'dark'
  })

  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem('electra-theme', themeName)
    } catch {}
    // Update CSS custom properties on root
    const t = themes[themeName]
    const root = document.documentElement
    Object.entries(t).forEach(([key, val]) => {
      if (typeof val === 'string' && key !== 'isDark') {
        root.style.setProperty(`--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, val)
      }
    })
    root.style.setProperty('--theme-bg', t.bg)
    root.style.setProperty('--theme-text', t.text)
    root.style.setProperty('--theme-card', t.card)
    root.style.setProperty('--theme-border', t.cardBorder)
  }, [themeName])

  const toggleTheme = useCallback(() => {
    setThemeName((prev) => prev === 'dark' ? 'light' : 'dark')
  }, [])

  const openMobile = useCallback(() => setMobileOpen(true), [])
  const closeMobile = useCallback(() => setMobileOpen(false), [])

  const theme = useMemo(() => themes[themeName], [themeName])

  const value = useMemo(() => ({
    theme,
    themeName,
    toggleTheme,
    mobileOpen,
    openMobile,
    closeMobile,
  }), [theme, themeName, toggleTheme, mobileOpen, openMobile, closeMobile])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}

export default ThemeContext
