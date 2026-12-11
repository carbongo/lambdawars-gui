import hlwVillage from '../assets/maps/hlw_village.jpg'
import hlwAbandoned from '../assets/maps/hlw_abandoned.jpg'
import hlwWoodland from '../assets/maps/hlw_woodland.jpg'
import hlwWaste from '../assets/maps/hlw_waste.jpg'
import hlwWashedaway from '../assets/maps/hlw_washedaway.jpg'
import hlwAurora from '../assets/maps/hlw_aurora.jpg'
import hlwMetro from '../assets/maps/hlw_metro.jpg'
import hlwSynth from '../assets/maps/hlw_synth.jpg'
import hlwJungle from '../assets/maps/hlw_jungle.jpg'
import hlwMeltdown from '../assets/maps/hlw_meltdown.jpg'
import hlwFortress from '../assets/maps/hlw_fortress.jpg'
import hlwOutland from '../assets/maps/hlw_outland.jpg'
import hlwCity16 from '../assets/maps/hlw_city16.jpg'
import hlwSlums from '../assets/maps/hlw_slums.jpg'
import orHill from '../assets/maps/or_hill.jpg'
import orHotSand from '../assets/maps/or_hot_sand.jpg'
import orVillage from '../assets/maps/or_village.jpg'
import orCity from '../assets/maps/or_city.jpg'

export type ModeId = 'annihilation' | 'destroyhq' | 'overrun' | 'sandbox'
export type FactionId = 'rebels' | 'combine' | 'random'
export type Difficulty = 'easy' | 'normal' | 'hard'
export type Access = 'friends' | 'invite' | 'anyone'

export interface Spot {
  x: number
  y: number
  group: number
}

export interface GameMap {
  id: string
  name: string
  image: string
  spots: Spot[]
  setups: string[]
  author?: string
}

export interface RuleOption {
  value: string
  label: string
}

export interface Rule {
  id: string
  label: string
  options: RuleOption[]
  initial: string
  more?: boolean
}

export interface GameMode {
  id: ModeId
  name: string
  summary: string
  maps: (map: GameMap) => boolean
  teams: boolean
  rules: Rule[]
}

const onOff = (id: string, label: string, inverted = false): Rule => ({
  id,
  label,
  more: true,
  initial: 'no',
  options: [{ value: 'no', label: 'Off' }, { value: 'yes', label: 'On' }, ...(inverted ? [{ value: 'inverted', label: 'Inverted' }] : [])],
})

const crates = onOff('crates', 'Supply crates')

export const modes: GameMode[] = [
  {
    id: 'annihilation',
    name: 'Annihilation',
    summary: 'Destroy every enemy building to win.',
    maps: m => m.id.startsWith('hlw_'),
    teams: true,
    rules: [crates],
  },
  {
    id: 'destroyhq',
    name: 'Destroy HQ',
    summary: 'Take out the enemy headquarters to win.',
    maps: m => m.id.startsWith('hlw_'),
    teams: true,
    rules: [crates],
  },
  {
    id: 'overrun',
    name: 'Overrun',
    summary: 'Hold out together against waves of enemies.',
    maps: m => m.id.startsWith('or_'),
    teams: false,
    rules: [
      {
        id: 'difficulty',
        label: 'Difficulty',
        initial: 'hard',
        options: [{ value: 'easy', label: 'Easy' }, { value: 'normal', label: 'Normal' }, { value: 'hard', label: 'Hard' }],
      },
      {
        id: 'waves',
        label: 'Waves',
        initial: 'endless',
        options: [{ value: '10', label: '10' }, { value: '20', label: '20' }, { value: 'endless', label: 'Endless' }],
      },
      {
        id: 'wavetype',
        label: 'Enemies',
        initial: 'alltypes',
        more: true,
        options: [
          { value: 'random', label: 'Random' },
          { value: 'alltypes', label: 'Everything' },
          { value: 'antlions', label: 'Antlions' },
          { value: 'zombie', label: 'Zombies' },
          { value: 'combine', label: 'Combine' },
          { value: 'rebels', label: 'Rebels' },
        ],
      },
      crates,
      onOff('cameraflip', 'Camera flip'),
      onOff('armor', 'Armour', true),
      onOff('suiciders', 'Suiciders', true),
      onOff('randomeffect', 'Random effects', true),
    ],
  },
  {
    id: 'sandbox',
    name: 'Sandbox',
    summary: 'Spawn anything and experiment, no win condition.',
    maps: () => true,
    teams: false,
    rules: [],
  },
]

export const factions: { id: FactionId; name: string }[] = [
  { id: 'rebels', name: 'Rebels' },
  { id: 'combine', name: 'Combine' },
  { id: 'random', name: 'Random' },
]

export const colours = [
  { id: 'orange', name: 'Orange', hex: '#fb7e14' },
  { id: 'blue', name: 'Blue', hex: '#1464c8' },
  { id: 'teal', name: 'Teal', hex: '#008080' },
  { id: 'green', name: 'Green', hex: '#00ff00' },
  { id: 'darkred', name: 'Dark red', hex: '#800000' },
  { id: 'gold', name: 'Gold', hex: '#ddcc00' },
  { id: 'brown', name: 'Brown', hex: '#804b00' },
  { id: 'twilight', name: 'Twilight', hex: '#8866cc' },
  { id: 'sky', name: 'Sky', hex: '#00ffff' },
  { id: 'sage', name: 'Sage', hex: '#99cc99' },
  { id: 'pink', name: 'Pink', hex: '#ff8080' },
  { id: 'purple', name: 'Purple', hex: '#ff00ff' },
] as const

export type ColourId = (typeof colours)[number]['id']

export const difficulties: { id: Difficulty; name: string }[] = [
  { id: 'easy', name: 'Easy' },
  { id: 'normal', name: 'Normal' },
  { id: 'hard', name: 'Hard' },
]

export const access: { id: Access; name: string }[] = [
  { id: 'friends', name: 'Friends' },
  { id: 'invite', name: 'Invite only' },
  { id: 'anyone', name: 'Anyone' },
]

function setupsFor(spots: Spot[]) {
  const groups = new Set(spots.map(s => s.group).filter(Boolean)).size
  const per = groups ? Math.min(...[...new Set(spots.map(s => s.group))].map(g => spots.filter(s => s.group === g).length)) : 0
  const sizes = Array.from({ length: per }, (_, i) => i + 1)
  const vs = (n: number, teams: number) => Array(teams).fill(n).join('v')
  return ['FFA', ...(groups >= 2 ? sizes.map(n => vs(n, 2)) : []), ...(groups === 4 ? sizes.map(n => vs(n, 4)) : [])]
}

export const map = (id: string, name: string, image: string, spots: [number, number, number][]): GameMap => {
  const s = spots.map(([x, y, group]) => ({ x, y, group }))
  return { id, name, image, spots: s, setups: setupsFor(s) }
}

export const maps: GameMap[] = [
  map('hlw_village', 'Village', hlwVillage, [[0.157, 0.219, 1],[0.844, 0.313, 2],[0.157, 0.313, 1],[0.157, 0.172, 1],[0.844, 0.266, 2],[0.157, 0.266, 1],[0.844, 0.172, 2],[0.844, 0.219, 2]]),
  map('hlw_abandoned', 'Abandoned', hlwAbandoned, [[0.233, 0.288, 1],[0.835, 0.717, 2],[0.166, 0.288, 1],[0.768, 0.717, 2],[0.233, 0.235, 1],[0.768, 0.824, 2],[0.233, 0.181, 1],[0.768, 0.771, 2]]),
  map('hlw_woodland', 'Woodland', hlwWoodland, [[0.64, 0.838, 1],[0.493, 0.196, 2],[0.54, 0.235, 2],[0.579, 0.899, 1],[0.508, 0.149, 2],[0.596, 0.794, 1],[0.535, 0.855, 1],[0.571, 0.196, 2]]),
  map('hlw_waste', 'Waste', hlwWaste, [[0.24, 0.185, 2],[0.74, 0.824, 1],[0.824, 0.824, 1],[0.213, 0.185, 2],[0.768, 0.824, 1],[0.261, 0.185, 2],[0.185, 0.185, 2],[0.796, 0.824, 1]]),
  map('hlw_washedaway', 'Washed Away', hlwWashedaway, [[0.401, 0.138, 2],[0.401, 0.863, 1],[0.701, 0.863, 1],[0.251, 0.138, 2],[0.551, 0.863, 1],[0.701, 0.138, 2],[0.251, 0.863, 1],[0.551, 0.138, 2]]),
  map('hlw_aurora', 'Aurora', hlwAurora, [[0.218, 0.812, 2],[0.78, 0.812, 1],[0.718, 0.843, 1],[0.28, 0.78, 2],[0.78, 0.749, 1],[0.218, 0.749, 2],[0.28, 0.843, 2],[0.718, 0.78, 1]]),
  map('hlw_metro', 'Metro', hlwMetro, [[0.815, 0.786, 3],[0.186, 0.215, 1],[0.244, 0.844, 4],[0.758, 0.158, 2],[0.244, 0.158, 1],[0.758, 0.844, 3],[0.815, 0.215, 2],[0.186, 0.786, 4]]),
  map('hlw_synth', 'Synth', hlwSynth, [[0.262, 0.827, 2],[0.436, 0.11, 4],[0.827, 0.74, 1],[0.11, 0.566, 3],[0.74, 0.175, 4],[0.566, 0.892, 2],[0.175, 0.262, 3],[0.892, 0.436, 1]]),
  map('hlw_jungle', 'Jungle', hlwJungle, [[0.817, 0.374, 2],[0.358, 0.814, 4],[0.352, 0.186, 1],[0.815, 0.649, 3],[0.182, 0.648, 4],[0.607, 0.183, 2],[0.607, 0.816, 3],[0.185, 0.362, 1]]),
  map('hlw_meltdown', 'Meltdown', hlwMeltdown, [[0.226, 0.851, 2],[0.851, 0.776, 3],[0.151, 0.226, 1],[0.776, 0.851, 3],[0.226, 0.151, 1],[0.151, 0.776, 2],[0.776, 0.151, 4],[0.851, 0.226, 4]]),
  map('hlw_fortress', 'Fortress', hlwFortress, [[0.497, 0.218, 1],[0.52, 0.775, 2],[0.486, 0.775, 2],[0.554, 0.775, 2],[0.429, 0.218, 1],[0.463, 0.218, 1]]),
  map('hlw_outland', 'Outland', hlwOutland, [[0.498, 0.246, 2],[0.473, 0.731, 1],[0.23, 0.731, 1],[0.228, 0.248, 2],[0.724, 0.279, 2],[0.718, 0.71, 1]]),
  map('hlw_city16', 'City 16', hlwCity16, [[0.104, 0.578, 1],[0.098, 0.484, 1],[0.837, 0.463, 2],[0.837, 0.568, 2]]),
  map('hlw_slums', 'Slums', hlwSlums, [[0.199, 0.771, 0],[0.799, 0.215, 0]]),
  map('or_hill', 'Hill', orHill, [[0.677, 0.138, 0],[0.587, 0.138, 0],[0.508, 0.138, 0],[0.677, 0.244, 0]]),
  map('or_hot_sand', 'Hot Sand', orHotSand, [[0.53, 0.518, 0],[0.452, 0.52, 0],[0.452, 0.451, 0],[0.53, 0.447, 0]]),
  map('or_village', 'Village', orVillage, [[0.424, 0.632, 0],[0.584, 0.651, 0],[0.501, 0.695, 0]]),
  map('or_city', 'City', orCity, [[0.803, 0.442, 0],[0.346, 0.437, 0]]),
]

export const modeById = (id: ModeId) => modes.find(m => m.id === id)!
/** Maps made by players; the workshop fills it. */
export const communityMaps: GameMap[] = []
export const mapById = (id: string) => maps.find(m => m.id === id) ?? communityMaps.find(m => m.id === id) ?? maps[0]
export const colourHex = (id: ColourId) => colours.find(c => c.id === id)!.hex
