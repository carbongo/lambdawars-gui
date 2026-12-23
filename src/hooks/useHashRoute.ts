import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export const routes = [
  'home',
  'play',
  'factions',
  'events',
  'workshop',
  'publish',
  'profile',
  'settings',
  'lobby',
  'browse',
  'mission',
  'units',
  'saves',
  'loading',
  'game',
  'results',
  'looks',
] as const
export type Route = (typeof routes)[number]
export type Location = { route: Route; arg: string }

const parents: Partial<Record<Route, Route>> = {
  lobby: 'play',
  browse: 'play',
  mission: 'play',
  units: 'play',
  saves: 'play',
  publish: 'workshop',
  results: 'profile',
}

function read(): Location {
  const [name = '', ...rest] = location.hash.replace(/^#\//, '').split('/')
  const route = routes.find(r => r === name) ?? 'home'
  return { route, arg: rest.join('/') }
}

const visited: string[] = [location.hash]

export function go(to: Route, arg?: string, { replace = false } = {}) {
  const hash = arg ? `#/${to}/${arg}` : `#/${to}`
  if (!replace) return void (location.hash = hash)
  visited.pop()
  location.replace(hash)
}

export function back() {
  if (visited.length > 1) return history.back()
  go(parents[read().route] ?? 'home', undefined, { replace: true })
}

/** The address one step back, if this visit has one. */
export const before = () => visited.at(-2)

export function useHashRoute() {
  const [where, setWhere] = useState(read)

  useEffect(() => {
    let shown = read().route
    const onChange = () => {
      if (visited.at(-2) === location.hash) visited.pop()
      else visited.push(location.hash)
      const next = read()
      const sameScreen = next.route === shown
      shown = next.route
      if (sameScreen || !document.startViewTransition) return setWhere(next)
      document.startViewTransition(() => flushSync(() => setWhere(next)))
    }
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])

  return [where, go, back] as const
}
