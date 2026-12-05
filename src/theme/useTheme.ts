import { useEffect, useState } from 'react'
import { themes, type ThemeId } from './themes'

const KEY = 'lw-theme'
const isTheme = (v: unknown): v is ThemeId => themes.some(t => t.id === v)

const initial = (): ThemeId => {
  const fromUrl = new URLSearchParams(location.search).get('theme')
  const stored = localStorage.getItem(KEY)
  return isTheme(fromUrl) ? fromUrl : isTheme(stored) ? stored : themes[0].id
}

export function useTheme() {
  const [theme, setTheme] = useState(initial)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(KEY, theme)
  }, [theme])

  return [theme, setTheme] as const
}
