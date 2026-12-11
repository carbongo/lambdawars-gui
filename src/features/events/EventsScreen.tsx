import { ArrowLeft, ExternalLink } from 'lucide-react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import * as art from '../../data/art'
import { cx } from '../../lib/cx'
import { cleanTitle, eventDate, events, kindLabel, type SteamEvent } from './events'
import styles from './EventsScreen.module.css'

const pool = [art.battleSquare, art.battleField, art.rebelBase, art.combineBase, art.battleDesert, art.rebelVillage, art.hunters]
const cover = (e: SteamEvent) => e.image ?? pool[Number(e.id.slice(-3)) % pool.length]

type EventsScreenProps = { arg: string; onOpen: (id: string) => void; onList: () => void }

export function EventsScreen({ arg, onOpen, onList }: EventsScreenProps) {
  const open = events.find(e => e.id === arg)
  const [latest, ...rest] = events

  return (
    <section className={styles.events}>
      <KeyArt images={[art.battleField]} index={0} blurred />
      {open ? (
        <Reader event={open} onOpen={onOpen} onList={onList} />
      ) : (
        <div className={styles.overview}>
          <h1 className={styles.heading}>Events</h1>
          <button type="button" className={styles.hero} onClick={() => onOpen(latest.id)}>
            <span className={styles.heroArt} style={{ backgroundImage: `url(${cover(latest)})` }} />
            <span className={styles.heroText}>
              <Kind event={latest} />
              <b>{cleanTitle(latest.title)}</b>
              <span>{latest.summary}</span>
              <small>{eventDate(latest.date)}</small>
            </span>
          </button>
          <div className={styles.grid}>
            {rest.map(e => (
              <Card key={e.id} event={e} onOpen={onOpen} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function Kind({ event }: { event: SteamEvent }) {
  return <span className={cx(styles.kind, styles[event.kind])}>{kindLabel[event.kind]}</span>
}

function Card({ event: e, onOpen, current }: { event: SteamEvent; onOpen: (id: string) => void; current?: boolean }) {
  return (
    <button type="button" className={cx(styles.card, current && styles.current)} onClick={() => onOpen(e.id)}>
      <span className={styles.thumb} style={{ backgroundImage: `url(${cover(e)})` }} />
      <span className={styles.cardText}>
        <Kind event={e} />
        <b>{cleanTitle(e.title)}</b>
        <small>{eventDate(e.date)}</small>
      </span>
    </button>
  )
}

function Reader({ event: e, onOpen, onList }: { event: SteamEvent; onOpen: (id: string) => void; onList: () => void }) {
  return (
    <div className={styles.reader}>
      <nav className={styles.side}>
        <Button variant="quiet" icon={ArrowLeft} label="All events" onClick={onList} />
        <div className={styles.sideList}>
          {events.map(x => (
            <Card key={x.id} event={x} onOpen={onOpen} current={x === e} />
          ))}
        </div>
      </nav>
      <article key={e.id} className={styles.article}>
        {e.image && <img className={styles.cover} src={e.image} alt="" />}
        <div className={styles.meta}>
          <Kind event={e} />
          <span>{eventDate(e.date)}</span>
        </div>
        <h1>{cleanTitle(e.title)}</h1>
        {e.subtitle && <p className={styles.subtitle}>{e.subtitle}</p>}
        <div className={styles.body}>
          {e.body
            .filter(b => b.t !== 'img' || b.src !== e.image)
            .map((b, i) =>
              b.t === 'img' ? (
                <img key={i} src={b.src} alt="" loading="lazy" />
              ) : b.t === 'h' ? (
                <h2 key={i}>{b.text}</h2>
              ) : b.t === 'li' || b.text.startsWith('- ') ? (
                <p key={i} className={styles.li}>
                  {b.text.replace(/^- /, '')}
                </p>
              ) : (
                <p key={i}>{b.text}</p>
              ),
            )}
        </div>
        <a className={styles.steam} href={e.url} target="_blank" rel="noreferrer">
          <ExternalLink size={16} aria-hidden /> Comments on Steam
        </a>
      </article>
    </div>
  )
}
