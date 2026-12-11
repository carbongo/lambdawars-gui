import { ArrowLeft, Download, Flag, LogOut, Play, Save, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { toast } from '../../components/ui/toast'
import type { Icon } from '../../components/ui/icon'
import * as art from '../../data/art'
import { recordMatch } from '../../data/matches'
import { saves } from '../../data/saves'
import { sessionFor } from '../../data/session'
import { useHotkeys } from '../../hooks/useHotkeys'
import { cx } from '../../lib/cx'
import { SaveCards } from '../saves/SaveCards'
import styles from './GameScreen.module.css'

type GameScreenProps = {
  arg: string
  onSettings: () => void
  onLoad: (start: string) => void
  onResults: (match: string) => void
  onQuit: () => void
}

type Panel = 'menu' | 'save' | 'load'
type Confirm = 'giveup' | 'leave' | null

const PLAY_FOR = 9000

export function GameScreen({ arg, onSettings, onLoad, onResults, onQuit }: GameScreenProps) {
  const [session] = useState(() => sessionFor(arg))
  const [paused, setPaused] = useState(false)
  const [panel, setPanel] = useState<Panel>('menu')
  const [confirm, setConfirm] = useState<Confirm>(null)
  const [won, setWon] = useState(false)
  const others = session.lobby ? session.lobby.slots.filter(s => s.occupant && !s.occupant.ai && s.occupant.id !== 'me').length : 0
  const teamGame = !!session.lobby && session.lobby.setup !== 'FFA'
  const mission = arg.startsWith('mission-')

  useHotkeys({ Escape: () => !confirm && (panel !== 'menu' ? setPanel('menu') : setPaused(p => !p)) })

  useEffect(() => {
    if (paused || won) return
    const id = setTimeout(() => setWon(true), PLAY_FOR)
    return () => clearTimeout(id)
  }, [paused, won])

  const finish = (victory: boolean) => onResults(recordMatch(session.lobby, victory))

  const items: { icon: Icon; label: string; detail: string; onClick: () => void; hidden?: boolean }[] = [
    { icon: Play, label: 'Resume', detail: 'Back to the battle', onClick: () => setPaused(false) },
    { icon: Save, label: 'Save game', detail: 'Keep your progress', onClick: () => setPanel('save'), hidden: session.online },
    { icon: Download, label: 'Load game', detail: 'Go back to a saved moment', onClick: () => setPanel('load'), hidden: session.online },
    { icon: Settings, label: 'Settings', detail: 'Graphics, sound, keys', onClick: onSettings },
    { icon: Flag, label: 'Give up', detail: teamGame ? 'Your team loses this match' : 'You lose this match', onClick: () => setConfirm('giveup'), hidden: !session.online || mission },
    {
      icon: LogOut,
      label: session.online ? 'Leave game' : 'Quit to menu',
      detail: session.online ? (session.host && others ? `Ends the game for ${others} other ${others === 1 ? 'player' : 'players'}` : 'The others play on without you') : 'Anything not saved is lost',
      onClick: () => setConfirm('leave'),
    },
  ]

  return (
    <section className={cx(styles.game, paused && styles.paused)}>
      <div className={styles.world} style={{ backgroundImage: `url(${mission || arg === 'tutorial' ? session.image : art.battleSquare})` }} />

      {!paused && !won && (
        <button type="button" className={styles.menuHint} onClick={() => setPaused(true)}>
          <kbd>Esc</kbd> Menu
        </button>
      )}

      {won && (
        <div className={styles.victory}>
          <span className={styles.flash} />
          <h1>{mission ? 'Mission complete' : 'Victory'}</h1>
          <Button variant="cta" label="See results" onClick={() => finish(true)} />
        </div>
      )}

      {paused && !won && (
        <div className={styles.overlay}>
          <div className={styles.panel}>
            <header className={styles.head}>
              <span>{session.detail}</span>
              <h1>{session.title}</h1>
              <p>{session.online ? 'The game keeps running while this menu is open.' : 'Paused'}</p>
            </header>

            {panel === 'menu' ? (
              <nav className={styles.items}>
                {items
                  .filter(i => !i.hidden)
                  .map(({ icon: IconSvg, label, detail, onClick }, i) => (
                    <button key={label} type="button" className={cx(styles.item, i === 0 && styles.primary)} onClick={onClick}>
                      <IconSvg size={26} aria-hidden />
                      <span>
                        <b>{label}</b>
                        <small>{detail}</small>
                      </span>
                      {i === 0 && <kbd>Esc</kbd>}
                    </button>
                  ))}
              </nav>
            ) : (
              <div className={styles.saves}>
                <Button variant="quiet" icon={ArrowLeft} label="Back" onClick={() => setPanel('menu')} />
                <SaveCards
                  saves={saves}
                  newImage={session.image}
                  onNew={panel === 'save' ? () => (toast('Game saved', { image: session.image, text: `${session.title} · just now` }), setPanel('menu')) : undefined}
                  onPick={s =>
                    panel === 'save' ? (toast('Game saved', { image: session.image, text: `Replaced “${s.title}”` }), setPanel('menu')) : onLoad(s.start)
                  }
                />
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog
        open={confirm === 'giveup'}
        icon={Flag}
        tone="danger"
        title="Give up?"
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="outline" label="Keep playing" onClick={() => setConfirm(null)} />
            <Button variant="cta" label="Give up" onClick={() => finish(false)} />
          </>
        }
      >
        {teamGame ? 'Your team loses this match. Your teammates will see that you gave up.' : 'You lose this match.'}
      </Dialog>

      <Dialog
        open={confirm === 'leave'}
        icon={LogOut}
        tone="danger"
        title={session.online ? (session.host && others ? 'End the game for everyone?' : 'Leave this game?') : 'Quit to the menu?'}
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="outline" label="Stay" onClick={() => setConfirm(null)} />
            <Button variant="cta" label={session.host && others ? 'End game' : 'Leave'} onClick={onQuit} />
          </>
        }
      >
        {session.online
          ? session.host && others
            ? `You are hosting. Leaving ends the match for ${others} other ${others === 1 ? 'player' : 'players'}.`
            : 'Your team plays on without you, and the match counts as a loss.'
          : 'Anything since your last save is lost.'}
      </Dialog>
    </section>
  )
}
