import { Dices } from 'lucide-react'
import type { FactionId } from '../../data/game'

const TINT: Record<FactionId, string> = { rebels: '#ff8a3d', combine: '#5aa8ff', random: '#d9cfc7' }

export function FactionEmblem({ faction, size = 22 }: { faction: FactionId; size?: number }) {
  if (faction === 'random') return <Dices size={size} color={TINT.random} aria-hidden />
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      {faction === 'rebels' ? (
        <>
          <circle cx="50" cy="50" r="44" fill="none" stroke={TINT.rebels} strokeWidth="9" />
          <path d="M30 22h14l30 58H61L50 58 39 80H26l17-33-5-11h-8z" fill={TINT.rebels} />
        </>
      ) : (
        <>
          <path d="M50 5 89 27.5v45L50 95 11 72.5v-45z" fill="none" stroke={TINT.combine} strokeWidth="9" />
          <path d="M44 24h12v52H44zM28 42l12 8-12 8zM72 42l-12 8 12 8z" fill={TINT.combine} />
        </>
      )}
    </svg>
  )
}
