import { ArrowLeft, Eye, LoaderCircle, UserMinus, UserPlus } from 'lucide-react'
import { Dialog } from '../../components/ui/Dialog'
import { useEffect, useEffectEvent, useReducer, useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import { mapById, maps, modeById } from '../../data/game'
import { me, resolveLobby } from '../../data/lobbies'
import { ChatPanel } from '../social/ChatPanel'
import { LobbySettings } from './LobbySettings'
import { MapStage } from './MapStage'
import { occupants, reduce, type Lobby } from './model'
import { SlotList } from './SlotList'
import styles from './LobbyScreen.module.css'

type LobbyScreenProps = { arg: string; onLeave: () => void; onInvite: () => void; onStart: (lobby: Lobby) => void }

const names = (list: string[]) => (list.length > 2 ? `${list.length} players` : list.join(' and '))

function status(lobby: Lobby) {
  const people = occupants(lobby)
  const notReady = people.filter(o => !o.ai && !o.ready && o.id !== lobby.host)
  const open = lobby.slots.length - people.length
  const min = modeById(lobby.mode).teams && !lobby.offline ? 2 : 1
  if (lobby.starting) return { text: 'Starting the game', canStart: false }
  if (people.length < min) return { text: 'Waiting for another player or an AI', canStart: false }
  if (notReady.length) return { text: `Waiting for ${names(notReady.map(o => (o.id === me.id ? 'you' : o.name)).sort((a, b) => Number(b === 'you') - Number(a === 'you')))} to get ready`, canStart: false }
  return { text: open && !lobby.offline ? `Everyone's ready · ${open} open` : "Everyone's ready", canStart: true }
}

export function LobbyScreen({ arg, onLeave, onInvite, onStart }: LobbyScreenProps) {
  const [lobby, dispatch] = useReducer(reduce, arg, resolveLobby)
  const [hovered, setHovered] = useState<string | null>(null)
  const countdown = useCountdown(lobby.starting)
  const isHost = lobby.host === me.id
  const seat = lobby.slots.find(s => s.occupant?.id === me.id)
  const map = mapById(lobby.map)
  const mode = modeById(lobby.mode)
  const { text, canStart } = status(lobby)
  const loading = lobby.starting && countdown === 0
  const start = useEffectEvent(() => onStart(lobby))
  const [removed, setRemoved] = useState(false)
  const seated = lobby.slots.some(s => s.occupant?.id === me.id)

  useEffect(() => {
    if (!lobby.removesYou || !seated) return
    const id = setTimeout(() => setRemoved(true), 12000)
    return () => clearTimeout(id)
  }, [lobby.removesYou, seated])

  useEffect(() => {
    if (!loading) return
    const id = setTimeout(start, 900)
    return () => clearTimeout(id)
  }, [loading])

  return (
    <section className={styles.lobby}>
      <KeyArt images={maps.map(m => m.image)} index={maps.indexOf(map)} blurred />

      <header className={styles.head}>
        <Button variant="quiet" icon={ArrowLeft} label="Leave" className={styles.leave} onClick={onLeave} />
        <div className={styles.title}>
          {isHost && !lobby.offline ? (
            <input
              className={styles.name}
              value={lobby.name}
              maxLength={50}
              aria-label="Game name"
              onChange={e => dispatch({ type: 'rename', name: e.target.value })}
            />
          ) : (
            <h1 className={styles.name}>{lobby.offline ? 'Practice game' : lobby.name}</h1>
          )}
          <p className={styles.sub}>
            {mode.name} · {map.name} · {lobby.setup === 'FFA' ? (mode.teams ? 'Free for all' : `${lobby.slots.length} players`) : lobby.setup}
          </p>
        </div>
      </header>

      <div className={styles.players}>
        <SlotList lobby={lobby} dispatch={dispatch} hovered={hovered} onHover={setHovered} />
        {!lobby.offline && (
          <div className={styles.chat}>
            <ChatPanel
              author={me.name}
              initial={[{ id: 'w', author: '', system: true, text: isHost ? 'Invite friends or wait for players to join.' : `You joined ${lobby.name}. Good luck, have fun!`, time: '' }]}
            />
          </div>
        )}
      </div>

      <MapStage lobby={lobby} dispatch={dispatch} hovered={hovered} onHover={setHovered}>
        {lobby.starting && (
          <div className={styles.countdown}>
            {loading ? (
              <span className={styles.loading}>Loading {map.name}…</span>
            ) : (
              <span key={countdown} className={styles.number}>
                {countdown}
              </span>
            )}
          </div>
        )}
      </MapStage>

      <aside className={styles.side}>
        <LobbySettings lobby={lobby} dispatch={dispatch} editable={isHost && !lobby.starting} />

        <div className={styles.actions}>
          <p className={styles.status}>
            {lobby.starting && <LoaderCircle className={styles.spin} size={18} aria-hidden />}
            {text}
          </p>
          {!lobby.offline && (
            <div className={styles.secondary}>
              <Button variant="quiet" icon={UserPlus} label="Invite friends" onClick={onInvite} />
              {seat && <Button variant="quiet" icon={Eye} label="Watch" onClick={() => dispatch({ type: 'watch', me })} />}
            </div>
          )}
          {loading ? null : lobby.starting ? (
            <Button variant="outline" label="Cancel" onClick={() => dispatch({ type: 'start', starting: false })} />
          ) : isHost ? (
            <Button variant="cta" label="Start game" disabled={!canStart} onClick={() => dispatch({ type: 'start', starting: true })} />
          ) : seat ? (
            <Button
              variant={seat.occupant!.ready ? 'outline' : 'cta'}
              label={seat.occupant!.ready ? 'Not ready' : 'Ready'}
              onClick={() => dispatch({ type: 'update', slot: seat.id, patch: { ready: !seat.occupant!.ready } })}
            />
          ) : (
            <p className={styles.hint}>Pick an open spot to play.</p>
          )}
        </div>
      </aside>
      <Dialog
        open={removed}
        icon={UserMinus}
        title="The host removed you"
        onClose={onLeave}
        actions={<Button variant="cta" label="Find another game" onClick={onLeave} />}
      >
        You’re no longer in {lobby.name}. Plenty of other games are waiting.
      </Dialog>
    </section>
  )
}

const COUNTDOWN = 5

function useCountdown(running: boolean) {
  const [left, setLeft] = useState(COUNTDOWN)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setLeft(n => Math.max(0, n - 1)), 1000)
    return () => {
      clearInterval(id)
      setLeft(COUNTDOWN)
    }
  }, [running])
  return left
}
