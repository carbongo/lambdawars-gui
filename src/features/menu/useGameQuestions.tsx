import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { toast } from '../../components/ui/toast'
import { startLobby } from '../../data/session'
import { usePageActive } from '../../hooks/usePageActive'
import { playSound, startPulse } from '../../lib/sounds'
import { game, leavesOthers, others, useGame } from '../lobby/current'
import { useRunning, waitsForYou } from '../lobby/useRunning'
import { Ask } from './Ask'
import { NextHost, type Someone } from './NextHost'
import { before, setGate, visit } from './open'

type Next = { go: string; then: () => void }

let voice: 'report' | 'respond' = 'report'

const out = () => {
  const to = before()?.path === 'browse' ? 'browse' : 'play'
  game.leave()
  visit(to, { replace: true })
}

/** Runs the game being set up and asks what has to be asked before leaving it. */
export function useGameQuestions(route: string) {
  const current = useGame()
  const [next, setNext] = useState<Next>()
  const close = () => setNext(undefined)

  useRunning(({ arg, lobby }) => {
    startLobby(`lobby-${arg}`, lobby)
    close()
    game.leave()
    visit(`loading/lobby-${arg}`, { replace: true })
  })

  const calls = !!current && !current.removed && waitsForYou(current.lobby)
  /** The voice calls once, and again each time the player walks further away. */
  const active = usePageActive()
  const distance = !active ? 2 : route === 'lobby' ? 0 : 1
  const sounds = calls && distance > 0
  useEffect(() => {
    if (sounds) return startPulse()
  }, [sounds])

  const called = useRef({ distance: -1, at: -Infinity })
  useEffect(() => {
    if (!calls) return void (called.current.distance = -1)
    if (distance <= called.current.distance) return void (called.current.distance = distance)
    const id = setTimeout(
      () => {
        playSound(voice)
        voice = voice === 'report' ? 'respond' : 'report'
        called.current = { distance, at: performance.now() }
      },
      Math.max(700, called.current.at + 2500 - performance.now()),
    )
    return () => clearTimeout(id)
  }, [calls, distance])

  const matchOn = route === 'loading' || route === 'game'
  useEffect(() => {
    if (matchOn) game.leave()
  }, [matchOn])

  const gate = useEffectEvent((path: string) => {
    const now = game.get()
    if (!now || !/^(lobby|loading)\//.test(path) || path === `lobby/${now.arg}`) return false
    setNext({
      go: 'Leave',
      then: () => {
        game.leave()
        visit(path)
      },
    })
    return true
  })
  useEffect(() => {
    setGate(path => gate(path))
    return () => setGate(undefined)
  }, [])

  const lobby = current?.lobby
  const leave = (heir?: Someone) => {
    if (heir) toast(`${heir.name} is now the host`, { text: `You left ${lobby!.name}.` })
    next!.then()
    close()
  }

  const questions = current?.removed ? (
    <Ask
      title="The host removed you"
      go="Find another game"
      onGo={() => {
        game.leave()
        visit('browse', { replace: route === 'lobby' })
      }}
      onClose={() => (route === 'lobby' ? out() : game.leave())}
    >
      You’re no longer in {current.lobby.name}. Plenty of other games are waiting.
    </Ask>
  ) : (
    next &&
    lobby &&
    (leavesOthers(lobby) ? (
      <NextHost people={others(lobby)} go={next.go} onLeave={leave} onClose={close} />
    ) : (
      <Ask title={`Leave ${lobby.offline ? 'your game' : lobby.name}?`} stay="Stay" go={next.go} onGo={() => leave()} onClose={close}>
        You can be in one game at a time.
      </Ask>
    ))
  )

  return {
    questions,
    leaveGame: () => (lobby && leavesOthers(lobby) ? setNext({ go: 'Leave', then: out }) : out()),
    /** Whether quitting needs its own question first. */
    quit: () => {
      if (!lobby || !leavesOthers(lobby)) return false
      setNext({ go: 'Quit game', then: route === 'lobby' ? out : game.leave })
      return true
    },
  }
}
