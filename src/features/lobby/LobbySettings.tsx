import { ChevronDown, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Picker, PickerOption } from '../../components/ui/Picker'
import { Segmented } from '../../components/ui/Segmented'
import { access, communityMaps, mapById, maps, modeById, modes, type GameMap, type Rule } from '../../data/game'
import { isAdded, useWorkshop } from '../workshop/store'
import { cx } from '../../lib/cx'
import type { Action, Lobby } from './model'
import styles from './LobbySettings.module.css'

const setupLabel = (s: string) => (s === 'FFA' ? 'Free for all' : s)

type Props = { lobby: Lobby; dispatch: (a: Action) => void; editable: boolean }

export function LobbySettings({ lobby, dispatch, editable }: Props) {
  const [more, setMore] = useState(false)
  useWorkshop()
  const community = communityMaps.filter(m => mode.maps(m) && isAdded(m.id))
  const mode = modeById(lobby.mode)
  const map = mapById(lobby.map)
  const essential = mode.rules.filter(r => !r.more)
  const extra = mode.rules.filter(r => r.more)
  const changed = extra.filter(r => lobby.rules[r.id] !== r.initial).length
  const setRule = (id: string) => (editable ? (value: string) => dispatch({ type: 'rule', id, value }) : undefined)
  const rule = (r: Rule) => (
    <Field key={r.id} label={r.label}>
      {r.options.length > 4 ? (
        <Picker label={r.label} disabled={!editable} className={styles.select} trigger={<span>{r.options.find(o => o.value === lobby.rules[r.id])?.label}</span>}>
          {close =>
            r.options.map(o => (
              <PickerOption key={o.value} selected={o.value === lobby.rules[r.id]} onClick={() => (setRule(r.id)?.(o.value), close())}>
                {o.label}
              </PickerOption>
            ))
          }
        </Picker>
      ) : (
        <Segmented options={r.options.map(o => ({ id: o.value, label: o.label }))} value={lobby.rules[r.id]} onChange={setRule(r.id)} />
      )}
    </Field>
  )

  const mapOption = (close: () => void) => (m: GameMap) => (
    <button
      key={m.id}
      type="button"
      className={cx(styles.mapOption, m.id === map.id && styles.mapCurrent)}
      onClick={() => (dispatch({ type: 'map', map: m.id }), close())}
    >
      <img src={m.image} alt="" loading="lazy" />
      <span>
        {m.name}
        <small>
          <Users size={12} aria-hidden /> {m.spots.length}
        </small>
      </span>
      {m.author && <em className={styles.mapAuthor}>by {m.author}</em>}
    </button>
  )

  return (
    <div className={styles.settings}>
      <Field label="Mode">
        <Picker label="Mode" disabled={!editable} className={styles.big} trigger={<span>{mode.name}</span>}>
          {close =>
            modes.map(m => (
              <PickerOption
                key={m.id}
                selected={m.id === mode.id}
                onClick={() => {
                  dispatch({ type: 'mode', mode: m.id, map: m.maps(map) ? map.id : maps.find(m.maps)!.id })
                  close()
                }}
              >
                <span className={styles.modeOption}>
                  <b>{m.name}</b>
                  <small>{m.summary}</small>
                </span>
              </PickerOption>
            ))
          }
        </Picker>
        <p className={styles.summary}>{mode.summary}</p>
      </Field>

      <Field label="Map">
        <Picker
          label="Map"
          disabled={!editable}
          className={styles.big}
          trigger={
            <span className={styles.mapValue}>
              {map.name}
              <small>
                <Users size={14} aria-hidden /> {map.spots.length}
              </small>
            </span>
          }
        >
          {close => (
            <div className={styles.mapGrid}>
              {maps.filter(mode.maps).map(mapOption(close))}
              {community.length > 0 && <span className={styles.mapGroup}>Added from the Workshop</span>}
              {community.map(mapOption(close))}
            </div>
          )}
        </Picker>
      </Field>

      {mode.teams && (
        <Field label="Teams">
          <Segmented
            options={map.setups.map(s => ({ id: s, label: setupLabel(s) }))}
            value={lobby.setup}
            onChange={editable ? setup => dispatch({ type: 'setup', setup }) : undefined}
          />
        </Field>
      )}

      {essential.map(rule)}

      {!lobby.offline && (
        <Field label="Who can join">
          <Segmented options={access.map(a => ({ id: a.id, label: a.name }))} value={lobby.access} onChange={editable ? a => dispatch({ type: 'access', access: a }) : undefined} />
        </Field>
      )}

      {extra.length > 0 && (
        <div className={styles.more}>
          <button type="button" className={styles.moreToggle} aria-expanded={more} onClick={() => setMore(m => !m)}>
            More rules
            {changed > 0 && <span className={styles.badge}>{changed}</span>}
            <ChevronDown size={18} className={cx(styles.caret, more && styles.open)} aria-hidden />
          </button>
          {more && <div className={styles.moreBody}>{extra.map(rule)}</div>}
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
    </div>
  )
}
