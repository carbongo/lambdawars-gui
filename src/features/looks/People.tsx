import { useState } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { career } from '../../data/matches'
import { discord, friends, player } from '../../data/mock'
import type { Person, Presence } from '../../data/types'
import { cx } from '../../lib/cx'
import { Discord } from './Discord'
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
        <em>Your profile</em>
      </button>
      <Scroll>
        {groups.map(({ label, are }) => (
          <div key={label}>
            <h3>{label}</h3>
            {friends
              .filter(f => are.includes(f.presence))
              .map(f => (
                <div key={f.id} className={cx(s.friend, f.presence === 'offline' && s.gone)}>
                  <Avatar name={f.name} src={f.avatar} size={44} />
                  <span>
                    {f.name} <small>{doing(f)}</small>
                  </span>
                  {f.presence === 'playing' && (
                    <button type="button" onClick={open('lobby/friends')}>
                      Join
                    </button>
                  )}
                  {are.includes('online') && (
                    <button type="button" disabled={invited.includes(f.id)} onClick={() => setInvited(i => [...i, f.id])}>
                      {invited.includes(f.id) ? 'Invited' : 'Invite'}
                    </button>
                  )}
                </div>
              ))}
          </div>
        ))}
      </Scroll>
      <footer>
        <Discord /> <small>{discord.online} there now</small>
      </footer>
    </section>
  )
}
