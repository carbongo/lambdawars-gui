import styles from './LineChart.module.css'

type Series = { name: string; colour: string; values: number[]; me?: boolean }

const W = 1000
const H = 320
const PAD = { left: 52, right: 16, top: 16, bottom: 34 }

const nice = (max: number) => {
  const step = 10 ** Math.floor(Math.log10(max || 1))
  return Math.ceil(max / step) * step
}

export function LineChart({ series, unit }: { series: Series[]; unit: string }) {
  const length = Math.max(...series.map(s => s.values.length)) - 1
  const max = nice(Math.max(...series.flatMap(s => s.values)))
  const x = (i: number) => PAD.left + (i / length) * (W - PAD.left - PAD.right)
  const y = (v: number) => H - PAD.bottom - (v / max) * (H - PAD.top - PAD.bottom)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => Math.round(max * t))
  const minutes = Array.from({ length: 6 }, (_, i) => Math.round((length * i) / 5))

  return (
    <div className={styles.chart}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${unit} over time`}>
        {ticks.map(t => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={PAD.left - 10} y={y(t) + 5} className={styles.tick} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {minutes.map(m => (
          <text key={m} x={x(m)} y={H - 8} className={styles.tick} textAnchor="middle">
            {m} min
          </text>
        ))}
        {series.map((s, i) => (
          <polyline
            key={s.name + i}
            points={s.values.map((v, j) => `${x(j)},${y(v)}`).join(' ')}
            pathLength={1}
            className={styles.line}
            style={{ stroke: s.colour, strokeWidth: s.me ? 4 : 2.5, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </svg>
      <ul className={styles.legend}>
        {series.map((s, i) => (
          <li key={s.name + i}>
            <span style={{ background: s.colour }} />
            {s.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
