import { createElement, type ComponentType } from 'react'
import { Plans, Posters, Symbols, Tinted, Units, type Picture } from './cards/pictures'
import { Host } from './screens/Host'
import { MainMenu } from './screens/MainMenu'
import { Play } from './screens/Play'

const play = (picture: Picture) => () => createElement(Play, { picture })

export const looks: { name: string; idea: string; Draft: ComponentType }[] = [
  { name: 'Main menu', idea: 'Press Play to walk through', Draft: MainMenu },
  { name: 'Play', idea: 'Pick a mode to open a game', Draft: Play },
  { name: 'Host a game', idea: 'Rules and players in tabs, the map beside them', Draft: Host },
  { name: 'Rectangles: units', idea: "Renders of the game's own units", Draft: play(Units) },
  { name: 'Rectangles: symbols', idea: "The game's command symbols on colour", Draft: play(Symbols) },
  { name: 'Rectangles: posters', idea: 'One battle shot fills the rectangle', Draft: play(Posters) },
  { name: 'Rectangles: tinted', idea: 'Shots in one colour with a symbol, true colours when pointed at', Draft: play(Tinted) },
  { name: 'Rectangles: battle plans', idea: 'The map from above with the plan drawn on it', Draft: play(Plans) },
]
