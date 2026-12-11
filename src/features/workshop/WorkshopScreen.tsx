import { Calendar, Check, HardDrive, Pencil, Play, Plus, Search, ThumbsUp, Upload, Users, X } from 'lucide-react'
import { useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import { Picker, PickerOption } from '../../components/ui/Picker'
import { Segmented } from '../../components/ui/Segmented'
import * as art from '../../data/art'
import type { ItemKind, WorkshopItem } from '../../data/workshop'
import { ItemCard } from './ItemCard'
import { MapPreview } from './MapPreview'
import { useWorkshop, workshop } from './store'
import styles from './WorkshopScreen.module.css'

type List = 'all' | 'added' | 'mine'
type Sort = 'popular' | 'rated' | 'new'

const sorts: { id: Sort; label: string; by: (a: WorkshopItem, b: WorkshopItem) => number }[] = [
  { id: 'popular', label: 'Most added', by: (a, b) => b.added - a.added },
  { id: 'rated', label: 'Best liked', by: (a, b) => b.rating - a.rating },
  { id: 'new', label: 'Newest', by: (a, b) => b.updated.localeCompare(a.updated) },
]

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const format = new Intl.NumberFormat('en').format

type WorkshopScreenProps = { arg: string; onPublish: (id?: string) => void; onPlay: (item: WorkshopItem) => void }

export function WorkshopScreen({ arg, onPublish, onPlay }: WorkshopScreenProps) {
  const { items, added, upload } = useWorkshop()
  const [list, setList] = useState<List>(arg === 'mine' ? 'mine' : arg === 'added' ? 'added' : 'all')
  const [kind, setKind] = useState<'all' | ItemKind>(arg === 'missions' ? 'mission' : 'all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('popular')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const shown = items
    .filter(i => (list === 'added' ? added.has(i.id) : list === 'mine' ? i.mine : !i.mine || i.visibility === 'everyone'))
    .filter(i => kind === 'all' || i.kind === kind)
    .filter(i => !query || `${i.title} ${i.author} ${i.description}`.toLowerCase().includes(query.toLowerCase()))
    .sort(sorts.find(s => s.id === sort)!.by)
  const selected = shown.find(i => i.id === selectedId) ?? shown[0]

  return (
    <section className={styles.workshop}>
      <KeyArt images={[art.ritual]} index={0} blurred />

      <header className={styles.head}>
        <div>
          <h1>Workshop</h1>
          <p>Maps and missions made by players. Add one and it shows up when you set up a game.</p>
        </div>
        <Button variant="outline" small icon={Upload} label="Share your map" onClick={() => onPublish()} />
      </header>

      {upload && (
        <div className={styles.upload}>
          <img src={upload.image} alt="" />
          <span>
            <b>Sharing {upload.title}</b>
            <small>{Math.round(upload.progress)}% · you can keep playing</small>
          </span>
          <span className={styles.uploadBar}>
            <span style={{ width: `${upload.progress}%` }} />
          </span>
        </div>
      )}

      <div className={styles.controls}>
        <Segmented
          options={[
            { id: 'all', label: 'Everything' },
            { id: 'added', label: `Added · ${added.size}` },
            { id: 'mine', label: 'Yours' },
          ]}
          value={list}
          onChange={setList}
        />
        <Segmented
          options={[
            { id: 'all', label: 'All' },
            { id: 'map', label: 'Maps' },
            { id: 'mission', label: 'Missions' },
          ]}
          value={kind}
          onChange={setKind}
        />
        <label className={styles.search}>
          <Search size={18} aria-hidden />
          <input value={query} placeholder="Search by name or maker" onChange={e => setQuery(e.target.value)} />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={16} />
            </button>
          )}
        </label>
        <Picker label="Sort" className={styles.sort} trigger={<span>{sorts.find(s => s.id === sort)!.label}</span>}>
          {close =>
            sorts.map(s => (
              <PickerOption key={s.id} selected={s.id === sort} onClick={() => (setSort(s.id), close())}>
                {s.label}
              </PickerOption>
            ))
          }
        </Picker>
      </div>

      <div className={styles.body}>
        {shown.length ? (
          <div className={styles.grid}>
            {shown.map(i => (
              <ItemCard key={i.id} item={i} added={added.has(i.id)} selected={i === selected} onSelect={() => setSelectedId(i.id)} onToggle={() => workshop.toggle(i.id)} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <b>{query ? `Nothing matches “${query}”` : list === 'mine' ? 'You haven’t shared anything yet' : 'Nothing here yet'}</b>
            <p>{query ? 'Try another word, or look through everything.' : list === 'mine' ? 'Made a map in the editor? Share it with everyone.' : 'Add maps from Everything and they appear here.'}</p>
            {query ? (
              <Button variant="outline" small label="Clear search" onClick={() => setQuery('')} />
            ) : list === 'mine' ? (
              <Button variant="outline" small icon={Upload} label="Share your map" onClick={() => onPublish()} />
            ) : (
              <Button variant="outline" small label="See everything" onClick={() => setList('all')} />
            )}
          </div>
        )}

        {selected && (
          <aside key={selected.id} className={styles.detail}>
            <MapPreview map={selected.map} spots={selected.kind === 'map'} className={styles.minimap} />
            <span className={styles.kindLine}>
              {selected.kind === 'mission' ? 'Mission · solo' : `Map · ${selected.map.spots.length} players`}
            </span>
            <h2>{selected.title}</h2>
            <p className={styles.by}>by {selected.mine ? 'you' : selected.author}</p>
            <p className={styles.description}>{selected.description}</p>
            {selected.votes > 0 && (
              <div className={styles.rating}>
                <ThumbsUp size={16} aria-hidden />
                <span className={styles.ratingBar}>
                  <span style={{ width: `${selected.rating}%` }} />
                </span>
                <b>{selected.rating}%</b>
                <small>of {format(selected.votes)} liked it</small>
              </div>
            )}
            <ul className={styles.facts}>
              <li>
                <Users size={15} aria-hidden /> Added by {format(selected.added)}
              </li>
              <li>
                <Calendar size={15} aria-hidden /> Updated {day(selected.updated)}
              </li>
              <li>
                <HardDrive size={15} aria-hidden /> {selected.sizeMb} MB
              </li>
            </ul>
            <div className={styles.actions}>
              {selected.mine ? (
                <Button variant="accent" icon={Pencil} label="Update" onClick={() => onPublish(selected.id)} />
              ) : (
                <Button
                  variant={added.has(selected.id) ? 'quiet' : 'accent'}
                  icon={added.has(selected.id) ? Check : Plus}
                  label={added.has(selected.id) ? 'Added' : 'Add to my maps'}
                  onClick={() => workshop.toggle(selected.id)}
                />
              )}
              {added.has(selected.id) && <Button variant="quiet" icon={Play} label="Play it" onClick={() => onPlay(selected)} />}
            </div>
          </aside>
        )}
      </div>
    </section>
  )
}
