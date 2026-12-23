import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import s from './Swap.module.css'

const LEAVING = 130

/** Slides from one view to the next, in the direction of travel. */
export function Swap<Id extends string | number>({ id, order, className, children }: { id: Id; order: readonly Id[]; className?: string; children: (id: Id) => ReactNode }) {
  const [view, setView] = useState<{ id: Id; old?: Id; way: number }>({ id, way: 0 })
  if (view.id !== id) setView({ id, old: view.id, way: order.indexOf(id) > order.indexOf(view.id) ? 1 : -1 })

  useEffect(() => {
    if (view.old === undefined) return
    const timer = setTimeout(() => setView(v => ({ ...v, old: undefined })), LEAVING)
    return () => clearTimeout(timer)
  }, [view.id, view.old])

  return (
    <div className={className} style={{ '--way': view.way } as CSSProperties}>
      {view.old !== undefined && (
        <div key={view.old} className={cx(s.view, s.leaving)} inert>
          {children(view.old)}
        </div>
      )}
      <div key={view.id} className={cx(s.view, view.way !== 0 && s.entering)}>
        {children(view.id)}
      </div>
    </div>
  )
}
