import { useEffect, useEffectEvent } from 'react'
import { me } from '../../data/lobbies'
import { game, isHost, seated, useGame, type Current } from './current'
import { occupants, type Lobby } from './model'
import { status } from './status'

/** Keeps the game being set up going on every screen: others get ready, the host starts, the countdown runs. */
export function useRunning(onStart: (current: Current) => void) {
  const current = useGame()
  const { lobby, left, removed } = current ?? {}

  const waiting = lobby?.slots.find(x => x.occupant && x.occupant.id !== me.id && !x.occupant.ready)?.id
  useEffect(() => {
    if (!waiting) return
    const id = setTimeout(() => game.dispatch({ type: 'update', slot: waiting, patch: { ready: true } }), 900)
    return () => clearTimeout(id)
  }, [waiting, lobby?.slots])

  const removes = !!lobby?.removesYou && !removed
  useEffect(() => {
    if (!removes) return
    const id = setTimeout(game.remove, 12_000)
    return () => clearTimeout(id)
  }, [removes])

  const hostStarts = !!lobby && !isHost(lobby) && !lobby.removesYou && !lobby.starting && !!seated(lobby)?.occupant?.ready && status(lobby).canStart
  useEffect(() => {
    if (!hostStarts) return
    const id = setTimeout(() => game.dispatch({ type: 'start', starting: true }), 1500)
    return () => clearTimeout(id)
  }, [hostStarts])

  const starting = !!lobby?.starting
  const go = useEffectEvent(() => onStart(current!))
  useEffect(() => {
    if (!starting) return
    if (left === 0) return go()
    const id = setTimeout(game.tick, 1000)
    return () => clearTimeout(id)
  }, [starting, left])
}

/** Everyone is ready and only this player holds the game up: not ready themselves, or the host who can start. */
export function waitsForYou(lobby: Lobby) {
  if (lobby.starting || lobby.offline) return false
  if (isHost(lobby)) return status(lobby).canStart && occupants(lobby).some(o => !o.ai && o.id !== me.id)
  const slot = seated(lobby)
  return !!slot && !slot.occupant!.ready && occupants(lobby).every(o => o.id === me.id || o.ready || o.id === lobby.host)
}

/** The game in a few words, for wherever it is waiting. */
export function glance({ lobby, left }: Current) {
  if (lobby.starting) return `Starting in ${left}`
  return waitsForYou(lobby) ? 'Waiting for you' : `${occupants(lobby).length} of ${lobby.slots.length}`
}
