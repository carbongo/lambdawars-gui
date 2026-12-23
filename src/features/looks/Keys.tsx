import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from 'react'
import { toast } from '../../components/ui/toast'
import { cx } from '../../lib/cx'
import { keyboardRows, keyFromEvent, keyGroups, keyName, type KeySet } from '../settings/keys'
import { settings, useSettings } from '../settings/store'
import { Choice, Scroll } from './kit'
import s from './Keys.module.css'

const UNIT = 62
const caps = keyboardRows.map(row => {
  let x = 0
  return row.map(k => {
    const left = x + (k.gap ?? 0)
    x = left + (k.w ?? 1)
    return { key: k.key, label: k.label ?? keyName(k.key), left, width: k.w ?? 1 }
  })
})
const buttons = [
  ['MOUSE1', 'Left'],
  ['MOUSE2', 'Right'],
  ['MWHEELUP', '▲'],
  ['MWHEELDOWN', '▼'],
]

export function Keys({ children }: { children: ReactNode }) {
  const [set, setSet] = useState<KeySet>('rts')
  const [listening, setListening] = useState<string>()
  const [hover, setHover] = useState<string>()
  const binds = useSettings().binds[set]
  const groups = keyGroups[set]
  const actions = groups.flatMap(g => g.actions.map(a => ({ ...a, colour: g.colour })))
  const on = (key: string) => actions.filter(a => binds[a.id] === key)
  const label = (id: string) => actions.find(a => a.id === id)!.label
  const lit = hover && (hover.startsWith('key:') ? hover.slice(4) : binds[hover])

  const assign = (key: string) => {
    if (!listening) return
    const old = binds[listening]
    const other = actions.find(a => binds[a.id] === key && a.id !== listening)
    settings.bind(set, { ...binds, [listening]: key, ...(other && { [other.id]: old }) })
    if (other) toast(`${keyName(key)} is now ${label(listening)}`, { text: `${other.label} moved to ${old ? keyName(old) : 'no key'}.` })
    setListening(undefined)
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.key === 'Escape') setListening(undefined)
    else assign(keyFromEvent(e))
  })
  useEffect(() => {
    if (!listening) return
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen, true)
    return () => removeEventListener('keydown', listen, true)
  }, [listening])

  const cap = (key: string, text: string, style?: CSSProperties) => {
    const bound = on(key)
    return (
      <button
        key={`${key}${style?.left ?? ''}`}
        type="button"
        className={cx(s.cap, bound.length > 0 && s.bound, lit === key && s.lit)}
        style={{ ...style, '--group': bound[0]?.colour } as CSSProperties}
        title={bound.map(b => b.label).join(', ') || 'Not used'}
        onPointerEnter={() => setHover(`key:${key}`)}
        onPointerLeave={() => setHover(undefined)}
        onClick={() => (listening ? assign(key) : bound.length > 0 && setListening(bound[0].id))}
      >
        {text}
      </button>
    )
  }

  return (
    <section className={s.keys}>
      <header>
        <div className={s.set}>
          <Choice
            options={[
              { id: 'rts', label: 'Commanding' },
              { id: 'fps', label: 'Playing a unit' },
            ]}
            value={set}
            onChange={id => (setSet(id as KeySet), setListening(undefined))}
          />
        </div>
        <p className={cx(listening && s.listening)}>
          {listening ? (
            <>
              Press a key for <b>{label(listening)}</b>, or click one. Esc cancels.
            </>
          ) : (
            'Click an action or a key to change it.'
          )}
        </p>
        {children}
      </header>
      <div className={s.picture}>
        <div className={s.board}>
          {caps.flatMap((row, r) => row.map(k => cap(k.key, k.label, { left: k.left * UNIT, top: (r && r + 0.25) * 52, width: k.width * UNIT - 5 })))}
        </div>
        <div className={s.mouse}>{buttons.map(([key, text]) => cap(key, text))}</div>
      </div>
      <div className={s.groups}>
        {groups.map(g => (
          <div key={g.id} style={{ '--group': g.colour } as CSSProperties}>
            <h3>{g.label}</h3>
            <Scroll>
              {g.actions.map(a => {
                const key = binds[a.id]
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={cx(listening === a.id && s.active, (hover === a.id || (lit && lit === key)) && s.shown)}
                    onPointerEnter={() => setHover(a.id)}
                    onPointerLeave={() => setHover(undefined)}
                    onClick={() => setListening(listening === a.id ? undefined : a.id)}
                  >
                    {a.label} <kbd>{listening === a.id ? '…' : key ? keyName(key) : '–'}</kbd>
                  </button>
                )
              })}
            </Scroll>
          </div>
        ))}
      </div>
    </section>
  )
}
