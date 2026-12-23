import type { CSSProperties } from 'react'
import { colourHex, colours } from '../../data/game'
import type { Row, Value } from '../settings/options'
import { settings } from '../settings/store'
import { Switch } from './controls'
import { Drop } from './kit'
import { figure, scene } from './pictures'
import { Swatches } from './Swatches'
import s from './TeamColours.module.css'

type Values = Record<string, Value>
type TeamRow = Extract<Row, { kind: 'team' }>

const pure = (hue: number) => {
  const part = (n: number) => {
    const k = (n + hue / 60) % 6
    return Math.round(255 * (1 - Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0')
  }
  return `#${part(5)}${part(3)}${part(1)}`
}

const hueOf = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const max = Math.max(r, g, b)
  const span = max - Math.min(r, g, b)
  if (!span) return 0
  const turn = max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span
  return Math.round((turn * 60 + 360) % 360)
}

export function TeamColour({ row, values }: { row: TeamRow; values: Values }) {
  const on = !!values[row.id]
  const colour = values[row.colour] as string
  const pick = (hex: string) => settings.set({ [row.colour]: hex })
  return (
    <div className={s.control}>
      <Switch bare label={row.label} on={on} onChange={v => settings.set({ [row.id]: v })} />
      {on ? (
        <Drop label={`Colour for ${row.label}`} value={<i className={s.swatch} style={{ background: colour }} />}>
          <Swatches value={colour} onPick={c => pick(c.hex)}>
            <label className={s.any} onClick={e => e.stopPropagation()}>
              Any colour
              <input type="range" min={0} max={359} value={hueOf(colour)} style={{ '--now': colour } as CSSProperties} onChange={e => pick(pure(Number(e.target.value)))} />
            </label>
          </Swatches>
        </Drop>
      ) : (
        <span>As picked in game setup</span>
      )}
    </div>
  )
}

const cast = [
  { id: 'teamself', label: 'You', unit: 'rebel', picked: 'orange' },
  { id: 'teamally', label: 'Ally', unit: 'rebel-medic', picked: 'gold' },
  { id: 'teamenemy', label: 'Enemy', unit: 'combine', picked: 'blue' },
] satisfies { id: string; label: string; unit: string; picked: (typeof colours)[number]['id'] }[]

/** One unit of each side with the circle it has in a match. */
export function TeamPicture({ values }: { values: Values }) {
  return (
    <div className={s.picture}>
      <img src={scene('tutorial')} alt="" />
      {cast.map(c => (
        <figure key={c.id} style={{ '--colour': values[c.id] ? (values[`${c.id}colour`] as string) : colourHex(c.picked) } as CSSProperties}>
          <i />
          <img src={figure(c.unit)} alt="" />
          <figcaption>{c.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
