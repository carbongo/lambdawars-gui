import { useId } from 'react'
import { cx } from '../../lib/cx'
import styles from './Logo.module.css'

const DEPTH = 7

function Mark({ clip }: { clip: string }) {
  return (
    <>
      <g clipPath={`url(#${clip})`} stroke="currentColor" fill="none" strokeLinecap="butt">
        <path d="M11 4 L36 82" strokeWidth="13" />
        <path d="M41 4 L68 82" strokeWidth="13" />
        <path d="M55 40 L38 82" strokeWidth="11" />
        <path d="M76 74 L98 4" strokeWidth="13" />
      </g>
      <path d="M61 84 L79 78 L76 70 L60 75 Z" fill="currentColor" />
      <path d="M1 4 h20 v8 h-16 Z M31 4 h20 v8 h-16 Z M88 4 h16 l-3 8 h-13 Z" fill="currentColor" />
      <path d="M58 -21.8 A60 60 0 0 1 106.2 88 L98.3 88 A54 54 0 0 0 58 -10.6 Z" fill="currentColor" />
    </>
  )
}

export function Logo({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const clip = `clip${id}`
  const face = `face${id}`
  const bevel = `bevel${id}`
  const shine = `shine${id}`
  const mask = `mask${id}`

  return (
    <svg className={cx(styles.logo, className)} width={size} height={size * 0.84} viewBox="-4 -30 148 124" role="img" aria-label="Lambda Wars">
      <defs>
        <clipPath id={clip}>
          <rect x="-10" y="4" width="160" height="78" />
        </clipPath>
        <linearGradient id={face} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="0.35" stopColor="#ff8a2a" />
          <stop offset="0.75" stopColor="#f0560f" />
          <stop offset="1" stopColor="#b8320a" />
        </linearGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={bevel} filterUnits="userSpaceOnUse" x="-10" y="-40" width="170" height="150">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1" specularExponent="22" lightingColor="#fff1d8" result="spec">
            <feDistantLight azimuth="230" elevation="38" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="lit" />
          <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k2="1" k3="0.75" />
        </filter>
        <mask id={mask} maskUnits="userSpaceOnUse" x="-10" y="-40" width="170" height="150">
          <g color="#fff">
            <Mark clip={clip} />
          </g>
        </mask>
      </defs>

      <g>
        {Array.from({ length: DEPTH }, (_, i) => (
          <g key={i} color={i === DEPTH - 1 ? '#8a2a07' : '#4a1504'} transform={`translate(${(DEPTH - i) * 0.55} ${(DEPTH - i) * 0.8})`}>
            <Mark clip={clip} />
          </g>
        ))}
      </g>
      <g filter={`url(#${bevel})`}>
        <rect x="-10" y="-40" width="170" height="150" fill={`url(#${face})`} mask={`url(#${mask})`} />
      </g>
      <g mask={`url(#${mask})`}>
        <rect className={styles.glint} x="-10" y="-40" width="170" height="150" fill={`url(#${shine})`} />
      </g>
    </svg>
  )
}
