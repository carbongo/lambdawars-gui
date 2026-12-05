import { Button } from '../../components/ui/Button'
import { PersonRow } from '../../components/ui/PersonRow'
import { SectionLabel } from '../../components/ui/SectionLabel'
import type { Person, Presence } from '../../data/types'

const groups: { label: string; presences: Presence[]; action?: string }[] = [
  { label: 'Playing', presences: ['playing'], action: 'Join' },
  { label: 'Online', presences: ['online', 'away'], action: 'Invite' },
  { label: 'Offline', presences: ['offline'] },
]

export function FriendsList({ friends }: { friends: Person[] }) {
  return groups.map(({ label, presences, action }) => {
    const members = friends.filter(f => presences.includes(f.presence))
    if (!members.length) return null
    return (
      <section key={label}>
        <SectionLabel aside={members.length}>{label}</SectionLabel>
        <ul>
          {members.map(f => (
            <PersonRow key={f.id} person={f} action={action && <Button variant="quiet" label={action} />} />
          ))}
        </ul>
      </section>
    )
  })
}
