export const open = (path: string) => () => void (location.hash = `/${path}`)
