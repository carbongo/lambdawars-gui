import { ExternalLink } from 'lucide-react'
import { cx } from '../../../lib/cx'
import { cleanTitle, eventDate, events, kindLabel, type SteamEvent } from '../../events/events'
import { Head } from '../Head'
import { Scroll } from '../kit'
import { visit } from '../open'
import s from './News.module.css'

const headline = (e: SteamEvent) => cleanTitle(e.title).replace(/^Lambda Wars (?=(patch|update|mini))/i, '')
const upper = (text: string) => text[0].toUpperCase() + text.slice(1)

export function News({ arg }: { arg: string }) {
  const event = events.find(e => e.id === arg) ?? events[0]
  return (
    <>
      <Head title="News" parent="home" />
      <nav className={s.list}>
        <Scroll>
          {events.map(e => (
            <button key={e.id} type="button" className={cx(e === event && s.picked)} onClick={() => visit(`events/${e.id}`, { replace: true })}>
              {upper(headline(e))}
              <small>{eventDate(e.date)}</small>
            </button>
          ))}
        </Scroll>
      </nav>
      <Article key={event.id} event={event} />
    </>
  )
}

function Article({ event: e }: { event: SteamEvent }) {
  return (
    <article className={s.article}>
      <Scroll>
        {e.image && (
          <div className={s.cover}>
            <img src={e.image} alt="" className={s.blurred} />
            <img src={e.image} alt="" />
          </div>
        )}
        <div className={s.text}>
          <small>
            {kindLabel[e.kind]} · {eventDate(e.date)}
          </small>
          <h1>{cleanTitle(e.title)}</h1>
          {e.subtitle && <p className={s.lead}>{e.subtitle}</p>}
          {e.body
            .filter((b, i) => b.t !== 'img' || !e.image || (i > 0 && b.src !== e.image))
            .map((b, i) =>
              b.t === 'img' ? (
                <img key={i} src={b.src} alt="" loading="lazy" />
              ) : b.t === 'h' ? (
                <h2 key={i}>{b.text}</h2>
              ) : (
                <p key={i} className={cx((b.t === 'li' || b.text.startsWith('- ')) && s.item)}>
                  {b.text.replace(/^- /, '')}
                </p>
              ),
            )}
          <a href={e.url} target="_blank" rel="noreferrer">
            <ExternalLink size={22} aria-hidden /> Comments on Steam
          </a>
        </div>
      </Scroll>
    </article>
  )
}
