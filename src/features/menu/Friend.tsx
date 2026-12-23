import { Avatar } from '../../components/ui/Avatar'
import type { Person } from '../../data/types'
import { Player } from './Player'
import s from './Friend.module.css'

type FriendProps = { friend: Person; note: string; invited: boolean; onJoin?: () => void; onInvite?: () => void }

/** A friend's row; pressing it opens what you can do with them. */
export function Friend({ friend: f, note, invited, onJoin, onInvite }: FriendProps) {
  return (
    <div className={s.friend}>
      <Player row name={f.name} onJoin={onJoin} onInvite={invited ? undefined : onInvite}>
        <Avatar name={f.name} src={f.avatar} size={44} />
        <span>
          {f.name} <small>{invited && onInvite ? 'Invited' : note}</small>
        </span>
      </Player>
    </div>
  )
}
