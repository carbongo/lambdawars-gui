export const themes = [
  { id: 'industrial', label: 'Industrial' },
  { id: 'ornamental', label: 'Ornamental' },
  { id: 'cinematic', label: 'Cinematic' },
] as const

export type ThemeId = (typeof themes)[number]['id']
