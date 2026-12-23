import { emojis, withEmojis } from '../../data/emojis'
import s from './Emojis.module.css'

export function Said({ text }: { text: string }) {
  return withEmojis(text).map((part, i) => (typeof part === 'string' ? part : <img key={i} src={part.picture} alt={part.code} className={s.emoji} />))
}

export function Emojis({ onPick }: { onPick: (emoji: (typeof emojis)[number]) => void }) {
  return (
    <div className={s.emojis} role="group" aria-label="Emojis" onPointerDown={e => e.preventDefault()}>
      {emojis.map(e => (
        <button key={e.code} type="button" aria-label={e.code} data-code={e.code} onClick={() => onPick(e)}>
          <img src={e.picture} alt="" className={s.emoji} />
        </button>
      ))}
    </div>
  )
}
