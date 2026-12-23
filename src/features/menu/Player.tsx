import { Crown, UserRound, X } from 'lucide-react'
import { use, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Ask } from './Ask'
import { Drop } from './kit'
import { Stage } from './stage'

type PlayerProps = { name: string; ai?: boolean; children: ReactNode; onHost?: () => void; onRemove?: () => void }

const seeProfile = (name: string) => window.open(`https://steamcommunity.com/search/users/#text=${encodeURIComponent(name)}`, '_blank', 'noopener')

/** A player's name that opens what you can do with them. */
export function Player({ name, ai, children, onHost, onRemove }: PlayerProps) {
  const [asking, setAsking] = useState<'host' | 'remove'>()
  const stage = use(Stage)
  const close = () => setAsking(undefined)
  const answer = (then: () => void) => () => {
    close()
    then()
  }
  if (ai && !onRemove) return children
  return (
    <>
      <Drop quiet label={name} value={children}>
        {onHost && (
          <button type="button" onClick={() => setAsking('host')}>
            <Crown size={24} aria-hidden /> Make host
          </button>
        )}
        {!ai && (
          <button type="button" title="Opens Steam in your browser" onClick={() => seeProfile(name)}>
            <UserRound size={24} aria-hidden /> View profile
          </button>
        )}
        {onRemove && (
          <button type="button" onClick={ai ? onRemove : () => setAsking('remove')}>
            <X size={24} aria-hidden /> Remove
          </button>
        )}
      </Drop>
      {asking &&
        createPortal(
          asking === 'host' ? (
            <Ask title={`Make ${name} the host?`} stay="Cancel" go="Make host" onGo={answer(onHost!)} onClose={close}>
              {name} will choose the rules and start the game. Only {name} can give it back.
            </Ask>
          ) : (
            <Ask title={`Remove ${name}?`} stay="Keep" go="Remove" onGo={answer(onRemove!)} onClose={close}>
              {name} leaves this game and can’t join it again.
            </Ask>
          ),
          stage.current!,
        )}
    </>
  )
}
