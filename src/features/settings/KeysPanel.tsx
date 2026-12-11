import { useEffect, useState, type CSSProperties } from 'react'
import { Segmented } from '../../components/ui/Segmented'
import { toast } from '../../components/ui/toast'
import { cx } from '../../lib/cx'
import { keyboardRows, keyFromEvent, keyGroups, keyName, type KeySet } from './keys'
import { settings, useSettings } from './store'
import styles from './KeysPanel.module.css'

const UNITS = 18.5
const ROWS = 6.4

export function KeysPanel() {
  const [set, setSet] = useState<KeySet>('rts')
  const [listening, setListening] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const binds = useSettings().binds[set]
  const groups = keyGroups[set]
  const actionsByKey = new Map<string, { id: string; label: string; colour: string }[]>()
  for (const g of groups)
    for (const a of g.actions) {
      const key = binds[a.id]
      if (key) actionsByKey.set(key, [...(actionsByKey.get(key) ?? []), { id: a.id, label: a.label, colour: g.colour }])
    }
  const label = (id: string) => groups.flatMap(g => g.actions).find(a => a.id === id)!.label
  const hoveredKey = hover && (hover.startsWith('key:') ? hover.slice(4) : binds[hover])

  const assign = (key: string) => {
    if (!listening) return
    const previous = binds[listening]
    const other = Object.entries(binds).find(([id, k]) => k === key && id !== listening)?.[0]
    settings.bind(set, { ...binds, [listening]: key, ...(other ? { [other]: previous } : {}) })
    if (other) toast(`${keyName(key)} is now ${label(listening)}`, { text: `${label(other)} moved to ${previous ? keyName(previous) : 'no key'}.` })
    setListening(null)
  }

  useEffect(() => {
    if (!listening) return
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.key === 'Escape') return setListening(null)
      assign(keyFromEvent(e))
    }
    addEventListener('keydown', onKey, { capture: true })
    return () => removeEventListener('keydown', onKey, { capture: true })
  })

  const cap = (key: string, text: string, style?: CSSProperties) => {
    const bound = actionsByKey.get(key)
    return (
      <button
        key={`${key}${style?.left ?? ''}`}
        type="button"
        className={cx(styles.key, bound && styles.bound, hoveredKey === key && styles.lit, listening && styles.pick)}
        style={{ ...style, '--group': bound?.[0].colour } as CSSProperties}
        title={bound ? bound.map(b => b.label).join(', ') : 'Not used'}
        onPointerEnter={() => setHover(`key:${key}`)}
        onPointerLeave={() => setHover(null)}
        onClick={() => (listening ? assign(key) : bound && setListening(bound[0].id))}
      >
        {text}
      </button>
    )
  }

  return (
    <div className={styles.keys}>
      <div className={styles.top}>
        <Segmented
          options={[
            { id: 'rts', label: 'Commanding' },
            { id: 'fps', label: 'Playing a unit' },
          ]}
          value={set}
          onChange={id => (setSet(id), setListening(null))}
        />
        <p className={cx(styles.prompt, listening && styles.listening)}>
          {listening ? (
            <>
              Press a key for <b>{label(listening)}</b>, or click one below. Esc cancels.
            </>
          ) : (
            'Click an action or a key to change it.'
          )}
        </p>
      </div>

      <div className={styles.picture}>
        <div className={styles.board} style={{ aspectRatio: `${UNITS} / ${ROWS}` }}>
          {keyboardRows.flatMap((row, r) => {
            let x = 0
            return row.map(k => {
              x += k.gap ?? 0
              const left = x
              x += k.w ?? 1
              const top = r === 0 ? 0 : r + 0.4
              return cap(k.key, k.label ?? keyName(k.key), {
                left: `${(left / UNITS) * 100}%`,
                top: `${(top / ROWS) * 100}%`,
                width: `${((k.w ?? 1) / UNITS) * 100}%`,
                height: `${(1 / ROWS) * 100}%`,
              })
            })
          })}
        </div>
        <div className={styles.mouse}>
          {cap('MOUSE1', 'L', { gridArea: 'l' })}
          {cap('MOUSE2', 'R', { gridArea: 'r' })}
          {cap('MWHEELUP', '▲', { gridArea: 'u' })}
          {cap('MWHEELDOWN', '▼', { gridArea: 'd' })}
          <span className={styles.body} />
        </div>
      </div>

      <div className={styles.groups}>
        {groups.map(g => (
          <section key={g.id} className={styles.group} style={{ '--group': g.colour } as CSSProperties}>
            <h3>{g.label}</h3>
            <div className={cx(styles.actions, g.id === 'abilities' && styles.grid)}>
              {g.actions.map(a => {
                const key = binds[a.id]
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={cx(styles.action, listening === a.id && styles.active, hover === a.id && styles.lit)}
                    onPointerEnter={() => setHover(a.id)}
                    onPointerLeave={() => setHover(null)}
                    onClick={() => setListening(listening === a.id ? null : a.id)}
                  >
                    <span>{a.label}</span>
                    <kbd className={cx(!key && styles.unset)}>{listening === a.id ? '…' : key ? keyName(key) : 'Not set'}</kbd>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
