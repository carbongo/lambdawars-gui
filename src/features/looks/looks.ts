import type { ComponentType } from 'react'
import { CommandPost } from './drafts/CommandPost'
import { Emblem } from './drafts/Emblem'
import { Lookout } from './drafts/Lookout'
import { Panel } from './drafts/Panel'
import { Terminal } from './drafts/Terminal'

export const looks: { name: string; idea: string; Draft: ComponentType }[] = [
  { name: 'Captured terminal', idea: 'A Combine wall the resistance has taken over', Draft: Terminal },
  { name: 'Command post', idea: 'A working desk in a rebel base', Draft: CommandPost },
  { name: 'Control panel', idea: 'Every menu item is a real button', Draft: Panel },
  { name: 'Steel emblem', idea: 'The logo in worn steel, text and nothing else', Draft: Emblem },
  { name: 'Lookout', idea: 'Inside a bunker, looking out at the battle', Draft: Lookout },
]
