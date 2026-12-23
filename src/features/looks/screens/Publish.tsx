import { Check, FileUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from '../../../components/ui/toast'
import { map as makeMap } from '../../../data/game'
import { player } from '../../../data/mock'
import { localMaps, screenshots, type ItemKind, type Visibility, type WorkshopItem } from '../../../data/workshop'
import { cx } from '../../../lib/cx'
import { useWorkshop, workshop } from '../../workshop/store'
import { Act, Plain } from '../controls'
import { Head } from '../Head'
import { Choice } from '../kit'
import { visit } from '../open'
import { Overview } from '../Overview'
import p from '../panes.module.css'
import s from './Publish.module.css'

const pretty = (file: string) =>
  file
    .replace(/^(hlw|or|sp)_|_v\d+$/g, '')
    .split('_')
    .map(w => w[0].toUpperCase() + w.slice(1))
    .join(' ')

const audiences: { id: Visibility; label: string; hint: string }[] = [
  { id: 'everyone', label: 'Everyone', hint: 'Anyone can find it and add it.' },
  { id: 'friends', label: 'Friends', hint: 'Only your friends can see it.' },
  { id: 'me', label: 'Only me', hint: 'Hidden. Good for testing.' },
]

export function Publish({ arg }: { arg: string }) {
  const existing = useWorkshop().items.find(i => i.id === arg && i.mine)
  const [file, setFile] = useState(existing?.map.id)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [kind, setKind] = useState<ItemKind>(existing?.kind ?? 'map')
  const [picture, setPicture] = useState(existing?.preview ?? screenshots[0])
  const [overview, setOverview] = useState<'none' | 'making' | 'ready'>(existing ? 'ready' : 'none')
  const [audience, setAudience] = useState<Visibility>(existing?.visibility ?? 'everyone')
  const [note, setNote] = useState('')

  const local = localMaps.find(m => m.file === file)
  const base = existing?.map ?? (local && makeMap(local.file, pretty(local.file), local.map.image, local.map.spots.map(x => [x.x, x.y, x.group])))
  const missing = !base ? 'Pick a map first' : !title.trim() ? 'Give it a name' : overview !== 'ready' ? 'Make the overview' : undefined

  const pick = (next: string) => {
    if (!title || title === pretty(file ?? '')) setTitle(pretty(next))
    setFile(next)
    setOverview('none')
  }
  const make = () => {
    setOverview('making')
    setTimeout(() => setOverview('ready'), 1400)
  }
  const share = () => {
    const item: WorkshopItem = {
      ...(existing ?? { id: `new-${file}`, author: player.name, mine: true, rating: 0, votes: 0, added: 0, sizeMb: 24, created: '2026-12-11' }),
      kind,
      title: title.trim(),
      description,
      preview: picture,
      map: { ...base!, name: title.trim() },
      updated: '2026-12-11',
      visibility: audience,
    }
    workshop.publish(item, () => toast(existing ? 'Update shared' : 'Your map is shared', { image: picture, text: item.title }))
    visit('workshop/mine', { replace: true })
  }

  return (
    <>
      <Head title={existing ? `Update ${existing.title}` : 'Share your map'} parent="workshop" />
      <div className={s.steps}>
        <Step n={1} title="Pick the map" done={!!base}>
          {existing ? (
            <p className={s.linked}>
              Uses <b>{existing.map.id}</b> from your maps folder.
            </p>
          ) : (
            <div className={s.files}>
              {localMaps.map(m => (
                <button key={m.file} type="button" className={cx(file === m.file && s.picked)} onClick={() => pick(m.file)}>
                  <img src={m.map.image} alt="" />
                  <span>
                    {pretty(m.file)}
                    <small>
                      {m.map.spots.length} players · {m.file}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Step>

        <Step n={2} title="Say what it is" done={!!title.trim()}>
          <Choice
            options={[
              { id: 'map', label: 'A map to play on' },
              { id: 'mission', label: 'A mission with a story' },
            ]}
            value={kind}
            onChange={k => setKind(k as ItemKind)}
          />
          <input value={title} maxLength={128} placeholder="Name" aria-label="Name" onChange={e => setTitle(e.target.value)} />
          <textarea value={description} maxLength={8000} placeholder="How does it play? Who is it for?" aria-label="Description" onChange={e => setDescription(e.target.value)} />
          {existing && <input value={note} placeholder="What changed?" aria-label="What changed?" onChange={e => setNote(e.target.value)} />}
        </Step>

        <Step n={3} title="Add pictures" done={overview === 'ready'}>
          <div className={s.pictures}>
            {screenshots.map(x => (
              <button key={x} type="button" className={cx(picture === x && s.picked)} aria-label="Use this picture" onClick={() => setPicture(x)}>
                <img src={x} alt="" />
              </button>
            ))}
          </div>
          <div className={s.tools}>
            <Plain label="Your own picture" icon={FileUp} onClick={() => toast('Pick a picture', { text: 'JPG or PNG, at least 1280 × 720.', icon: FileUp })} />
            <Plain
              label={overview === 'ready' ? 'Make the overview again' : overview === 'making' ? 'Making the overview…' : 'Make the overview'}
              disabled={!base || overview === 'making'}
              className={cx(base && overview === 'none' && s.next)}
              onClick={make}
            />
          </div>
        </Step>

        <Step n={4} title="Who can see it" done>
          <Choice options={audiences} value={audience} onChange={a => setAudience(a as Visibility)} />
          <p className={s.hint}>{audiences.find(a => a.id === audience)!.hint}</p>
        </Step>
      </div>

      <aside className={p.side}>
        <img src={picture} alt="" className={s.preview} />
        <div className={s.card}>
          <div className={p.about}>
            <h2>{title || 'Your map'}</h2>
            <p>
              <b>by {player.name}</b>
            </p>
            <p className={s.description}>{description || 'How others will see it.'}</p>
          </div>
          {base && overview === 'ready' ? <Overview map={base} size={280} spots={kind === 'map'} /> : <span className={cx(s.blank, overview === 'making' && s.making)}>{overview === 'making' ? 'Making the overview…' : 'The map from above goes here'}</span>}
        </div>
        <div className={p.foot}>
          <Act label={existing ? 'Share update' : 'Share'} note={missing ?? `Seen by ${audience === 'me' ? 'only you' : audience}`} disabled={!!missing} onClick={share} />
        </div>
      </aside>
    </>
  )
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: ReactNode }) {
  return (
    <section className={cx(done && s.done)}>
      <h2>
        <i>{done ? <Check size={24} aria-label="Done" /> : n}</i> {title}
      </h2>
      {children}
    </section>
  )
}
