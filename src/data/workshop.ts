import * as art from './art'
import { communityMaps, map, maps, type GameMap } from './game'

export type ItemKind = 'map' | 'mission'
export type Visibility = 'everyone' | 'friends' | 'me'

export interface WorkshopItem {
  id: string
  kind: ItemKind
  title: string
  author: string
  mine?: boolean
  description: string
  preview: string
  map: GameMap
  rating: number
  votes: number
  added: number
  sizeMb: number
  created: string
  updated: string
  visibility: Visibility
}

const base = (id: string) => maps.find(m => m.id === id)!
const item = (
  id: string,
  kind: ItemKind,
  file: string,
  title: string,
  author: string,
  like: string,
  preview: string,
  rating: number,
  votes: number,
  added: number,
  description: string,
  extra: Partial<WorkshopItem> = {},
): WorkshopItem => {
  const from = base(like)
  return {
    id,
    kind,
    title,
    author,
    description,
    preview,
    map: { ...map(file, title, from.image, from.spots.map(s => [s.x, s.y, s.group])), author },
    rating,
    votes,
    added,
    sizeMb: 18 + (Number(id) % 40),
    created: '2025-03-14',
    updated: '2026-10-02',
    visibility: 'everyone',
    ...extra,
  }
}

export const workshopItems: WorkshopItem[] = [
  item('3101', 'map', 'hlw_canyon_run', 'Canyon Run', 'Kestrel', 'hlw_woodland', art.battleDesert, 94, 412, 8120, 'A long canyon with two high roads and a river crossing in the middle. Built for 2v2.'),
  item('3102', 'map', 'hlw_frostbite', 'Frostbite', 'Mira', 'hlw_village', art.rebelOutpost, 91, 288, 6214, 'A frozen harbour town. Hold the lighthouse to see the whole bay.'),
  item('3103', 'mission', 'sp_last_train', 'The Last Train', 'Oskar', 'hlw_metro', art.combineInterior, 97, 530, 11402, 'A story mission: get the refugees onto the last train out of the city before the Combine lock it down.'),
  item('3104', 'map', 'hlw_quarry', 'Quarry', 'Ruta', 'hlw_waste', art.battleField, 88, 196, 4033, 'Open pits and narrow ramps. Vehicles shine here.'),
  item('3105', 'map', 'or_fort_hold', 'Fort Hold', 'Dax', 'or_hill', art.overrun, 90, 160, 3920, 'An Overrun map for four: one fort, three gates, endless waves.'),
  item('3106', 'mission', 'sp_nest', 'Into the Nest', 'Lio', 'hlw_jungle', art.antlion, 86, 121, 2804, 'Clear an antlion nest with a small squad. Short and tough.'),
  item('3107', 'map', 'hlw_crossroads', 'Crossroads', 'Kestrel', 'hlw_meltdown', art.battleSquare, 92, 340, 7310, 'Four bases, one town square. A free-for-all favourite.'),
  item('3108', 'map', 'hlw_citadel_gate', 'Citadel Gate', 'Vey', 'hlw_fortress', art.combineBase, 84, 98, 2101, 'Attackers against defenders at the foot of the Citadel.'),
  item('3109', 'map', 'hlw_old_town', 'Old Town', 'Tamsin', 'hlw_city16', art.rebelVillage, 89, 143, 3377, 'Tight streets and rooftops. Snipers welcome.'),
  item('3110', 'mission', 'sp_ritual', 'The Ritual', 'Noor', 'hlw_aurora', art.ritual, 93, 205, 4890, 'Vortigaunts need time to finish the ritual. Hold the valley until they are done.'),
  item('3111', 'map', 'hlw_hunters_moon', 'Hunter’s Moon', 'Gordon', 'hlw_outland', art.hunters, 87, 42, 960, 'A night map in the woods with hunter patrols roaming the middle.', {
    mine: true,
    updated: '2026-11-28',
  }),
  item('3112', 'map', 'hlw_twin_bridges', 'Twin Bridges', 'Gordon', 'hlw_washedaway', art.rebelBase, 0, 0, 0, 'Two bridges, one river. Work in progress.', {
    mine: true,
    visibility: 'friends',
    updated: '2026-12-09',
  }),
]

/** Map files on this computer that are not shared yet. */
export const localMaps = [
  { file: 'hlw_dam_breach', like: 'hlw_synth', made: '2026-12-08' },
  { file: 'hlw_scrapyard_v3', like: 'hlw_slums', made: '2026-11-30' },
  { file: 'or_rooftops', like: 'or_city', made: '2026-11-21' },
].map(m => ({ ...m, map: base(m.like) }))

export const screenshots = [art.battleField, art.battleDesert, art.rebelVillage, art.combineBase, art.hunters, art.ritual]

communityMaps.push(...workshopItems.filter(i => i.kind === 'map').map(i => i.map))

export const itemForMap = (mapId: string) => workshopItems.find(i => i.map.id === mapId)
