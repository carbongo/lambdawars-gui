import type { ModeId } from '../../data/game'
import { scene } from './pictures'

const byMode: Record<ModeId, string> = { annihilation: 'load-battle', destroyhq: 'load-battle', overrun: 'load-waves', sandbox: 'load-lab' }

export const missionUnits: Record<string, string> = { sp_radio_tower: 'radio-tower', sp_abandoned: 'abandoned', sp_valley: 'valley', sp_waste: 'waste' }

/** The place behind a loading screen, for `lobby-…`, `mission-…`, `tutorial` or `keeper`. */
export const placeFor = (arg: string, mode?: ModeId) => scene(mode ? byMode[mode] : arg.startsWith('mission-') ? `wide-${arg.slice(8)}` : `load-${arg}`)
