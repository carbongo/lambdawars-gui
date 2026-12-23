import type { ReactNode } from 'react'
import { face } from '../../components/ui/logoShapes'

type GoProps = { to?: string; className?: string; children: ReactNode; onPointerEnter?: () => void }

export function Go({ to, ...props }: GoProps) {
  return <button type="button" onClick={() => to && (location.hash = `/${to}`)} {...props} />
}

export function Mark({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="20 0 670 600" className={className} role="img" aria-label="Lambda Wars">
      <path d={face} fill="currentColor" />
    </svg>
  )
}

export function Lambda({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="9" />
      <path d="M30 22h14l30 58H61L50 58 39 80H26l17-33-5-11h-8z" fill="currentColor" />
    </svg>
  )
}
