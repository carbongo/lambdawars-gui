import { useId } from 'react'
import { bevels, depth, face, outline, sides } from './logoShapes'

const TONES = {
  ember: {
    side: ['#2a0b02', '#3a1004', '#4c1605', '#601d07', '#772609', '#8e300c'],
    bevel: ['#7e2606', '#a8380a', '#d24f12', '#f2702a', '#ff9d5a', '#ffd3a4'],
    face: ['#ffa452', '#ff6c26', '#d9440e'],
  },
  light: {
    side: ['#4a1404', '#5c1a06', '#6e2008', '#80280a', '#92300c', '#a4380e'],
    bevel: ['#c9724a', '#dc8c64', '#eca882', '#f8c6a6', '#ffe2cc', '#fff6ee'],
    face: ['#fffaf4', '#ffe9d8', '#ffd2b2'],
  },
}

export function Logo({ size = 48, tone = 'ember', className }: { size?: number; tone?: keyof typeof TONES; className?: string }) {
  const { side, bevel, face: faceStops } = TONES[tone]
  const face$ = `logo-face${useId()}`

  return (
    <svg className={className} width={size} height={size * 0.9} viewBox="20 0 670 600" role="img" aria-label="Lambda Wars">
      <defs>
        <linearGradient id={face$} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor={faceStops[0]} />
          <stop offset="0.55" stopColor={faceStops[1]} />
          <stop offset="1" stopColor={faceStops[2]} />
        </linearGradient>
      </defs>
      <path d={outline} fill={side[0]} transform={`translate(${depth})`} />
      {sides.map((d, i) => d && <path key={i} d={d} fill={side[i]} />)}
      <path d={outline} fill={bevel[2]} />
      {bevels.map((d, i) => d && <path key={i} d={d} fill={bevel[i]} />)}
      <path d={face} fill={`url(#${face$})`} />
    </svg>
  )
}
