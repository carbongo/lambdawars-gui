import { lazy, type ComponentType } from 'react'

const loaders: (() => Promise<unknown>)[] = []

export function screen<P extends object>(load: () => Promise<ComponentType<P>>) {
  let Loaded: ComponentType<P> | null = null
  let pending: Promise<ComponentType<P>> | null = null
  const fetch = () => (pending ??= load().then(c => (Loaded = c)))
  const Lazy = lazy(() => fetch().then(c => ({ default: c })))
  loaders.push(fetch)
  return function Screen(props: P) {
    return Loaded ? <Loaded {...props} /> : <Lazy {...props} />
  }
}

export const preloadScreens = () => loaders.forEach(load => load())
