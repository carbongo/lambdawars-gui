import { useEffect } from 'react'

const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), textarea, [tabindex]:not([tabindex="-1"])'
const DIRECTIONS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

const usesArrows = (el: Element | null, key: string) =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLElement && el.isContentEditable) ||
  (el instanceof HTMLInputElement && (el.type === 'range' ? key === 'ArrowLeft' || key === 'ArrowRight' : !['checkbox', 'radio', 'button'].includes(el.type)))

const scope = () => {
  const layers = [...document.querySelectorAll<HTMLElement>('dialog[open], :popover-open')]
  return layers.at(-1) ?? document.body
}

const candidates = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => {
    if (el.closest('[inert], [aria-hidden="true"]')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  })

const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })

function nearest(from: HTMLElement, all: HTMLElement[], [dx, dy]: [number, number]) {
  const a = from.getBoundingClientRect()
  const c = centre(a)
  let best: HTMLElement | null = null
  let bestScore = Infinity
  for (const el of all) {
    if (el === from || el.contains(from) || from.contains(el)) continue
    const b = el.getBoundingClientRect()
    const along = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom
    const p = centre(b)
    if ((p.x - c.x) * dx + (p.y - c.y) * dy <= 0 || along < -Math.min(a.width, a.height) / 2) continue
    const across = dx
      ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom))
      : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right))
    const score = Math.max(0, along) + across * 3 + Math.abs(dx ? p.y - c.y : p.x - c.x) * 0.1
    if (score < bestScore) [best, bestScore] = [el, score]
  }
  return best
}

export function useArrowNavigation() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const active = document.activeElement as HTMLElement | null
      if (e.key === ' ' && active instanceof HTMLAnchorElement) return (e.preventDefault(), active.click())
      const direction = DIRECTIONS[e.key]
      if (!direction || usesArrows(active, e.key)) return
      const root = scope()
      const all = candidates(root)
      const inside = active && active !== document.body && root.contains(active)
      const next = inside ? nearest(active, all, direction) : (all.find(el => el.closest('main')) ?? all[0])
      if (!next) return
      e.preventDefault()
      next.focus({ preventScroll: true })
      next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}
