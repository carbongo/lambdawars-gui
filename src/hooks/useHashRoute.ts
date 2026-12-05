import { useEffect, useState } from 'react'

export const routes = ['home', 'play'] as const
export type Route = (typeof routes)[number]

const read = (): Route => routes.find(r => location.hash === `#/${r}`) ?? 'home'

export function useHashRoute() {
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onChange = () => setRoute(read())
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])

  const go = (to: Route) => {
    location.hash = `/${to}`
  }

  return [route, go] as const
}
