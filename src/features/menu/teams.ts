import { modeById } from '../../data/game'
import type { Lobby } from '../lobby/model'

export const teamsLabel = ({ mode, setup, slots }: Pick<Lobby, 'mode' | 'setup' | 'slots'>) =>
  !modeById(mode).teams ? `${slots.length} players together` : setup === 'FFA' ? 'Everyone alone' : setup
