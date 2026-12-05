import type { ReactNode } from 'react'
import type { Person } from '../../data/types'
import { Avatar } from './Avatar'
import styles from './PersonRow.module.css'

type PersonRowProps = { person: Person; action?: ReactNode; compact?: boolean }

export function PersonRow({ person, action, compact }: PersonRowProps) {
  return (
    <li className={styles.row}>
      <Avatar name={person.name} src={person.avatar} presence={person.presence} size={compact ? 26 : 34} />
      <span className={styles.text}>
        <span className={styles.name}>{person.name}</span>
        {person.activity && <span className={styles.activity}>{person.activity}</span>}
      </span>
      {action && <span className={styles.action}>{action}</span>}
    </li>
  )
}
