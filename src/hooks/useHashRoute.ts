import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export const routes = ['home', 'play', 'factions', 'lobby', 'browse'] as const
export type Route = (typeof routes)[number]
export type Location = { route: Route; arg: string }

function read(): Location {
  const [name = '', arg = ''] = location.hash.replace(/^#\//, '').split('/')
  const route = routes.find(r => r === name) ?? 'home'
  return { route, arg }
}

export function useHashRoute() {
  const [where, setWhere] = useState(read)

  useEffect(() => {
    const onChange = () => {
      const next = read()
      if (!document.startViewTransition) return setWhere(next)
      document.startViewTransition(() => flushSync(() => setWhere(next)))
    }
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])

  const go = (to: Route, arg?: string) => {
    location.hash = arg ? `/${to}/${arg}` : `/${to}`
  }

  return [where, go] as const
}
