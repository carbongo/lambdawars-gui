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
    <svg className={cx(styles.logo, className)} style={{ filter: `drop-shadow(0 0 ${size * 0.035}px rgb(120 118 118 / 0.6))` }} width={size} height={size * 0.9} viewBox="30 0 660 600" role="img" aria-label="Lambda Wars">
      <defs>
        <linearGradient id={`face${id}`} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0" stopColor="#d99210" />
          <stop offset="0.5" stopColor="#c28010" />
          <stop offset="1" stopColor="#9e690e" />
        </linearGradient>
        <filter id={`bevel${id}`} filterUnits="userSpaceOnUse" x="0" y="-20" width="720" height="640">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
          <feDiffuseLighting in="blur" surfaceScale="5" diffuseConstant="1.12" lightingColor="#fff" result="diffuse">
            <feDistantLight azimuth="245" elevation="62" />
          </feDiffuseLighting>
          <feComposite in="SourceGraphic" in2="diffuse" operator="arithmetic" k1="1" result="shaded" />
          <feSpecularLighting in="blur" surfaceScale="5" specularConstant="0.45" specularExponent="18" lightingColor="#ffe7a0" result="spec">
            <feDistantLight azimuth="245" elevation="55" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feComposite in="shaded" in2="specIn" operator="arithmetic" k2="1" k3="0.3" result="lit" />
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0  0 0 0 -1.2 0.62" result="grain" />
          <feComposite in="grain" in2="SourceAlpha" operator="in" result="grainIn" />
          <feMerge>
            <feMergeNode in="lit" />
            <feMergeNode in="grainIn" />
          </feMerge>
        </filter>
      </defs>
      <path d={d} fill="#000" opacity="0.55" transform="translate(-9 13)" />
      <path d={d} fill="#4e3206" transform="translate(-6 9)" />
      <path d={d} fill={`url(#face${id})`} filter={`url(#bevel${id})`} />
    </svg>
  )
}
