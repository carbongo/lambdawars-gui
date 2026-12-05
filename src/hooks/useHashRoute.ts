import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export const routes = ['home', 'play', 'factions'] as const
export type Route = (typeof routes)[number]

const read = (): Route => routes.find(r => location.hash === `#/${r}`) ?? 'home'

export function useHashRoute() {
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onChange = () => {
      const next = read()
      if (!document.startViewTransition) return setRoute(next)
      document.startViewTransition(() => flushSync(() => setRoute(next)))
    }
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])

  const go = (to: Route) => {
    location.hash = `/${to}`
  }

  return [route, go] as const
}
