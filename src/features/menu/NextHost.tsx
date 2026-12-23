import { useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { cx } from '../../lib/cx'
import { Ask } from './Ask'
import s from './NextHost.module.css'

export type Someone = { id: string; name: string; avatar?: string }

/** Asked when the host leaves others behind. */
export function NextHost({ people, go, onLeave, onClose }: { people: Someone[]; go: string; onLeave: (next: Someone) => void; onClose: () => void }) {
  const [next, setNext] = useState(people[0])
  return (
    <Ask title="Who should host now?" stay="Stay" go={go} onGo={() => onLeave(next)} onClose={onClose}>
      The game carries on without you.
      <div className={s.people}>
        {people.map(p => (
          <button key={p.id} type="button" aria-pressed={p.id === next.id} className={cx(p.id === next.id && s.next)} onClick={() => setNext(p)}>
            <Avatar name={p.name} src={p.avatar} size={44} /> {p.name}
          </button>
        ))}
      </div>
    </Ask>
  )
}
