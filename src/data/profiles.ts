import { career, random } from './matches'
import { player } from './mock'
import { playedBy } from './recordings'

/** What a profile shows of anyone; the seam for the match service, which takes any player. */
export function profileOf(name: string) {
  const played = playedBy(name)
  if (name === player.name) return { name, avatar: player.avatar, me: true, since: 2021, ...career, matches: played }
  const rnd = random([...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7))
  rnd()
  const games = 60 + Math.round(rnd() * 420)
  const rebels = Math.round(games * (0.2 + rnd() * 0.6))
  return { name, avatar: undefined, me: false, since: 2020 + Math.floor(rnd() * 6), hours: Math.round(games * 0.6), games, wins: Math.round(games * (0.38 + rnd() * 0.24)), rebels, combine: games - rebels, matches: played }
}
