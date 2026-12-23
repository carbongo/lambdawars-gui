import type { ComponentType } from 'react'
import { Host } from './screens/Host'
import { MainMenu } from './screens/MainMenu'
import { Play } from './screens/Play'

export const looks: { name: string; idea: string; Draft: ComponentType }[] = [
  { name: 'Main menu', idea: 'Press Play to walk through', Draft: MainMenu },
  { name: 'Play', idea: 'Pick a mode to open a game', Draft: Play },
  { name: 'Host a game', idea: 'Players and rules in tabs, the map beside them', Draft: Host },
]
