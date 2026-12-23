import { Download, Flag, LogOut, Play, Save as Disk, Settings as Gear, type LucideIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { toast } from '../../../components/ui/toast'
import * as art from '../../../data/art'
import { recordMatch } from '../../../data/matches'
import { saves } from '../../../data/saves'
import { sessionFor } from '../../../data/session'
import { settings } from '../../settings/store'
import { Ask } from '../Ask'
import { Act } from '../controls'
import { Head } from '../Head'
import { visit } from '../open'
import { SaveList } from '../SaveList'
import p from '../panes.module.css'
import s from './Game.module.css'
import { Settings } from './Settings'
import { Watching } from './Watching'

const WON_AFTER = 9000

type Panel = 'menu' | 'save' | 'load' | 'settings'

export function Game({ arg }: { arg: string }) {
  return arg.startsWith('watch-') ? <Watching id={arg.slice(6)} /> : <Playing arg={arg} />
}

function Playing({ arg }: { arg: string }) {
  const [session] = useState(() => sessionFor(arg))
  const [panel, setPanel] = useState<Panel>()
  const [asking, setAsking] = useState<'giveup' | 'leave'>()
  const [won, setWon] = useState(false)
  const { lobby } = session
  const others = lobby ? lobby.slots.filter(x => x.occupant && !x.occupant.ai && x.occupant.id !== 'me').length : 0
  const people = `${others} other ${others === 1 ? 'player' : 'players'}`
  const ends = session.host && others > 0
  const team = !!lobby && lobby.setup !== 'FFA'
  const mission = arg.startsWith('mission-')
  const finish = (victory: boolean) => visit(`results/${recordMatch(lobby, victory, session.online && (!session.host || !!settings.get().values.record))}`, { replace: true })
  const save = (text: string) => {
    toast('Game saved', { image: session.image, text })
    setPanel('menu')
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape' && !asking && !won) setPanel(!panel ? 'menu' : panel === 'menu' ? undefined : 'menu')
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])

  useEffect(() => {
    if (panel || won) return
    const id = setTimeout(() => setWon(true), WON_AFTER)
    return () => clearTimeout(id)
  }, [panel, won])

  const items: { label: string; note: string; icon: LucideIcon; hidden?: boolean; onClick: () => void }[] = [
    { label: 'Resume', note: 'Esc', icon: Play, onClick: () => setPanel(undefined) },
    { label: 'Save game', note: 'Keep your progress', icon: Disk, hidden: session.online, onClick: () => setPanel('save') },
    { label: 'Load game', note: 'Go back to a saved moment', icon: Download, hidden: session.online, onClick: () => setPanel('load') },
    { label: 'Settings', note: '', icon: Gear, onClick: () => setPanel('settings') },
    { label: 'Give up', note: team ? 'Your team loses this match' : 'You lose this match', icon: Flag, hidden: !session.online || mission, onClick: () => setAsking('giveup') },
    {
      label: session.online ? 'Leave game' : 'Quit to menu',
      note: !session.online ? 'Anything not saved is lost' : ends ? `Ends the game for ${people}` : 'The others play on without you',
      icon: LogOut,
      onClick: () => setAsking('leave'),
    },
  ]

  return (
    <section className={s.game}>
      <img src={mission || !lobby ? session.image : art.battleSquare} alt="" className={s.world} />

      {!panel && !won && (
        <button type="button" className={s.hint} onClick={() => setPanel('menu')}>
          <kbd>Esc</kbd> Menu
        </button>
      )}

      {won && (
        <div className={s.victory}>
          <h1>{mission ? 'Mission complete' : 'Victory'}</h1>
          <div>
            <Act label="See results" onClick={() => finish(true)} />
          </div>
        </div>
      )}

      {panel && !won && (
        <div className={s.paused} data-panel={panel}>
          {panel === 'menu' && (
            <div className={s.menu}>
              <small>{session.detail}</small>
              <h1>{session.title}</h1>
              <p>{session.online ? 'The game keeps running while this menu is open.' : 'Paused'}</p>
              <nav>
                {items
                  .filter(i => !i.hidden)
                  .map(({ label, note, icon: Icon, onClick }) => (
                    <button key={label} type="button" onClick={onClick}>
                      {label} <small>{note}</small> <Icon size={30} aria-hidden />
                    </button>
                  ))}
              </nav>
            </div>
          )}
          {(panel === 'save' || panel === 'load') && (
            <>
              <Head title={panel === 'save' ? 'Save game' : 'Load game'} onBack={() => setPanel('menu')} />
              <section className={p.main}>
                <SaveList
                  saves={saves}
                  onNew={panel === 'save' ? () => save(`${session.title} · just now`) : undefined}
                  onPick={x => (panel === 'save' ? save(`Replaced “${x.title}”`) : visit(`loading/${x.start}`, { replace: true }))}
                />
              </section>
            </>
          )}
          {panel === 'settings' && <Settings arg="" onBack={() => setPanel('menu')} />}
        </div>
      )}

      {asking === 'giveup' && (
        <Ask title="Give up?" stay="Keep playing" go="Give up" onGo={() => finish(false)} onClose={() => setAsking(undefined)}>
          {team ? 'Your team loses this match. Your teammates will see that you gave up.' : 'You lose this match.'}
        </Ask>
      )}
      {asking === 'leave' && (
        <Ask
          title={!session.online ? 'Quit to the menu?' : ends ? 'End the game for everyone?' : 'Leave this game?'}
          stay="Stay"
          go={ends ? 'End game' : 'Leave'}
          onGo={() => visit('play', { replace: true })}
          onClose={() => setAsking(undefined)}
        >
          {!session.online ? 'Anything since your last save is lost.' : ends ? `You are hosting. Leaving ends the match for ${people}.` : 'Your team plays on without you, and the match counts as a loss.'}
        </Ask>
      )}
    </section>
  )
}
