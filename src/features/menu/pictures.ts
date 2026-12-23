const modes = import.meta.glob<string>('../../assets/modes/*.webp', { eager: true, import: 'default' })
const figures = import.meta.glob<string>('../../assets/figures/*.webp', { eager: true, import: 'default' })

/** Places from the game in one colour, for behind units and text. */
export const scene = (id: string): string | undefined => modes[`../../assets/modes/${id}-scene.webp`]
export const modeUnit = (id: string) => modes[`../../assets/modes/${id}-unit.webp`]
/** Every unit of the guide, cut out. */
export const figure = (unit: string) => figures[`../../assets/figures/${unit}.webp`]
