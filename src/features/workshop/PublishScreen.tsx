import { Check, FileUp, LoaderCircle, Map as MapIcon, Wand2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Segmented'
import { toast } from '../../components/ui/toast'
import * as art from '../../data/art'
import { map as makeMap } from '../../data/game'
import { player } from '../../data/mock'
import { localMaps, screenshots, type ItemKind, type Visibility, type WorkshopItem } from '../../data/workshop'
import { cx } from '../../lib/cx'
import { ItemCard } from './ItemCard'
import { MapPreview } from './MapPreview'
import { useWorkshop, workshop } from './store'
import styles from './PublishScreen.module.css'

const pretty = (file: string) =>
  file
    .replace(/^(hlw|or|sp)_/, '')
    .replace(/_v\d+$/, '')
    .split('_')
    .map(w => w[0].toUpperCase() + w.slice(1))
    .join(' ')

const visibility: { id: Visibility; label: string; hint: string }[] = [
  { id: 'everyone', label: 'Everyone', hint: 'Anyone can find it and add it.' },
  { id: 'friends', label: 'Friends', hint: 'Only your friends can see it.' },
  { id: 'me', label: 'Only me', hint: 'Hidden. Good for testing.' },
]

type PublishScreenProps = { arg: string; onDone: () => void }

export function PublishScreen({ arg, onDone }: PublishScreenProps) {
  const existing = useWorkshop().items.find(i => i.id === arg && i.mine)
  const [file, setFile] = useState<string | null>(existing?.map.id ?? null)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [kind, setKind] = useState<ItemKind>(existing?.kind ?? 'map')
  const [picture, setPicture] = useState(existing?.preview ?? screenshots[0])
  const [overview, setOverview] = useState<'none' | 'making' | 'ready'>(existing ? 'ready' : 'none')
  const [shown, setShown] = useState<Visibility>(existing?.visibility ?? 'everyone')
  const [note, setNote] = useState('')

  const local = localMaps.find(m => m.file === file)
  const base = existing?.map ?? (local && makeMap(local.file, title || pretty(local.file), local.map.image, local.map.spots.map(s => [s.x, s.y, s.group])))
  const item: WorkshopItem | undefined = base && {
    id: existing?.id ?? String(Date.now()),
    kind,
    title: title || pretty(file!),
    author: player.name,
    mine: true,
    description,
    preview: picture,
    map: { ...base, name: title || base.name },
    rating: existing?.rating ?? 0,
    votes: existing?.votes ?? 0,
    added: existing?.added ?? 0,
    sizeMb: existing?.sizeMb ?? 24,
    created: existing?.created ?? '2026-12-11',
    updated: '2026-12-11',
    visibility: shown,
  }
  const ready = !!item && title.trim().length > 0 && overview === 'ready'

  const makeOverview = () => {
    setOverview('making')
    setTimeout(() => setOverview('ready'), 1400)
  }

  const share = () => {
    if (!item) return
    workshop.publish(item, () => toast(existing ? 'Update shared' : 'Your map is shared', { image: item.preview, text: item.title }))
    onDone()
  }

  return (
    <section className={styles.publish}>
      <KeyArt images={[art.ritual]} index={0} blurred />

      <div className={styles.form}>
        <h1>{existing ? `Update ${existing.title}` : 'Share your map'}</h1>

        <Step n={1} title="Pick the map" done={!!file}>
          {existing ? (
            <p className={styles.linked}>
              <Check size={18} aria-hidden /> Uses <b>{existing.map.id}</b> from your maps folder
            </p>
          ) : (
            <div className={styles.files}>
              {localMaps.map(m => (
                <button key={m.file} type="button" className={cx(styles.file, file === m.file && styles.on)} onClick={() => (setFile(m.file), !title && setTitle(pretty(m.file)))}>
                  <img src={m.map.image} alt="" />
                  <span>
                    <b>{pretty(m.file)}</b>
                    <small>
                      {m.file} · {m.map.spots.length} players
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Step>

        <Step n={2} title="Name it and say what it is" done={!!title.trim()}>
          <Segmented
            options={[
              { id: 'map', label: 'A map to play on' },
              { id: 'mission', label: 'A mission with a story' },
            ]}
            value={kind}
            onChange={setKind}
          />
          <label className={styles.field}>
            <span>
              Name <small>{title.length} / 128</small>
            </span>
            <input value={title} maxLength={128} placeholder="What should people call it?" onChange={e => setTitle(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span>
              Description <small>{description.length} / 8000</small>
            </span>
            <textarea value={description} maxLength={8000} rows={3} placeholder="How does it play? Who is it for?" onChange={e => setDescription(e.target.value)} />
          </label>
          {existing && (
            <label className={styles.field}>
              <span>What changed?</span>
              <input value={note} placeholder="Shown to everyone who added it" onChange={e => setNote(e.target.value)} />
            </label>
          )}
        </Step>

        <Step n={3} title="Add pictures" done={overview === 'ready'}>
          <div className={styles.pictures}>
            {screenshots.map(s => (
              <button key={s} type="button" className={cx(styles.shot, picture === s && styles.on)} style={{ backgroundImage: `url(${s})` }} onClick={() => setPicture(s)} aria-label="Use this picture" />
            ))}
            <button type="button" className={styles.choose} onClick={() => toast('Pick a picture', { text: 'JPG or PNG, at least 1280 × 720.', icon: FileUp })}>
              <FileUp size={22} aria-hidden />
              Your own
            </button>
          </div>
          <div className={styles.overviewRow}>
            <span className={styles.overviewText}>
              <b>Overview</b>
              <small>A top-down picture with the start spots, made from your map.</small>
            </span>
            <Button
              variant="outline"
              small
              icon={overview === 'making' ? LoaderCircle : Wand2}
              label={overview === 'ready' ? 'Make it again' : overview === 'making' ? 'Making…' : 'Make it'}
              disabled={!file || overview === 'making'}
              className={cx(overview === 'making' && styles.spinning)}
              onClick={makeOverview}
            />
          </div>
        </Step>

        <Step n={4} title="Who can see it" done>
          <Segmented options={visibility.map(v => ({ id: v.id, label: v.label }))} value={shown} onChange={setShown} />
          <p className={styles.hint}>{visibility.find(v => v.id === shown)!.hint}</p>
        </Step>

        <div className={styles.submit}>
          <Button variant="cta" label={existing ? 'Share update' : 'Share'} disabled={!ready} onClick={share} />
          {!ready && <span className={styles.hint}>{!file ? 'Pick a map first.' : !title.trim() ? 'Give it a name.' : 'Make the overview.'}</span>}
        </div>
      </div>

      <aside className={styles.preview}>
        <span className={styles.previewLabel}>How others will see it</span>
        {item ? (
          <>
            <ItemCard item={item} added={false} preview />
            <div className={styles.overviewBox}>
              {overview === 'ready' ? (
                <MapPreview map={item.map} />
              ) : (
                <span className={cx(styles.placeholder, overview === 'making' && styles.making)}>
                  <MapIcon size={40} aria-hidden />
                  {overview === 'making' ? 'Making the overview…' : 'No overview yet'}
                </span>
              )}
            </div>
          </>
        ) : (
          <span className={styles.placeholder}>
            <MapIcon size={40} aria-hidden />
            Pick a map to see a preview
          </span>
        )}
      </aside>
    </section>
  )
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: ReactNode }) {
  return (
    <section className={styles.step}>
      <h2>
        <span className={cx(styles.n, done && styles.done)}>{done ? <Check size={16} aria-hidden /> : n}</span>
        {title}
      </h2>
      <div className={styles.stepBody}>{children}</div>
    </section>
  )
}
