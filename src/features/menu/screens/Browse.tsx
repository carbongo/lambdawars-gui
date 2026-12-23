import { Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { toast } from '../../../components/ui/toast'
import { colourHex, mapById, modeById, modes, type ModeId } from '../../../data/game'
import { friendNames, openLobbies } from '../../../data/lobbies'
import { itemForMap } from '../../../data/workshop'
import { cx } from '../../../lib/cx'
import { occupants, type Lobby } from '../../lobby/model'
import { isAdded, useWorkshop, workshop } from '../../workshop/store'
import { Act, Plain, Search, Switch } from '../controls'
import { Ground } from '../Ground'
import { Head } from '../Head'
import { Drop, Scroll } from '../kit'
import { visit } from '../open'
import { teamsLabel } from '../teams'
import p from '../panes.module.css'
import s from './Browse.module.css'

const fill = (l: Lobby) => occupants(l).length
const full = (l: Lobby) => fill(l) === l.slots.length
const friendsIn = (l: Lobby) => occupants(l).filter(o => friendNames.has(o.name)).map(o => o.name)

function getMap(id: string) {
  const item = itemForMap(id)
  if (!item || isAdded(id)) return
  workshop.toggle(item.id)
  toast(`${item.title} added`, { image: item.preview, text: `A map by ${item.author}, now in your maps.` })
}

const join = (l: Lobby) => {
  if (l.newer) return
  getMap(l.map)
  visit(`lobby/join-${l.id}`)
}

export function Browse() {
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<ModeId>()
  const [hideFull, setHideFull] = useState(false)
  const [picked, setPicked] = useState<string>()
  const list = openLobbies
    .filter(l => !mode || l.mode === mode)
    .filter(l => !hideFull || !full(l))
    .filter(l => `${l.name} ${mapById(l.map).name}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(full(a)) - Number(full(b)) || friendsIn(b).length - friendsIn(a).length || fill(b) / b.slots.length - fill(a) / a.slots.length)
  const chosen = list.find(l => l.id === picked) ?? list[0]
  const clear = () => (setQuery(''), setMode(undefined), setHideFull(false))

  return (
    <>
      <Head title="Browse games" parent="play">
        <Switch label="Hide full games" on={hideFull} onChange={setHideFull} />
        <div className={s.mode}>
          <Drop label="Mode" value={mode ? modeById(mode).name : 'All modes'}>
            <button type="button" onClick={() => setMode(undefined)}>
              All modes
            </button>
            {modes.map(m => (
              <button key={m.id} type="button" onClick={() => setMode(m.id)}>
                {m.name}
              </button>
            ))}
          </Drop>
        </div>
        <Search value={query} hint="Name or map" onChange={setQuery} />
      </Head>

      <section className={p.main}>
        <div className={cx(p.titles, s.cols)}>
          <span>Game</span>
          <span>Map</span>
          <span>Mode</span>
          <span>Players</span>
        </div>
        {list.length ? (
          <Scroll>
            {list.map(l => (
              <button key={l.id} type="button" className={cx(p.row, s.cols, l === chosen && p.picked, full(l) && s.full)} onClick={() => setPicked(l.id)} onDoubleClick={() => join(l)}>
                <span className={s.name}>
                  {l.name} {friendsIn(l).length > 0 && <small>{friendsIn(l).join(' and ')}</small>}
                </span>
                <span className={s.where}>
                  <img src={mapById(l.map).image} alt="" /> {mapById(l.map).name}
                </span>
                <span>
                  {modeById(l.mode).name} <small>{teamsLabel(l)}</small>
                </span>
                <span className={s.seats}>
                  <i>
                    {l.slots.map(x => (
                      <u key={x.id} style={x.occupant && { background: colourHex(x.occupant.colour) }} />
                    ))}
                  </i>
                  {l.newer ? 'Update' : full(l) ? 'Full' : `${fill(l)} of ${l.slots.length}`}
                </span>
              </button>
            ))}
          </Scroll>
        ) : (
          <div className={p.empty}>
            <h2>No games match</h2>
            Try another mode, or host your own.
            <Plain label="Show all games" onClick={clear} />
          </div>
        )}
      </section>

      {chosen && <Chosen key={chosen.id} lobby={chosen} />}
    </>
  )
}

function Chosen({ lobby }: { lobby: Lobby }) {
  useWorkshop()
  const [hovered, setHovered] = useState<string>()
  const map = mapById(lobby.map)
  return (
    <aside className={p.side}>
      <div className={s.top}>
        <Ground lobby={lobby} size={396} hovered={hovered} onHover={setHovered} />
        <ul>
          {lobby.slots.map(({ id, occupant: o }) => (
            <li key={id} className={cx(!o && s.open, hovered === id && s.lit)} onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered(undefined)}>
              <u style={o && { background: colourHex(o.colour) }} /> {o ? o.name : 'Open'} {o && friendNames.has(o.name) && <small>Friend</small>}
            </li>
          ))}
        </ul>
      </div>
      <div className={p.about}>
        <h2>{lobby.name}</h2>
        <p>
          <b>{map.name}</b> · {modeById(lobby.mode).name} · {teamsLabel(lobby)}
        </p>
        {map.author && !isAdded(lobby.map) && (
          <p className={p.note}>
            <Download size={24} aria-hidden /> A map by {map.author}. You get it when you join.
          </p>
        )}
        {lobby.newer && (
          <p className={p.note}>
            <RefreshCw size={24} aria-hidden /> This game has a newer version of Lambda Wars. Restart Steam to update, then join.
          </p>
        )}
      </div>
      <div className={p.foot}>
        <Act
          label={lobby.newer ? 'Update needed' : full(lobby) ? 'Watch' : 'Join game'}
          note={lobby.newer ? undefined : full(lobby) ? 'Every place is taken' : `${lobby.slots.length - fill(lobby)} open`}
          disabled={lobby.newer}
          onClick={() => join(lobby)}
        />
      </div>
    </aside>
  )
}
