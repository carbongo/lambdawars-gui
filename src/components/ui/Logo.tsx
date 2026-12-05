import { useId } from 'react'
import { cx } from '../../lib/cx'
import styles from './Logo.module.css'

const SHAPES = [
  'M40 166 L122 172 L186 352 L147 418 L75 214 L42 212 Z',
  'M230 188 L298 195 L384 404 L432 407 L420 453 L332 453 L298 352 L215 455 L162 455 L268 285 L262 240 L230 238 Z',
  'M455 205 L520 207 L522 245 L492 248 L440 386 L388 386 Z',
  'M158 118 C140 108 138 80 160 68 C220 30 290 14 330 16 L642 70 C672 76 682 102 674 126 L578 456 C552 526 474 570 402 582 C375 586 360 562 372 546 C380 532 395 530 410 524 C500 482 548 400 548 318 C548 205 470 112 360 88 C292 76 222 88 182 114 Z',
]

const d = SHAPES.join(' ')

export function Logo({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')

  return (
    <svg className={cx(styles.logo, className)} width={size} height={size * 0.9} viewBox="30 0 660 600" role="img" aria-label="Lambda Wars">
      <defs>
        <linearGradient id={`face${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ffbe48" />
          <stop offset="0.5" stopColor="#ec9318" />
          <stop offset="1" stopColor="#b8620a" />
        </linearGradient>
        <filter id={`bevel${id}`} filterUnits="userSpaceOnUse" x="0" y="-20" width="720" height="640">
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="6" specularConstant="0.85" specularExponent="16" lightingColor="#fff0cc" result="spec">
            <feDistantLight azimuth="290" elevation="48" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="lit" />
          <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k2="1" k3="0.4" result="shaded" />
          <feOffset in="SourceAlpha" dx="4" dy="-6" result="up" />
          <feComposite in="SourceAlpha" in2="up" operator="out" result="rim" />
          <feFlood floodColor="#5a2600" floodOpacity="0.65" />
          <feComposite in2="rim" operator="in" result="rimShade" />
          <feMerge>
            <feMergeNode in="shaded" />
            <feMergeNode in="rimShade" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} fill="#2a1000" transform="translate(-7 13)" />
      <path d={d} fill="#6a3006" transform="translate(-4 7)" />
      <path d={d} fill={`url(#face${id})`} filter={`url(#bevel${id})`} />
    </svg>
  )
}
