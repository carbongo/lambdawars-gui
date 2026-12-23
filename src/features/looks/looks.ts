import type { ComponentType } from 'react'
import { CaseFile } from './drafts/CaseFile'
import { CombineTerminal } from './drafts/CombineTerminal'
import { CommandBar } from './drafts/CommandBar'
import { Flat } from './drafts/Flat'
import { HalfLife2 } from './drafts/HalfLife2'
import { Monitors } from './drafts/Monitors'
import { Poster } from './drafts/Poster'
import { ScrapMetal } from './drafts/ScrapMetal'
import { SuitDisplay } from './drafts/SuitDisplay'
import { TwoSides } from './drafts/TwoSides'

export const looks: { name: string; idea: string; Draft: ComponentType }[] = [
  { name: 'Half-Life 2 menu', idea: 'The game world and a plain text list', Draft: HalfLife2 },
  { name: 'Scrap metal', idea: 'Riveted plates, chipped paint, stencils', Draft: ScrapMetal },
  { name: 'Combine terminal', idea: 'Cold steel, thin lines, sharp cuts', Draft: CombineTerminal },
  { name: 'Two sides', idea: 'Rebels against Combine, Play in between', Draft: TwoSides },
  { name: 'Command bar', idea: 'The menu works like the in-game controls', Draft: CommandBar },
  { name: 'Resistance poster', idea: 'Screen print, ink on paper', Draft: Poster },
  { name: 'Suit display', idea: 'Amber HUD, menu as the weapon selector', Draft: SuitDisplay },
  { name: 'Bolted monitors', idea: 'Old screens wired together in a rebel lab', Draft: Monitors },
  { name: 'Case file', idea: 'Folder, photos and typed pages on a desk', Draft: CaseFile },
  { name: 'Clean and flat', idea: 'Neutral greys, one amber, nothing extra', Draft: Flat },
]
