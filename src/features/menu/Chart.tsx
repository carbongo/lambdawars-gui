import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { cx } from '../../lib/cx'
import s from './Chart.module.css'

type Series = { name: string; colour: string; values: number[]; me?: boolean }

const H = 330
const [LEFT, RIGHT, TOP, BOTTOM] = [56, 16, 12, 40]

const nice = (max: number) => {
  const step = 10 ** Math.floor(Math.log10(max || 1))
  return Math.ceil(max / step) * step
}

/** Lines over the minutes of a match; pointing at it reads one minute. */
export function Chart({ series, label }: { series: Series[]; label: string }) {
  const [minute, setMinute] = useState<number>()
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(1040)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => setW(e.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  const last = Math.max(...series.map(x => x.values.length)) - 1
  const max = nice(Math.max(...series.flatMap(x => x.values)))
  const x = (i: number) => LEFT + (i / last) * (W - LEFT - RIGHT)
  const y = (v: number) => H - BOTTOM - (v / max) * (H - TOP - BOTTOM)
  const read = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const at = ((e.clientX - box.left) / box.width) * W
    setMinute(Math.min(last, Math.max(0, Math.round(((at - LEFT) / (W - LEFT - RIGHT)) * last))))
  }
  const at = minute ?? last

  return (
    <div ref={box} className={s.chart}>
      <ul>
        {series.map((l, i) => (
          <li key={i}>
            <i style={{ background: l.colour }} /> {l.name} <b>{l.values[at]}</b>
          </li>
        ))}
        <li>{minute === undefined ? 'at the end' : `at ${minute} min`}</li>
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} over time`} onPointerMove={read} onPointerLeave={() => setMinute(undefined)}>
        {[0, 0.25, 0.5, 0.75, 1].map(t => (
          <g key={t}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(max * t)} y2={y(max * t)} className={s.rule} />
            <text x={LEFT - 12} y={y(max * t) + 6} textAnchor="end">
              {Math.round(max * t)}
            </text>
          </g>
        ))}
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map(t => (
          <text key={t} x={x(last * t)} y={H - 8} textAnchor={t === 1 ? 'end' : 'middle'}>
            {Math.round(last * t)} min
          </text>
        ))}
        {minute !== undefined && <line x1={x(minute)} x2={x(minute)} y1={TOP} y2={H - BOTTOM} className={s.at} />}
        {series.map((l, i) => {
          const points = l.values.map((v, j) => `${x(j)},${y(v)}`).join(' ')
          return (
            <g key={i} className={cx(s.line, l.me && s.me)}>
              <polyline points={points} className={s.edge} />
              <polyline points={points} stroke={l.colour} />
              {minute !== undefined && l.values[minute] !== undefined && <circle cx={x(minute)} cy={y(l.values[minute])} r={7} fill={l.colour} />}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
