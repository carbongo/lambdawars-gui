import { createElement, type ComponentType } from 'react'
import { Army, Battlefield, Emblem, type Picture } from './cards/pictures'
import { Host } from './screens/Host'
import { MainMenu } from './screens/MainMenu'
import { Play } from './screens/Play'

const play = (picture: Picture) => () => createElement(Play, { picture })

export const looks: { name: string; idea: string; Draft: ComponentType }[] = [
  { name: 'Main menu', idea: 'Press Play to walk through', Draft: MainMenu },
  { name: 'Play', idea: 'Pick a mode to open a game', Draft: Play },
  { name: 'Host a game', idea: 'Rules and players in tabs, the map beside them', Draft: Host },
  { name: 'Units: army', idea: 'The rest of the army behind them in the haze', Draft: play(Army) },
  { name: 'Units: battlefield', idea: 'The place they fight in behind them', Draft: play(Battlefield) },
  { name: 'Units: emblem', idea: 'A giant symbol of the mode behind them', Draft: play(Emblem) },
]
