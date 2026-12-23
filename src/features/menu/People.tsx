import { useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { career } from '../../data/matches'
import { friends, player } from '../../data/mock'
import type { Person, Presence } from '../../data/types'
import { cx } from '../../lib/cx'
import { Friend } from './Friend'
import { Scroll } from './kit'
import { open } from './open'
import s from './People.module.css'

const groups: { label: string; are: Presence[] }[] = [
  { label: 'Playing', are: ['playing'] },
  { label: 'In the menu', are: ['online', 'away'] },
  { label: 'Not here', are: ['offline'] },
]
const doing = (f: Person) => f.activity ?? (f.presence === 'away' ? 'Away' : 'Free to play')

export function People({ className }: { className?: string }) {
  const [invited, setInvited] = useState<string[]>([])
  return (
    <section className={cx(s.people, className)} aria-label="Friends">
      <button type="button" className={s.me} onClick={open('profile')}>
        <Avatar name={player.name} src={player.avatar} size={64} />
        <span>
          {player.name} <small>{career.wins} wins</small>
        </span>
        <em>View my profile</em>
      </button>
      <Scroll>
        {groups.map(({ label, are }) => (
          <div key={label} className={cx(are.includes('offline') && s.gone)}>
            <h3>{label}</h3>
            {friends
              .filter(f => are.includes(f.presence))
              .map(f => (
                <Friend
                  key={f.id}
                  friend={f}
                  note={doing(f)}
                  invited={invited.includes(f.id)}
                  onJoin={f.presence === 'playing' ? open('lobby/friends') : undefined}
                  onInvite={are.includes('online') ? () => setInvited(i => [...i, f.id]) : undefined}
                />
              ))}
          </div>
        ))}
      </Scroll>
    </section>
  )
}
