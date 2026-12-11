import { Check, Download, Heart, RefreshCw, Search, Users } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Segmented'
import { colourHex, mapById, maps, modeById, modes, type ModeId } from '../../data/game'
import { itemForMap } from '../../data/workshop'
import { toast } from '../../components/ui/toast'
import { isAdded, workshop } from '../workshop/store'
import { friendNames, openLobbies } from '../../data/lobbies'
import { cx } from '../../lib/cx'
import { occupants, type Lobby } from '../lobby/model'
import styles from './BrowseScreen.module.css'

const fill = (l: Lobby) => occupants(l).length
const full = (l: Lobby) => fill(l) === l.slots.length
function getMap(mapId: string) {
  const item = itemForMap(mapId)
  if (!item || isAdded(mapId)) return
  workshop.toggle(item.id)
  toast(`${item.title} added`, { image: item.preview, text: `A map by ${item.author}, now in your maps.` })
}

const friendsIn = (l: Lobby) => occupants(l).filter(o => friendNames.has(o.name)).map(o => o.name)
const label = (l: Lobby) => (l.setup === 'FFA' ? (modeById(l.mode).teams ? 'Free for all' : 'Co-op') : l.setup)

export function BrowseScreen({ onJoin }: { onJoin: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<ModeId | 'all'>('all')
  const [hideFull, setHideFull] = useState(false)
  const list = useMemo(
    () =>
      openLobbies
        .filter(l => mode === 'all' || l.mode === mode)
        .filter(l => !hideFull || !full(l))
        .filter(l => `${l.name} ${mapById(l.map).name}`.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => Number(full(a)) - Number(full(b)) || friendsIn(b).length - friendsIn(a).length || fill(b) / b.slots.length - fill(a) / a.slots.length),
    [query, mode, hideFull],
  )
  const [picked, setPicked] = useState(list[0]?.id)
  const selected = list.find(l => l.id === picked) ?? list[0]

  return (
    <section className={styles.browse}>
      <KeyArt images={maps.map(m => m.image)} index={selected ? maps.indexOf(mapById(selected.map)) : 0} blurred />

      <header className={styles.head}>
        <h1 className={styles.title}>Browse games</h1>
        <label className={styles.search}>
          <Search size={18} aria-hidden />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name or map" />
        </label>
        <Segmented
          options={[{ id: 'all' as const, label: 'All' }, ...modes.map(m => ({ id: m.id, label: m.name }))]}
          value={mode}
          onChange={setMode}
        />
        <button type="button" className={cx(styles.toggle, hideFull && styles.on)} aria-pressed={hideFull} onClick={() => setHideFull(h => !h)}>
          <span className={styles.box}>{hideFull && <Check size={14} aria-hidden />}</span>
          Hide full games
        </button>
      </header>

      <ul className={styles.list}>
        {list.map(l => {
          const map = mapById(l.map)
          return (
            <li key={l.id}>
              <button
                type="button"
                className={cx(styles.row, l.id === selected?.id && styles.selected, full(l) && styles.full)}
                onClick={() => setPicked(l.id)}
                onDoubleClick={() => !l.newer && onJoin(l.id)}
              >
                <img className={styles.thumb} src={map.image} alt="" />
                <span className={styles.main}>
                  <b>{l.name}</b>
                  <small>
                    {modeById(l.mode).name} · {label(l)} · {map.name}
                  </small>
                </span>
                {friendsIn(l).length > 0 ? (
                  <span className={styles.friends} title={friendsIn(l).join(', ')}>
                    <Heart size={14} aria-hidden /> {friendsIn(l).join(' & ')}
                  </span>
                ) : (
                  <span />
                )}
                <Seats lobby={l} />
                <span className={styles.count}>
                  {l.newer ? 'Update' : full(l) ? 'Full' : `${fill(l)}/${l.slots.length}`}
                </span>
              </button>
            </li>
          )
        })}
        {!list.length && <li className={styles.empty}>No games match. Try another mode or host your own.</li>}
      </ul>

      {selected && (
        <aside key={selected.id} className={styles.detail}>
          <div className={styles.preview}>
            <img src={mapById(selected.map).image} alt="" />
            {selected.slots.map(s => {
              const spot = mapById(selected.map).spots[s.spot]
              return (
                <span
                  key={s.id}
                  className={cx(styles.dot, !s.occupant && styles.dotOpen)}
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, '--colour': s.occupant ? colourHex(s.occupant.colour) : 'transparent' } as CSSProperties}
                />
              )
            })}
          </div>
          <h2 className={styles.detailName}>{selected.name}</h2>
          <p className={styles.detailSub}>
            {modeById(selected.mode).name} · {label(selected)} · {mapById(selected.map).name}
          </p>
          {mapById(selected.map).author && !isAdded(selected.map) && (
            <p className={styles.note}>
              <Download size={16} aria-hidden />
              {mapById(selected.map).name} is made by {mapById(selected.map).author}. We’ll get it for you when you join.
            </p>
          )}
          {selected.newer && (
            <p className={styles.note}>
              <RefreshCw size={16} aria-hidden />
              This game runs a newer version of Lambda Wars. Restart Steam to update, then join.
            </p>
          )}
          <ul className={styles.people}>
            {occupants(selected).map(o => (
              <li key={o.id} style={{ '--colour': colourHex(o.colour) } as CSSProperties}>
                <Avatar name={o.name} size={28} />
                {o.ai ? 'AI' : o.name}
                {friendNames.has(o.name) && <Heart size={14} className={styles.heart} aria-label="Friend" />}
              </li>
            ))}
          </ul>
          <Button
            variant="cta"
            icon={full(selected) || selected.newer ? undefined : Users}
            label={selected.newer ? 'Update needed' : full(selected) ? 'Watch' : 'Join game'}
            disabled={selected.newer}
            onClick={() => (getMap(selected.map), onJoin(selected.id))}
          />
        </aside>
      )}
    </section>
  )
}

function Seats({ lobby }: { lobby: Lobby }) {
  return (
    <span className={styles.seats}>
      {lobby.slots.map(s => (
        <span key={s.id} className={cx(styles.seat, !s.occupant && styles.seatOpen)} style={{ '--colour': s.occupant ? colourHex(s.occupant.colour) : undefined } as CSSProperties} />
      ))}
    </span>
  )
}
