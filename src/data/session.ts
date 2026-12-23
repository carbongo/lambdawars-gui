import type { Lobby } from '../features/lobby/model'
import { resolveLobby } from './lobbies'
import { missionById } from './missions'
import { mapById, modeById } from './game'
import { lobbyOf, recordingById } from './recordings'
import * as art from './art'

export interface Session {
  title: string
  detail: string
  image: string
  lobby?: Lobby
  online: boolean
  host: boolean
}

let started: { arg: string; lobby: Lobby } | undefined

export const startLobby = (arg: string, lobby: Lobby) => void (started = { arg, lobby })

/** What the loading screen and the game are running: `lobby-<lobby arg>`, `mission-<id>`, `tutorial`, `keeper` or `watch-<match id>`. */
export function sessionFor(arg: string): Session {
  if (arg.startsWith('mission-')) {
    const m = missionById(arg.slice(8))
    return { title: m.name, detail: 'Campaign', image: m.image, online: false, host: true }
  }
  if (arg === 'tutorial') return { title: 'Tutorial', detail: 'Learn to build, gather and command', image: art.rebelOutpost, online: false, host: true }
  if (arg === 'keeper') return { title: 'Swarm Keeper', detail: 'Bonus game', image: art.antlion, online: false, host: true }
  const lobby = arg.startsWith('watch-') ? lobbyOf(recordingById(arg.slice(6))) : started?.arg === arg ? started.lobby : resolveLobby(arg.replace(/^lobby-/, ''))
  const map = mapById(lobby.map)
  return {
    title: map.name,
    detail: `${arg.startsWith('watch-') ? 'Watching · ' : ''}${modeById(lobby.mode).name} · ${lobby.setup === 'FFA' ? 'Free for all' : lobby.setup}`,
    image: map.image,
    lobby,
    online: !lobby.offline,
    host: lobby.host === 'me',
  }
}
