export type KeySet = 'rts' | 'fps'
export type Binds = Record<string, string | null>

export type KeyGroup = { id: string; label: string; colour: string; actions: { id: string; label: string; key: string | null }[] }

const action = (id: string, label: string, key: string | null = null) => ({ id, label, key })

export const keyGroups: Record<KeySet, KeyGroup[]> = {
  rts: [
    {
      id: 'camera',
      label: 'Camera',
      colour: '#4fb4ff',
      actions: [
        action('+forward', 'Move up', 'UPARROW'),
        action('+back', 'Move down', 'DOWNARROW'),
        action('+moveleft', 'Move left', 'LEFTARROW'),
        action('+moveright', 'Move right', 'RIGHTARROW'),
        action('+zoom', 'Turn left', 'PGUP'),
        action('+lookspin', 'Turn right', 'PGDN'),
        action('cam_reset', 'Reset camera', 'HOME'),
      ],
    },
    {
      id: 'orders',
      label: 'Orders',
      colour: '#ff8a4c',
      actions: [
        action('+speed', 'Line up orders', 'SHIFT'),
        action('+duck', 'Add to selection', 'CTRL'),
        action('cancelselect', 'Deselect', 'ESCAPE'),
        action('wars_jumptolastnotification', 'Jump to latest alert', 'SPACE'),
        action('toggle_alwaysshowhealthbars', 'Always show health', '\\'),
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => action(`slot${n}`, `Group ${n}`, String(n))),
      ],
    },
    {
      id: 'abilities',
      label: 'Abilities',
      colour: '#f2c14e',
      actions: ['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Z', 'X', 'C', 'V'].map((k, i) => action(`+hotkey_${k.toLowerCase()}`, `Button ${i + 1}`, k)),
    },
    {
      id: 'talking',
      label: 'Talking',
      colour: '#5fd38a',
      actions: [
        action('say', 'Chat to everyone', 'ENTER'),
        action('say_team', 'Chat to team', 'U'),
        action('+voicerecord', 'Talk', 'T'),
        action('+status_players', 'Show players', 'TAB'),
      ],
    },
    {
      id: 'game',
      label: 'Game',
      colour: '#b48cff',
      actions: [
        action('jpeg', 'Screenshot', 'F5'),
        action('save quick', 'Quick save', 'F6'),
        action('load quick', 'Quick load', 'F9'),
        action('pause', 'Pause', 'PAUSE'),
        action('toggleconsole', 'Console', '`'),
        action('incrementvar closecaption 0 1 1', 'Subtitles on or off'),
        action('quit', 'Quit to desktop'),
      ],
    },
  ],
  fps: [
    {
      id: 'move',
      label: 'Moving',
      colour: '#4fb4ff',
      actions: [
        action('+forward', 'Forward', 'UPARROW'),
        action('+back', 'Back', 'DOWNARROW'),
        action('+moveleft', 'Left', 'LEFTARROW'),
        action('+moveright', 'Right', 'RIGHTARROW'),
        action('+speed', 'Sprint', 'SHIFT'),
        action('+duck', 'Crouch', 'CTRL'),
      ],
    },
    {
      id: 'combat',
      label: 'Fighting',
      colour: '#ff8a4c',
      actions: [
        action('+attack', 'Fire', 'MOUSE1'),
        action('+attack2', 'Second fire', 'MOUSE2'),
        action('+reload', 'Reload', 'R'),
        action('+use', 'Use', 'E'),
        action('phys_swap', 'Gravity gun', 'G'),
        action('impulse 100', 'Flashlight', 'F'),
      ],
    },
    {
      id: 'weapons',
      label: 'Weapons',
      colour: '#f2c14e',
      actions: [
        ...[1, 2, 3, 4, 5, 6].map(n => action(`slot${n}`, `Weapon ${n}`, String(n))),
        action('invnext', 'Next weapon', 'MWHEELDOWN'),
        action('invprev', 'Previous weapon', 'MWHEELUP'),
        action('lastinv', 'Last weapon', 'Q'),
      ],
    },
    {
      id: 'look',
      label: 'Looking with keys',
      colour: '#5fd38a',
      actions: [
        action('+left', 'Turn left'),
        action('+right', 'Turn right'),
        action('+lookup', 'Look up'),
        action('+lookdown', 'Look down'),
        action('+moveup', 'Swim up'),
        action('+movedown', 'Swim down'),
        action('+strafe', 'Sidestep while held'),
        action('+klook', 'Look with keys while held'),
      ],
    },
  ],
}

export const defaultBinds = Object.fromEntries(
  Object.entries(keyGroups).map(([set, groups]) => [set, Object.fromEntries(groups.flatMap(g => g.actions.map(a => [a.id, a.key])))]),
) as Record<KeySet, Binds>

const names: Record<string, string> = {
  UPARROW: '↑',
  DOWNARROW: '↓',
  LEFTARROW: '←',
  RIGHTARROW: '→',
  PGUP: 'Page Up',
  PGDN: 'Page Down',
  ESCAPE: 'Esc',
  MOUSE1: 'Left click',
  MOUSE2: 'Right click',
  MOUSE3: 'Wheel click',
  MWHEELUP: 'Wheel up',
  MWHEELDOWN: 'Wheel down',
}
export const keyName = (key: string) => names[key] ?? key.charAt(0) + key.slice(1).toLowerCase()

const codes: Record<string, string> = {
  ArrowUp: 'UPARROW',
  ArrowDown: 'DOWNARROW',
  ArrowLeft: 'LEFTARROW',
  ArrowRight: 'RIGHTARROW',
  PageUp: 'PGUP',
  PageDown: 'PGDN',
  Escape: 'ESCAPE',
  Backquote: '`',
  Backslash: '\\',
  ShiftLeft: 'SHIFT',
  ShiftRight: 'SHIFT',
  ControlLeft: 'CTRL',
  ControlRight: 'CTRL',
  AltLeft: 'ALT',
  AltRight: 'ALT',
  Enter: 'ENTER',
  Space: 'SPACE',
  Tab: 'TAB',
  Backspace: 'BACKSPACE',
  CapsLock: 'CAPSLOCK',
  Home: 'HOME',
  End: 'END',
  Insert: 'INS',
  Delete: 'DEL',
  Pause: 'PAUSE',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
}
export const keyFromEvent = (e: KeyboardEvent) => codes[e.code] ?? e.code.replace(/^(Key|Digit)/, '').toUpperCase()

type Cap = { key: string; label?: string; w?: number; gap?: number }
const row = (keys: string, from = 0): Cap[] => keys.split(' ').map((key, i) => ({ key, gap: i === 0 ? from : undefined }))

export const keyboardRows: Cap[][] = [
  [{ key: 'ESCAPE', label: 'Esc' }, ...row('F1 F2 F3 F4', 1), ...row('F5 F6 F7 F8', 0.5), ...row('F9 F10 F11 F12', 0.5), { key: 'PAUSE', label: 'Pause', gap: 2.5 }],
  [...row('` 1 2 3 4 5 6 7 8 9 0 - ='), { key: 'BACKSPACE', label: '⌫', w: 2 }, { key: 'INS', label: 'Ins', gap: 0.5 }, { key: 'HOME', label: 'Home' }, { key: 'PGUP', label: 'Pg Up' }],
  [{ key: 'TAB', label: 'Tab', w: 1.5 }, ...row('Q W E R T Y U I O P [ ]'), { key: '\\', w: 1.5 }, { key: 'DEL', label: 'Del', gap: 0.5 }, { key: 'END', label: 'End' }, { key: 'PGDN', label: 'Pg Dn' }],
  [{ key: 'CAPSLOCK', label: 'Caps', w: 1.75 }, ...row("A S D F G H J K L ; '"), { key: 'ENTER', label: 'Enter', w: 2.25 }],
  [{ key: 'SHIFT', label: 'Shift', w: 2.25 }, ...row('Z X C V B N M , . /'), { key: 'SHIFT', label: 'Shift', w: 2.75 }, { key: 'UPARROW', label: '↑', gap: 1.5 }],
  [{ key: 'CTRL', label: 'Ctrl', w: 1.5 }, { key: 'ALT', label: 'Alt', w: 1.5, gap: 1 }, { key: 'SPACE', label: '', w: 7 }, { key: 'ALT', label: 'Alt', w: 1.5 }, { key: 'CTRL', label: 'Ctrl', w: 1.5, gap: 1 }, ...row('LEFTARROW DOWNARROW RIGHTARROW', 0.5).map(c => ({ ...c, label: keyName(c.key) }))],
]
