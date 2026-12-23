import { useEffect, useState } from 'react'

const read = () => location.hash.replace(/^#\/?/, '')
const visited = [location.hash]

export function visit(path: string, { replace = false } = {}) {
  const hash = `#/${path}`
  if (!replace) return void (location.hash = hash)
  visited.pop()
  location.replace(hash)
}
export const open = (path: string) => () => visit(path)

/** One step back, or to the parent when nothing was open before. */
export const leaveTo = (parent: string) => () => (visited.length > 1 ? history.back() : visit(parent, { replace: true }))

let question: (() => void) | undefined
export const backTo = (parent: string) => () => (question ? question() : leaveTo(parent)())

/** Going back asks this first, while there is something to ask. */
export function useBeforeBack(ask: (() => void) | undefined) {
  useEffect(() => {
    question = ask
    return () => void (question = undefined)
  })
}

export function usePath() {
  const [path, setPath] = useState(read)
  useEffect(() => {
    const onChange = () => {
      if (visited.at(-2) === location.hash) visited.pop()
      else visited.push(location.hash)
      setPath(read())
    }
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  return path
}
