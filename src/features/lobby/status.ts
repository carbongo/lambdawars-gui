import { modeById } from '../../data/game'
import { me } from '../../data/lobbies'
import { occupants, type Lobby } from './model'

const names = (list: string[]) => (list.length > 2 ? `${list.length} players` : list.join(' and '))

export function status(lobby: Lobby) {
  const people = occupants(lobby)
  const notReady = people.filter(o => !o.ai && !o.ready && o.id !== lobby.host)
  const open = lobby.slots.length - people.length
  const min = modeById(lobby.mode).teams && !lobby.offline ? 2 : 1
  if (lobby.starting) return { text: 'Starting the game', canStart: false }
  if (people.length < min) return { text: 'Waiting for another player or an AI', canStart: false }
  if (notReady.length) return { text: `Waiting for ${names(notReady.map(o => (o.id === me.id ? 'you' : o.name)).sort((a, b) => Number(b === 'you') - Number(a === 'you')))} to get ready`, canStart: false }
  return { text: open && !lobby.offline ? `Everyone's ready · ${open} open` : "Everyone's ready", canStart: true }
}
