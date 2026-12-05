export const themes = [
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'neon', label: 'Neon' },
  { id: 'blockbuster', label: 'Blockbuster' },
  { id: 'ember', label: 'Ember' },
  { id: 'noir', label: 'Noir' },
  { id: 'holo', label: 'Holo' },
] as const

export type ThemeId = (typeof themes)[number]['id']
