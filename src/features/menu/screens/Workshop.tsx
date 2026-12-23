import { Check, Plus, Upload } from 'lucide-react'
import { useState } from 'react'
import type { ItemKind, WorkshopItem } from '../../../data/workshop'
import { cx } from '../../../lib/cx'
import { useWorkshop, workshop } from '../../workshop/store'
import { Act, Plain, Search } from '../controls'
import { Drop, Scroll } from '../kit'
import { open } from '../open'
import { Overview } from '../Overview'
import { Tabs } from '../Tabs'
import p from '../panes.module.css'
import s from './Workshop.module.css'

type List = 'all' | 'added' | 'mine'

const sorts: { label: string; by: (a: WorkshopItem, b: WorkshopItem) => number }[] = [
  { label: 'Most added', by: (a, b) => b.added - a.added },
  { label: 'Best liked', by: (a, b) => b.rating - a.rating },
  { label: 'Newest', by: (a, b) => b.updated.localeCompare(a.updated) },
]
const kinds: { id?: ItemKind; label: string }[] = [{ label: 'All kinds' }, { id: 'map', label: 'Maps' }, { id: 'mission', label: 'Missions' }]

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const format = new Intl.NumberFormat('en').format
const byline = (i: WorkshopItem) => `by ${i.mine ? 'you' : i.author}`

export function Workshop({ arg }: { arg: string }) {
  const { items, added, upload } = useWorkshop()
  const [list, setList] = useState<List>(arg === 'mine' || arg === 'added' ? arg : 'all')
  const [kind, setKind] = useState(kinds[arg === 'missions' ? 2 : 0])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(sorts[0])
  const [picked, setPicked] = useState<string>()
  const shown = items
    .filter(i => (list === 'added' ? added.has(i.id) : list === 'mine' ? i.mine : !i.mine || i.visibility === 'everyone'))
    .filter(i => !kind.id || i.kind === kind.id)
    .filter(i => `${i.title} ${i.author} ${i.description}`.toLowerCase().includes(query.toLowerCase()))
    .toSorted(sort.by)
  const chosen = shown.find(i => i.id === picked) ?? shown[0]

  return (
    <>
      <div className={s.head}>
        <Tabs<List>
          tabs={[
            { id: 'all', label: 'Everything' },
            { id: 'added', label: <>Added <small>{added.size}</small></> },
            { id: 'mine', label: 'Yours' },
          ]}
          value={list}
          onChange={setList}
        />
        <div className={s.drop}>
          <Drop label="Kind" value={kind.label}>
            {kinds.map(k => (
              <button key={k.label} type="button" onClick={() => setKind(k)}>
                {k.label}
              </button>
            ))}
          </Drop>
        </div>
        <div className={s.drop}>
          <Drop label="Sort" value={sort.label}>
            {sorts.map(x => (
              <button key={x.label} type="button" onClick={() => setSort(x)}>
                {x.label}
              </button>
            ))}
          </Drop>
        </div>
        <Search value={query} hint="Name or maker" onChange={setQuery} />
      </div>

      <section className={p.main}>
        {upload ? (
          <div className={s.upload}>
            Sharing {upload.title} <small>{Math.round(upload.progress)}%, you can keep playing</small>
            <i style={{ width: `${upload.progress}%` }} />
          </div>
        ) : (
          <button type="button" className={s.share} onClick={open('publish')}>
            <Upload size={26} aria-hidden /> Share your map <small>Made one in the editor? Let others play it.</small>
          </button>
        )}
        {shown.length ? (
          <Scroll className={s.grid}>
            {shown.map(i => (
              <button key={i.id} type="button" className={cx(i === chosen && s.picked)} onClick={() => setPicked(i.id)}>
                <img src={i.preview} alt="" />
                {added.has(i.id) && (
                  <em>
                    <Check size={20} aria-hidden /> Added
                  </em>
                )}
                <b>{i.title}</b>
                <small>
                  {i.kind === 'mission' ? 'Mission' : `${i.map.spots.length} players`} <span>{i.votes ? `${i.rating}% liked` : 'New'}</span>
                </small>
              </button>
            ))}
          </Scroll>
        ) : (
          <Nothing query={query} list={list} onClear={() => (setQuery(''), setKind(kinds[0]), setList(query ? list : 'all'))} />
        )}
      </section>

      {chosen && <Chosen key={chosen.id} item={chosen} added={added.has(chosen.id)} />}
    </>
  )
}

function Nothing({ query, list, onClear }: { query: string; list: List; onClear: () => void }) {
  const mine = list === 'mine' && !query
  return (
    <div className={p.empty}>
      <h2>{query ? `Nothing matches “${query}”` : mine ? 'You haven’t shared anything yet' : 'Nothing here yet'}</h2>
      {query ? 'Try another word.' : mine ? 'Made a map in the editor? Share it with everyone.' : 'Add maps from Everything and they appear here.'}
      <Plain label={query ? 'Clear the search' : 'See everything'} onClick={onClear} />
    </div>
  )
}

function Chosen({ item: i, added }: { item: WorkshopItem; added: boolean }) {
  const play = open(i.kind === 'mission' ? `mission/${i.map.id}` : `lobby/host-annihilation@${i.map.id}`)
  return (
    <aside className={p.side}>
      <div className={s.top}>
        <Overview map={i.map} size={396} spots={i.kind === 'map'} />
        <dl>
          <dt>Liked by</dt>
          <dd>{i.votes ? `${i.rating}%` : 'New'}</dd>
          <dt>Added by</dt>
          <dd>{format(i.added)}</dd>
          <dt>{i.kind === 'map' ? 'Players' : 'Kind'}</dt>
          <dd>{i.kind === 'map' ? `Up to ${i.map.spots.length}` : 'Mission'}</dd>
          <dt>Updated</dt>
          <dd>{day(i.updated)}</dd>
          <dt>Size</dt>
          <dd>{i.sizeMb} MB</dd>
        </dl>
      </div>
      <div className={p.about}>
        <h2>{i.title}</h2>
        <p>
          <b>{byline(i)}</b>
        </p>
        <Scroll>
          <p>{i.description}</p>
        </Scroll>
      </div>
      <div className={p.foot}>
        {i.mine ? (
          <Plain label="Update" onClick={open(`publish/${i.id}`)} />
        ) : (
          added && <Plain label="Remove" onClick={() => workshop.toggle(i.id)} />
        )}
        {added || i.mine ? (
          <Act label="Play" note={i.kind === 'mission' ? 'Start this mission' : 'Set up a game on it'} onClick={play} />
        ) : (
          <Act label={<span className={s.plus}><Plus size={40} aria-hidden /> Add</span>} note={i.kind === 'mission' ? 'Shows up in your campaign' : 'Shows up when you set up a game'} onClick={() => workshop.toggle(i.id)} />
        )}
      </div>
    </aside>
  )
}
