const pictures = import.meta.glob<string>('../assets/emojis/*.png', { eager: true, import: 'default' })

/** The game's own emojis with what players type to get them; the short codes work too. */
const codes: Record<string, string[]> = {
  smile: ['s'],
  bigsmile: ['bs'],
  stare: ['sta'],
  sad: ['ss'],
  cry: [],
  angry: ['a'],
  dead: ['ds'],
  zzz: [],
  heart: [],
  gg: [],
  gl: [],
  hf: [],
  go: [],
  yes: [],
  no: [],
  ok: [],
  luck: [],
  star: ['st'],
  lambda: ['l'],
  rebel: ['r'],
  combine: ['c'],
  headcrab: ['hc'],
  cookie: ['coo'],
  fire: [],
  nui: [],
  error: [],
}

export const emojis = Object.keys(codes).map(name => ({ code: `#${name}`, picture: pictures[`../assets/emojis/${name}.png`] }))

const byCode = new Map(Object.entries(codes).flatMap(([name, short], i) => [name, ...short].map(c => [`#${c}`, emojis[i]])))
const typed = new RegExp(`(${[...byCode.keys()].join('|')})\\b`, 'i')

/** Splits a message into words and emojis. */
export const withEmojis = (text: string) => text.split(typed).map(part => byCode.get(part.toLowerCase()) ?? part)
