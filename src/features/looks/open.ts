import { back as leave, before, go } from '../../hooks/useHashRoute'

export const visit = (path: string, options?: { replace?: boolean }) => go('looks', path, options)
export const open = (path: string) => () => visit(path)

export const backTo = (parent: string) => () => (before()?.startsWith('#/looks/') ? leave() : visit(parent, { replace: true }))
